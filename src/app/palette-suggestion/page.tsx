'use client';

import { ChangeEvent, FormEvent, useRef, useEffect } from 'react';
import { Field, FieldGroup, Fieldset, Label } from '@/components/ui/fieldset';
import { Select } from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Send } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import React from 'react';
import { Fragment, useState } from 'react';
import { Description } from '@/components/ui/fieldset';
import { LinkIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { toast, Toaster } from 'sonner';
import { Copy, Check } from 'lucide-react';
import { ChromePicker } from 'react-color';
import { motion } from 'framer-motion';
import { Palette } from 'lucide-react';
import tinycolor from 'tinycolor2';
import { Switch } from '@/components/ui/switch'; // Add this import

// Add this custom hook at the top of the file, outside of the component
function useClickOutside(ref: React.RefObject<HTMLElement>, handler: () => void) {
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        handler();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [ref, handler]);
}

export default function Home() {
  const [response, setResponse] = useState('');
  const [formData, setFormData] = useState({
    originalMoodDescription: 'Calm and serene beach at sunset',
    timeTaken: 0,
    newColorsCount: 5, // Add this new state
  });
  const [isLoading, setIsLoading] = useState(false);
  const [colorPalette, setColorPalette] = useState<{ name: string; hex: string; psychology: string }[]>([]);
  const [initialColors, setInitialColors] = useState<string[]>(['', '', '']);
  const [activeColorPicker, setActiveColorPicker] = useState<number | null>(null);
  const colorPickerRef = useRef<HTMLDivElement>(null);
  const [showExplanations, setShowExplanations] = useState(false);

  // Use the custom hook
  useClickOutside(colorPickerRef, () => {
    setActiveColorPicker(null);
  });

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: name === 'newColorsCount' ? parseInt(value, 10) : value
    }));
  };

  const handleColorChange = (color: string, index: number) => {
    const newColors = [...initialColors];
    newColors[index] = color;
    setInitialColors(newColors);
  };

  const toggleColorPicker = (index: number) => {
    setActiveColorPicker(activeColorPicker === index ? null : index);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch('/api/ask-openai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `You are a color palette generator AI. Your task is to create a curated color palette based on a given mood or theme, provide the corresponding hex codes, and explain the color psychology behind each choice.

The user has provided the following mood or theme:
<mood_or_theme>
${formData.originalMoodDescription}
</mood_or_theme>

${initialColors.filter(Boolean).length > 0 ? `
The user has also provided the following initial colors to be included in the palette:
<initial_colors>
${initialColors.filter(Boolean).join(', ')}
</initial_colors>
` : ''}

Generate a color palette consisting of ${formData.newColorsCount} colors that best represent the given mood or theme${initialColors.filter(Boolean).length > 0 ? ', incorporating the provided initial colors' : ''}. Consider color theory, emotional associations, and cultural significance when selecting your colors.

Present your color palette in the following format:
<result>
<color_1>
<color_name>
[Name the color]
<hex_code>
[Hex code]
</hex_code>
<color_psychology>
[Psychology explanation]
</color_psychology>
</color_1>
..
<color_${formData.newColorsCount}>
<color_name>
<hex_code>
</hex_code>
<color_psychology>
</color_psychology>
</color_${formData.newColorsCount}>
</result>

For each color in your palette, provide a brief explanation of its psychological impact and why it fits the given mood or theme. Include how the colors work together to create a cohesive palette.

Structure your response as follows:
1. Begin with a brief introduction to the mood or theme and your approach to creating the palette.
2. Present the color palette in the format specified above.
3. Provide color psychology explanations for each color.
4. Conclude with a summary of how the palette as a whole represents the given mood or theme.

Enclose your entire response within <color_palette_response> tags.`,          
          model: 'claude-3.5-sonnet', 
        }),
      });
      const data = await response.json();
      
      // Parse color palette from the response
      const colorMatches = data.result.match(/<color_\d>[\s\S]*?<\/color_\d>/g);
      if (colorMatches) {
        const extractedColors = colorMatches.map((match: string) => {
          const name = match.match(/<color_name>([\s\S]*?)<\/color_name>/)?.[1].trim() || '';
          const hex = match.match(/<hex_code>([\s\S]*?)<\/hex_code>/)?.[1].trim() || '';
          const psychology = match.match(/<color_psychology>([\s\S]*?)<\/color_psychology>/)?.[1].trim() || '';
          return { name, hex, psychology };
        });
        setColorPalette(extractedColors);
      }
      setResponse(data.result);
    } catch (error) {
      console.error('Error calling LLMs:', error);
      setResponse('Error occurred while calling LLms');
    } finally {
      setIsLoading(false);
    }
  };

  // Add this new ref
  const responseRef = useRef<HTMLDivElement>(null);

  // Add this new useEffect hook
  useEffect(() => {
    if (response && responseRef.current) {
      responseRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [response]);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success('Copied to clipboard');
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  const getTextColor = (bgColor: string) => {
    return tinycolor(bgColor).isLight() ? '#000000' : '#FFFFFF';
  };

  // Add this function to check if a color was initial
  const isInitialColor = (hex: string) => {
    return initialColors.includes(hex.toLowerCase());
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br mb-12 from-blue-50 to-indigo-100">
      <Toaster richColors />
      <main className="w-full max-w-4xl p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Color Palette Brainstorm</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Fieldset>
            <Text>Describe a mood or theme, and we&apos;ll generate a color palette to help you brainstorm.</Text>
            <FieldGroup>
              <Field>
                <Label>Mood or Theme Description</Label>
                <Textarea 
                  rows={3}
                  name="originalMoodDescription" 
                  value={formData.originalMoodDescription}
                  onChange={handleInputChange}
                  placeholder="Describe the mood or theme for your color palette..."
                  required
                />
              </Field>
            </FieldGroup>
          </Fieldset>
          <Fieldset>
            <Label>Initial Colors (Optional)</Label>
            <Text>Add up to 3 colors to guide the palette generation</Text>
            <div className="flex space-x-4 mt-2">
              {initialColors.map((color, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div
                    className="w-10 h-10 rounded-full cursor-pointer border border-gray-300"
                    style={{ backgroundColor: color || 'white' }}
                    onClick={() => toggleColorPicker(index)}
                  />
                  {activeColorPicker === index && (
                    <div className="absolute z-10 mt-2" ref={colorPickerRef}>
                      <ChromePicker
                        color={color}
                        onChange={(color) => handleColorChange(color.hex, index)}
                      />
                    </div>
                  )}
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => handleColorChange(e.target.value, index)}
                    placeholder="#RRGGBB"
                    className="mt-2 w-20 text-center text-sm"
                  />
                </div>
              ))}
            </div>
          </Fieldset>
          <Fieldset>
            <Label>Number of New Colors</Label>
            <Text>Select how many new colors you want to generate</Text>
            <Select
              name="newColorsCount"
              value={formData.newColorsCount.toString()}
              onChange={handleInputChange}
            >
              {[2, 3, 4, 5, 6].map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </Select>
          </Fieldset>
          <Button 
            className="mt-8 w-full" 
            type="submit" 
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Color Palette...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Generate Color Palette
              </>
            )}
          </Button>
        </form>
        {colorPalette.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-12"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold flex items-center">
                <Palette className="mr-2" />
                Generated Color Palette
              </h2>
              <div className="flex items-center">
                <Switch
                  checked={showExplanations}
                  onCheckedChange={(checked) => {
                    console.log('Switch toggled:', checked);
                    setShowExplanations(checked);
                  }}
                  id="show-explanations"
                />
                <Text className="ml-2">
                  Explanations
                </Text>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              {colorPalette.map((color, index) => (
                <motion.div
                  key={index}
                  className="w-40 rounded-lg shadow-lg overflow-hidden transition-all duration-300 ease-in-out"
                  initial={{ height: 'auto' }}
                  animate={{ height: showExplanations ? 'auto' : '9rem' }}
                >
                  <div
                    className="h-24 flex items-center justify-center relative"
                    style={{ backgroundColor: color.hex }}
                  >
                    {isInitialColor(color.hex) && (
                      <div className="absolute top-2 left-2 bg-white text-xs font-semibold px-2 py-1 rounded-full">
                        Initial
                      </div>
                    )}
                    <span
                      className="font-mono text-lg font-bold"
                      style={{ color: getTextColor(color.hex) }}
                    >
                      {color.hex}
                    </span>
                  </div>
                  <div className="p-3 bg-white h-full">
                    <h3 className="text-sm mb-1">{color.name}</h3>
                    {showExplanations && (
                      <p className="text-xs text-gray-600">
                        {color.psychology}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
            {formData.timeTaken > 0 && (
              <Text className="text-xs text-gray-500 mt-4">
                Response time: {formData.timeTaken}s
              </Text>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}