'use client';

import { ChangeEvent, FormEvent, useRef, useEffect } from 'react';
import { Field, FieldGroup, Fieldset, Label, Legend } from '@/components/ui/fieldset';
import { Select } from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Send, Check, Copy } from 'lucide-react';
import React from 'react';
import { useState } from 'react';
import { Description } from '@/components/ui/fieldset';
import { LinkIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast, Toaster } from 'sonner'; // Update this import

export default function Home() {
  const [response, setResponse] = useState('');
  const [formData, setFormData] = useState({
    keyword: '',
    pageContent: ``,
    model: 'claude-3.5-sonnet',
    timeTaken: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [metaDescriptions, setMetaDescriptions] = useState<string[]>([]);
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
          message: `You are tasked with creating 5 varied meta descriptions for given page content, incorporating a primary keyword and focusing on different user benefits or pain points. This task aims to improve the website's visibility in search results and increase click-through rates.

Here is the page content you will be creating meta descriptions for:
<page_content>${formData.pageContent}</page_content>

The primary keyword to incorporate in each meta description is:
<primary_keyword>${formData.keyword}</primary_keyword>

For each meta description, follow these requirements:
1. Keep it under 155 characters
2. Incorporate the primary keyword naturally
3. Focus on a different user benefit or pain point
4. Make it compelling and action-oriented
5. Ensure it accurately represents the page content

Before writing the meta descriptions, take a moment to brainstorm potential user benefits and pain points related to the URL and primary keyword. Consider various aspects such as time-saving, problem-solving, convenience, cost-effectiveness, or unique features.

When creating the meta descriptions, aim for variety in:
- Sentence structure
- Tone (e.g., informative, urgent, curious, authoritative)
- Call-to-action phrases
- Highlighted benefits or pain points

Present your output in the following format:
<result>
<meta_description_1>
[First meta description]
</meta_description_1>
<meta_description_2>
[Second meta description]
</meta_description_2>
..
<meta_description_5>
[Fifth meta description]
</meta_description_5>
</result>

Ensure that each meta description is on a new line and numbered as shown above. Double-check that all meta descriptions meet the requirements before submitting your final answer.`,
          model: formData.model,
        }),
      });
      const data = await response.json();
      setResponse(''); // Clear the response as we're not using it for general content analysis anymore
      
      // Update this part to extract meta descriptions
      const metaDescriptionMatches = data.result.match(/<meta_description_\d>([\s\S]*?)<\/meta_description_\d>/g);
      if (metaDescriptionMatches) {
        const extractedMetaDescriptions = metaDescriptionMatches.map((match: string) => 
          match.replace(/<\/?meta_description_\d>/g, '').trim()
        );
        setMetaDescriptions(extractedMetaDescriptions);
      }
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
      toast.success('Copied to clipboard'); // This line shows the success toast
      setTimeout(() => setCopiedIndex(null), 2000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Toaster richColors />
      <main className="w-full max-w-2xl p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Meta Description Brainstorm</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Fieldset>
            <Legend>Meta Description Brainstorm</Legend>
            <Text>Enter the page content you want to create meta descriptions for.</Text>
            <FieldGroup>
              <Field>
                <Label>Page Content</Label>
                <Textarea 
                  rows={2}
                  name="pageContent" 
                  value={formData.pageContent}
                  onChange={handleInputChange}
                  placeholder="Copy the entire page content here..."
                  required
                />
              </Field>
              <Field>
                <Label>Primary Keyword</Label>
                <Input 
                  name="keyword" 
                  value={formData.keyword}
                  onChange={handleInputChange}
                  placeholder="Enter the primary keyword here..."
                  required
                />
              </Field>
            </FieldGroup>
            <Field className="mt-6">
              <Label>Model</Label>
              <Description>
                <a href="/model-explanation" className="flex items-center">
                  <LinkIcon className="w-4 h-4 mr-1" />
                  Model Explanations
                </a>
              </Description>
              <Select
                name="model"
                value={formData.model}
                onChange={handleInputChange}
              >
                <option value="gpt-4o">gpt-4o (Default model from ChatGPT)</option>
                <option value="o1-preview">o1-preview (Most logical but slow)</option>
                  <option value="claude-3.5-sonnet">Claude 3.5 Sonnet (The best at writing)</option>
              </Select>
            </Field>
          </Fieldset>
          <Button 
            className="mt-8 w-full" 
            type="submit" 
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Generate Meta Descriptions
              </>
            )}
          </Button>
        </form>
        {metaDescriptions.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4 text-indigo-700">Generated Meta Descriptions</h2>
            <div className="space-y-4">
              {metaDescriptions.map((description, index) => (
                <Card key={index} className="p-4 bg-indigo-50 border border-indigo-200">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-medium mb-2 text-indigo-600">Meta Description {index + 1}</h3>
                    <Button
                      outline
                      onClick={() => copyToClipboard(description, index)}
                      className="text-indigo-600 hover:text-indigo-800"
                    >
                      {copiedIndex === index ? (
                        <Check className="w-4 h-4 mr-1" />
                      ) : (
                        <Copy className="w-4 h-4 mr-1" />
                      )}
                    </Button>
                  </div>
                  <p className="text-sm text-gray-700">{description}</p>
                  <p className="text-xs text-gray-500 mt-2">Character count: {description.length}</p>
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
