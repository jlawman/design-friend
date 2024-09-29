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
    originalPhrase: 'back to the drawing board',
    targetLanguage: 'Norwegian',
    timeTaken: 0,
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
          message: `You are a language assistant tasked with finding appropriate translations or equivalent expressions in a target language based on a given phrase or idea in the user's language. Your goal is to provide 3 suggestions in the target language, along with descriptions in the user's original language that explain how each suggestion relates to the original phrase.

Here is the phrase or idea in the user's language:
<phrase>
${formData.originalPhrase}
</phrase>

The target language for the suggestions is:
<target_language>
${formData.targetLanguage}
</target_language>

Generate 3 suggestions in the target language that capture the meaning, connotation, or essence of the given phrase. For each suggestion:
1. Provide the suggestion in the target language
2. Describe the suggestion in the user's original language, explaining how it relates to the original phrase
3. Include any relevant cultural context, usage notes, or nuances that might be helpful

Present your response in the following format:

<result>
<suggestion1_phrase>
[Suggestion in target language]
</suggestion1_phrase>
<suggestion1_description>
[Explanation in user's language]
</suggestion1_description>

<suggestion2_phrase>
[Suggestion in target language]
</suggestion2_phrase>
<suggestion2_description>
[Explanation in user's language]
</suggestion2_description>

<suggestion3_phrase>
[Suggestion in target language]
</suggestion3_phrase>
<suggestion3_description>
[Explanation in user's language]
</suggestion3_description>
</result>

Ensure that your suggestions and descriptions are clear, accurate, and helpful for someone trying to express the given phrase or idea in the target language. Use markdown for clarity.`,          
          model: 'claude-3.5-sonnet', 
        }),
      });
      const data = await response.json();
      
      // Parse suggestions from the response
      const suggestionMatches = data.result.match(/<suggestion\d_phrase>([\s\S]*?)<\/suggestion\d_phrase>\s*<suggestion\d_description>([\s\S]*?)<\/suggestion\d_description>/g);
      if (suggestionMatches) {
        const extractedSuggestions = suggestionMatches.map((match: string) => {
          const phrase = match.match(/<suggestion\d_phrase>([\s\S]*?)<\/suggestion\d_phrase>/)?.[1].trim() || '';
          const description = match.match(/<suggestion\d_description>([\s\S]*?)<\/suggestion\d_description>/)?.[1].trim() || '';
          return { phrase, description };
        });
        setSuggestions(extractedSuggestions);
      }
      setResponse(data.result);
    } catch (error) {
      console.error('Error calling OpenAI:', error);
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

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Toaster richColors />
      <main className="w-full max-w-2xl p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Multilingual Phrase Finder</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Fieldset>
            <Text>Struggling to find the right words in a particular language? Enter a word or phrase and select the target language for translation suggestions.</Text>
            <FieldGroup>
              <Field>
                <Label>Original Phrase</Label>
                <Textarea 
                  rows={2}
                  name="originalPhrase" 
                  value={formData.originalPhrase}
                  onChange={handleInputChange}
                  placeholder="Enter your original phrase here..."
                  required
                />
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
                  <option value="Swedish">Swedish</option>
                  <option value="Norwegian">Norwegian</option>
                  <option value="Finnish">Finnish</option>
                  <option value="Icelandic">Icelandic</option>
                </Select>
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
                Get Translation Suggestions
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