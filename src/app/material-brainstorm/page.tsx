'use client';

import { ChangeEvent, FormEvent, useRef, useEffect, useCallback } from 'react';
import { Field, FieldGroup, Fieldset, Label } from '@/components/ui/fieldset';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Wand2Icon, Copy, Check, ImageIcon, Download, Maximize2, X, XCircleIcon, WandSparkles } from 'lucide-react';
import React from 'react';
import { Fragment, useState } from 'react';
import { Description } from '@/components/ui/fieldset';
import { Card } from '@/components/ui/card';
import { toast, Toaster } from 'sonner';
import Image from 'next/image';
import { useDropzone } from 'react-dropzone';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function Home() {
  const [response, setResponse] = useState('');
  const [formData, setFormData] = useState({
    materials: '',
    moods: '',
    image: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [materialIdeas, setMaterialIdeas] = useState<{ name: string; description: string; relation: string }[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isImageLoading, setIsImageLoading] = useState<boolean[]>([]);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'text' | 'image'>('text');

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const base64 = await convertToBase64(file);
      setUploadedImage(base64);
      toast.success('Image uploaded successfully');
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('An error occurred while uploading the image');
    } finally {
      setIsUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.png', '.jpg', '.gif']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    // Clear existing ideas, images, and reset image loading state
    setMaterialIdeas([]);
    setImageUrls([]);
    setIsImageLoading([]);
    setResponse('');
    
    try {
      const response = await fetch('/api/ask-openai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: activeTab === 'text' 
            ? `You are a creative materials expert tasked with brainstorming new material ideas based on given materials and moods. Your goal is to generate innovative and unique material suggestions that combine elements from the provided inputs. This will be used by a designer who is trying to come up with materials to use in a client project.

First, consider the following list of materials:
<materials>
${formData.materials}
</materials>

Now, consider these moods or atmospheres:
<moods>
${formData.moods}
</moods>

Using these inputs as inspiration, brainstorm new material ideas that capture the essence of both the materials and moods provided. Consider how different materials might be combined, transformed, or reimagined to evoke the given moods. Think about textures, colors, patterns, and sensory experiences that could be created.

For each new material idea, provide:
1. A name for the material
2. A brief description of its properties and appearance
3. An explanation of how it relates to the input materials and moods

Present your ideas in a formatted as follows:

<result>
<material1_idea>
<name>[Material Name]</name>
<description>[Brief description of the material]</description>
<relation>[Explanation of how it relates to inputs]</relation>
</material1_idea>

<material2_idea>
<name>[Material Name]</name>
<description>[Brief description of the material]</description>
<relation>[Explanation of how it relates to inputs]</relation>
</material2_idea>

..

<material5_idea>
<name>[Material Name]</name>
<description>[Brief description of the material]</description>
<relation>[Explanation of how it relates to inputs]</relation>
</material5_idea>
</result>

Generate 5 unique material ideas. Be creative and don't hesitate to combine unexpected elements or propose unconventional concepts. However, these should make sense in a context where a designer in the Nordic region will be using them to help create a space for their client.

Begin your brainstorming now, and present your ideas in the format specified above.
`



            : `You are a creative materials expert tasked with brainstorming new material ideas based on the provided image. Your goal is to generate innovative and unique material suggestions inspired by the visual elements, textures, and colors in the image. This will be used by a designer who is trying to come up with materials to use in a client project.

Please analyze the provided image and use it as inspiration for your material suggestions.

For each new material idea, provide:
1. A name for the material
2. A brief description of its properties and appearance
3. An explanation of how it relates to the input materials and moods

Present your ideas in a formatted as follows:

<result>
<material1_idea>
<name>[Material Name]</name>
<description>[Brief description of the material]</description>
<relation>[Explanation of how it relates to inputs]</relation>
</material1_idea>

<material2_idea>
<name>[Material Name]</name>
<description>[Brief description of the material]</description>
<relation>[Explanation of how it relates to inputs]</relation>
</material2_idea>

..

<material5_idea>
<name>[Material Name]</name>
<description>[Brief description of the material]</description>
<relation>[Explanation of how it relates to inputs]</relation>
</material5_idea>
</result>

Generate 5 unique material ideas. Be creative and don't hesitate to combine unexpected elements or propose unconventional concepts. However, these should make sense in a context where a designer in the Nordic region will be using them to help create a space for their client.

Begin your brainstorming now, and present your ideas in the format specified above.`,
          model: 'claude-3.5-sonnet', 
          image: activeTab === 'image' ? uploadedImage : null,
        }),
      });
      const data = await response.json();
      
      // Parse material ideas from the response
      const materialMatches = data.result.match(/<material\d+_idea>([\s\S]*?)<\/material\d+_idea>/g);
      if (materialMatches) {
        const extractedMaterials = materialMatches.map((match: string) => {
          const name = match.match(/<name>([\s\S]*?)<\/name>/)?.[1].trim() || '';
          const description = match.match(/<description>([\s\S]*?)<\/description>/)?.[1].trim() || '';
          const relation = match.match(/<relation>([\s\S]*?)<\/relation>/)?.[1].trim() || '';
          return { name, description, relation };
        });
        setMaterialIdeas(extractedMaterials);
        // Initialize image URLs and loading state for new ideas
        setImageUrls(new Array(extractedMaterials.length).fill(''));
        setIsImageLoading(new Array(extractedMaterials.length).fill(false));
      }
      setResponse(data.result);
    } catch (error) {
      console.error('Error calling LLMs:', error);
      setResponse('Error occurred while calling OpenAI');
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
      setCopiedIndex(index);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedIndex(null), 2000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  const generateImage = async (description: string, index: number) => {
    setIsImageLoading(prev => {
      const newLoading = [...prev];
      newLoading[index] = true;
      return newLoading;
    });

    try {
      const response = await fetch('/api/generate-images', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: description, num_images: 1, realism: true }),
      });
      
      const data = await response.json();
      
      if (data.images && Array.isArray(data.images) && data.images.length > 0) {
        const generatedImage = data.images[0];
        setImageUrls(prev => {
          const newUrls = [...prev];
          newUrls[index] = generatedImage.url;
          return newUrls;
        });
        toast.success('Image generated successfully');
      } else {
        console.error('Unexpected response format:', data);
        toast.error('Failed to generate image');
      }
    } catch (error) {
      console.error('Error generating image:', error);
      toast.error('An error occurred while generating the image');
    } finally {
      setIsImageLoading(prev => {
        const newLoading = [...prev];
        newLoading[index] = false;
        return newLoading;
      });
    }
  };

  // Add these new functions
  const handleDownload = async (url: string, name: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${name.replace(/\s+/g, '-').toLowerCase()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Image downloaded successfully');
    } catch (error) {
      console.error('Error downloading image:', error);
      toast.error('Failed to download image');
    }
  };

  const openFullscreen = (url: string) => {
    setFullscreenImage(url);
  };

  const closeFullscreen = () => {
    setFullscreenImage(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <Toaster richColors />
      <main className="w-full max-w-2xl mx-auto p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Material Idea Generator</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'text' | 'image')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="text">Text Description</TabsTrigger>
              <TabsTrigger value="image">Image Upload</TabsTrigger>
            </TabsList>
            <TabsContent value="text">
              <Fieldset>
                <Text>Enter materials and moods, and we&apos;ll suggest new material ideas. Use whichever language you would like.</Text>
                <FieldGroup>
                  <Field>
                    <Label>Materials</Label>
                    <Description className="mb-2">List existing materials or material properties.</Description>
                    <Textarea 
                      rows={3}
                      name="materials" 
                      value={formData.materials}
                      onChange={handleInputChange}
                      placeholder="E.g., birch wood, brushed steel, frosted glass, recycled felt..."
                      required={activeTab === 'text'}
                    />
                  </Field>
                  <Field>
                    <Label>Moods or Atmospheres</Label>
                    <Description className="mb-2">Describe desired moods or atmospheres.</Description>
                    <Textarea 
                      rows={3}
                      name="moods" 
                      value={formData.moods}
                      onChange={handleInputChange}
                      placeholder="E.g., koselig, nordisk, rustikk, hygge, minimalistisk..."
                      required={activeTab === 'text'}
                    />
                  </Field>
                </FieldGroup>
              </Fieldset>
            </TabsContent>
            <TabsContent value="image">
              <Fieldset>
                <Label>Upload Reference Image</Label>
                <Text className="mb-2">Upload an image to inspire material ideas.</Text>
                <div {...getRootProps()} className={`mt-2 flex justify-center rounded-lg border border-dashed px-6 py-10 ${isDragActive ? 'border-indigo-600 bg-indigo-50' : 'border-gray-900/25'}`}>
                  {uploadedImage ? (
                    <div className="relative">
                      <Image 
                        src={uploadedImage} 
                        alt="Uploaded" 
                        className="max-h-48 rounded-lg" 
                        width={192}
                        height={192}
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setUploadedImage(null);
                        }}
                        className="absolute -top-2 -right-2 text-red-500 hover:text-red-700"
                      >
                        <XCircleIcon className="h-6 w-6" />
                      </button>
                    </div>
                  ) : isUploading ? (
                    <div className="text-center">
                      <Loader2 className="mx-auto h-12 w-12 text-indigo-600 animate-spin" />
                      <p className="mt-4 text-sm text-gray-600">Uploading image...</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <ImageIcon className="mx-auto h-12 w-12 text-gray-300" />
                      <div className="mt-4 flex text-sm leading-6 text-gray-600">
                        <label className="relative cursor-pointer rounded-md font-semibold text-indigo-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 hover:text-indigo-500">
                          <span>Upload a file</span>
                          <input {...getInputProps()} />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs leading-5 text-gray-600">PNG, JPG up to 10MB</p>
                    </div>
                  )}
                </div>
              </Fieldset>
            </TabsContent>
          </Tabs>
          <Button 
            className="mt-8 w-full" 
            type="submit" 
            disabled={isLoading || (activeTab === 'image' && !uploadedImage) || (activeTab === 'text' && !formData.materials && !formData.moods)}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating ideas...
              </>
            ) : (
              <>
                <Wand2Icon className="mr-2 h-4 w-4" />
                Get Material Ideas
              </>
            )}
          </Button>
        </form>
        {materialIdeas.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4 text-indigo-700">Material Ideas</h2>
            <div className="space-y-4">
              {materialIdeas.map((idea, index) => (
                <Card key={index} className="p-4 bg-indigo-50 border border-indigo-200">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold mb-2 text-indigo-600">{idea.name}</h3>
                    <Button
                      outline
                      onClick={() => copyToClipboard(idea.name, index)}
                      className="text-indigo-600 hover:text-indigo-800"
                    >
                      {copiedIndex === index ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  <div className="prose prose-stone mt-2">
                    <p><strong>Description:</strong> {idea.description}</p>
                    <p><strong>Relation to input:</strong> {idea.relation}</p>
                  </div>
                  <div className="mt-4">
                    {imageUrls[index] ? (
                      <div className="relative group overflow-hidden rounded-lg">
                        <Image
                          src={imageUrls[index]}
                          alt={`Generated image for ${idea.name}`}
                          width={300}
                          height={300}
                          className="w-full h-auto transition-transform duration-300 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-4">
                          <Button
                            onClick={() => handleDownload(imageUrls[index], idea.name)}
                            className="bg-white text-indigo-600 hover:bg-indigo-100"
                          >
                            <Download className="mr-2 h-4 w-4" />
                            Download
                          </Button>
                          <Button
                            onClick={() => openFullscreen(imageUrls[index])}
                            className="bg-white text-indigo-600 hover:bg-indigo-100"
                          >
                            <Maximize2 className="mr-2 h-4 w-4" />
                            Full Screen
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        plain
                        onClick={() => generateImage(idea.description, index)}
                        disabled={isImageLoading[index]}
                        
                      >
                        {isImageLoading[index] ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Generating image...
                          </>
                        ) : (
                          <>
                            <WandSparkles className="mr-2 h-4 w-4" />
                            Generate Image
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>

      {fullscreenImage && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
          <div className="relative w-[90vw] h-[90vh] max-w-4xl max-h-[90vh]">
            <Image
              src={fullscreenImage}
              alt="Fullscreen preview"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
              className="rounded-lg object-contain"
            />
            <Button
              onClick={closeFullscreen}
              className="absolute top-2 right-2 bg-white text-indigo-600 hover:bg-indigo-100"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}