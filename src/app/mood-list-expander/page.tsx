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

export default function Home() {
  const [response, setResponse] = useState('');
  const [formData, setFormData] = useState({
    moodDescriptions: '',
    targetLanguage: 'Norwegian', // Default to English
    suggestionType: 'expand', // Add this new state
  });
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<{ phrase: string; description: string }[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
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
          message: `You are tasked with ${getSuggestionTypePrompt(formData.suggestionType)} based on the given descriptions. Your goal is to infer what else the client might be looking for or feeling, maintaining consistency with the tone and style of the original descriptions. We want thoughtful words for this interior designer to use to describe the space.

Here are the original mood descriptions:
<user_entered_initial_mood_descriptions>
${formData.moodDescriptions}
</user_entered_initial_mood_descriptions>

Carefully analyze these descriptions, paying attention to:
1. The overall emotional tone
2. The level of specificity or abstractness
3. Any themes or patterns that emerge
4. The context or situation implied by the descriptions

Based on your analysis, generate additional moods or desires that the client might have. These should be:
- Consistent with the emotional tone of the original descriptions
- Similar in style and level of detail
- Logically connected to or complementary with the given moods
- Potentially filling gaps or expanding on themes present in the original list

Please provide the suggestions in ${formData.targetLanguage}.

Format your response as follows:

<result>
<suggestion1_word>
[A word that captures the essence of the suggestion]
</suggestion1_word>
<suggestion1_justification>
[A brief explanation for why the word is chosen]
</suggestion1_justification>

<suggestion2_word>
</suggestion2_word>
<suggestion2_justification>
</suggestion2_justification>

<suggestion3_word>
</suggestion3_word>
<suggestion3_justification>
</suggestion3_justification>
</result>

Remember to stay true to the spirit of the original descriptions while offering new, insightful additions that the client might find relevant and appealing.`,          
          model: 'claude-3.5-sonnet', 
        }),
      });
      const data = await response.json();
      
      // Parse suggestions from the response
      const suggestionMatches = data.result.match(/<suggestion\d+_word>([\s\S]*?)<\/suggestion\d+_word>\s*<suggestion\d+_justification>([\s\S]*?)<\/suggestion\d+_justification>/g);
      if (suggestionMatches) {
        const extractedSuggestions = suggestionMatches.map((match: string) => {
          const phrase = match.match(/<suggestion\d+_word>([\s\S]*?)<\/suggestion\d+_word>/)?.[1].trim() || '';
          const description = match.match(/<suggestion\d+_justification>([\s\S]*?)<\/suggestion\d+_justification>/)?.[1].trim() || '';
          return { phrase, description };
        });
        setSuggestions(extractedSuggestions);
      }
      setResponse(data.result);
    } catch (error) {
      console.error('Error calling LLMs:', error);
      setResponse('Error occurred while calling OpenAI');
    } finally {
      setIsLoading(false);
    }
  };

  // Add this new function
  const getSuggestionTypePrompt = (type: string) => {
    switch (type) {
      case 'expand':
        return 'expanding a list of mood descriptions by suggesting additional moods or desires that a client might have even if they have not thought of them. Take liberties and get creative.';
      case 'similar':
        return 'suggesting words that communicate the same idea as the given mood descriptions';
      case 'alternative':
        return 'suggesting alternative words that the client might not have thought of but might also like';
      default:
        return 'expanding a list of mood descriptions';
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

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Toaster richColors />
      <main className="w-full max-w-2xl p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Mood Description Expander</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Fieldset>
            <Text>Enter your mood descriptions, and we&apos;ll suggest additional moods or desires in your chosen language.</Text>
            <FieldGroup>
              <Field>
                <Label>Mood Descriptions</Label>
                <Description className="mb-2">List your existing words or simply describe the mood you want.</Description>
                <Textarea 
                  rows={5}
                  name="moodDescriptions" 
                  value={formData.moodDescriptions}
                  onChange={handleInputChange}
                  placeholder="Enter your mood descriptions here..."
                  required
                />
              </Field>
              <Field>
                <Label>Suggestion Type</Label>
                <Description>Select the type of word suggestions you want.</Description>
                <Select
                  name="suggestionType"
                  value={formData.suggestionType}
                  onChange={handleInputChange}
                  required
                >
                  <option value="expand">Add something new</option>
                  <option value="similar">Suggest similair terms</option>
                  
                </Select>
              </Field>
              <Field>
                <Label>Target Language</Label>
                <Select
                  name="targetLanguage"
                  value={formData.targetLanguage}
                  onChange={handleInputChange}
                  required
                >
                  <option value="English">English</option>
                  <option value="Danish">Danish</option>
                  <option value="Norwegian">Norwegian</option>
                  <option value="Swedish">Swedish</option>
                  <option value="Finnish">Finnish</option>
                  <option value="Icelandic">Icelandic</option>
                  {/* Add more language options as needed */}
                </Select>
                <Description>Select the language for the expanded mood descriptions.</Description>
              </Field>
            </FieldGroup>
          </Fieldset>
          <Button 
            className="mt-8 w-full" 
            type="submit" 
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Suggestions...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Get Mood Suggestions
              </>
            )}
          </Button>
        </form>
        {suggestions.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4 text-indigo-700">Translation Suggestions</h2>
            <div className="space-y-4">
              {suggestions.map((suggestion, index) => (
                <Card key={index} className="p-4 bg-indigo-50 border border-indigo-200">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold mb-2 text-indigo-600">&quot;{suggestion.phrase}&quot;</h3>
                    <Button
                      outline
                      onClick={() => copyToClipboard(suggestion.phrase, index)}
                      className="text-indigo-600 hover:text-indigo-800"
                    >
                      {copiedIndex === index ? (
                        <Check className="w-4 h-4 mr-1" />
                      ) : (
                        <Copy className="w-4 h-4 mr-1" />
                      )}
                    </Button>
                  </div>
                  <div className="prose prose-stone mt-2">
                    <ReactMarkdown>{suggestion.description}</ReactMarkdown>
                  </div>
                </Card>
              ))}
            </div>
            {formData.timeTaken > 0 && (
              <Text className="text-xs text-gray-500 mt-4">
                Response time: {formData.timeTaken}s
              </Text>
            )}
          </div>
        )}
      </main>
    </div>
  );
}