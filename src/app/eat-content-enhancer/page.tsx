'use client';

import { useState, ChangeEvent, FormEvent, useRef, useEffect } from 'react';
import { Field, FieldGroup, Fieldset, Label, Legend } from '@/components/ui/fieldset';
import { Select } from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Send } from 'lucide-react';
import React from 'react';
import { Description } from '@/components/ui/fieldset';
import { LinkIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
export default function Home() {
  const [response, setResponse] = useState('');
  const [formData, setFormData] = useState({
    articleDraft: '',
    industry: '',
    model: 'claude-3.5-sonnet',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement | HTMLSelectElement | HTMLInputElement>) => {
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
          message: `You are tasked with analyzing an article draft and suggesting ways to boost E-A-T (Expertise, Authoritativeness, Trustworthiness) signals for a specific industry niche. Your goal is to enhance the article's credibility and relevance in search engine rankings.

Here is the article draft to analyze:
<article_draft>
${formData.articleDraft}
</article_draft>

The industry niche for this article is: ${formData.industry}

E-A-T signals are crucial for demonstrating the quality and reliability of content to search engines. They help establish the credibility of the author and the website, which can positively impact search rankings and user trust.

Please follow these steps:

1. Carefully read and analyze the article draft, paying attention to any existing E-A-T signals.

2. Consider the specific {{INDUSTRY}} niche and what would be most relevant and valuable for demonstrating expertise, authoritativeness, and trustworthiness in this field.

3. Suggest 3 additions to the article that would significantly boost E-A-T signals. These additions should be specific and tailored to the {{INDUSTRY}} niche.

For each suggestion, provide:
a) A brief description of the addition
b) An explanation of how it demonstrates expertise, authoritativeness, or trustworthiness
c) Where in the article it should be placed (beginning, middle, end, or a specific section)

Present your analysis and suggestions in the following format:

<result>
Existing E-A-T signals in the article:
[List any notable E-A-T signals already present in the draft]

Suggested additions to boost E-A-T:

1. [First suggestion]
   Description: [Brief description of the addition]
   E-A-T impact: [Explanation of how it boosts E-A-T]
   Placement: [Where to add in the article]

2. [Second suggestion]
   Description: [Brief description of the addition]
   E-A-T impact: [Explanation of how it boosts E-A-T]
   Placement: [Where to add in the article]

3. [Third suggestion]
   Description: [Brief description of the addition]
   E-A-T impact: [Explanation of how it boosts E-A-T]
   Placement: [Where to add in the article]
</result>

Ensure that your suggestions are practical, relevant to the {{INDUSTRY}} niche, and would significantly enhance the article's E-A-T signals.`,
          model: formData.model,
        }),
      });
      const data = await response.json();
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

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <main className="w-full max-w-2xl p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">E-A-T Content Enhancer</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Fieldset>
            <Legend>Article Details</Legend>
            <Text>Enter your article draft and industry for E-A-T enhancement suggestions.</Text>
            <FieldGroup>
              <Field>
                <Label>Article Draft</Label>
                <Textarea 
                  name="articleDraft" 
                  value={formData.articleDraft}
                  onChange={handleInputChange}
                  placeholder="Enter your article draft..."
                  rows={10}
                  required
                />
              </Field>
              <Field>
                <Label>Industry</Label>
                <Input 
                  name="industry" 
                  value={formData.industry}
                  onChange={handleInputChange}
                  placeholder="Enter the industry niche..."
                  required
                />
              </Field>
              <Field>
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
                  required
                >
                <option value="gpt-4o">gpt-4o (Default model from ChatGPT)</option>
                <option value="o1-preview">o1-preview (Most logical but slow)</option>
                  <option value="claude-3.5-sonnet">Claude 3.5 Sonnet (The best at writing)</option>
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
                Analyzing E-A-T...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Enhance E-A-T
              </>
            )}
          </Button>
        </form>
        {response && (
          <div ref={responseRef} className="mt-8 p-6 bg-indigo-50 rounded-lg border border-indigo-200">
            <h2 className="text-xl font-semibold mb-4 text-indigo-700">E-A-T Enhancement Suggestions</h2>
            <div className="max-w-none">
              <p className="whitespace-pre-wrap">{response}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
