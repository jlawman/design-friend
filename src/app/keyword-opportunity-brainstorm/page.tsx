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

export default function Home() {
  const [response, setResponse] = useState('');
  const [formData, setFormData] = useState({
    seedKeyword: 'digital marketing strategies',
    model: 'claude-3.5-sonnet',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement | HTMLSelectElement>) => {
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
          message: `You are tasked with analyzing a seed keyword and generating 10 long-tail keyword variations with lower competition but good search intent. You will also need to estimate search volume and difficulty for each variation.

The seed keyword you will be working with is:
<seed_keyword>
${formData.seedKeyword}
</seed_keyword>

To complete this task, follow these steps:

1. Analyze the seed keyword:
   - Consider the main topic or theme
   - Identify potential user intents (informational, transactional, navigational)
   - Think about related subtopics or aspects of the main keyword

2. Generate 10 long-tail keyword variations:
   - Use the insights from your analysis to create more specific, longer phrases
   - Ensure each variation is unique and adds value beyond the original seed keyword
   - Focus on phrases that have lower competition but maintain good search intent

3. For each long-tail keyword variation:
   - Estimate the difficulty on a scale of 1-100 (1 being easiest, 100 being most difficult)
   - Base these estimates on your understanding of the topic and keyword competitiveness

4. Present your results in the following format for each variation:
   a. Long-tail keyword variation
   b. Estimated difficulty (1-100)

Remember to prioritize variations that are likely to have lower competition while still maintaining good search intent. This means focusing on more specific, niche phrases that users are likely to search for.

Provide your complete analysis and list of long-tail keyword variations within <result></result> tags. Ensure that you include exactly 10 variations, each with the required information.`,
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
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Keyword Brainstorming Tool</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Fieldset>
            <Legend>Keyword Details</Legend>
            <Text>Enter the seed keyword for long-tail keyword brainstorming.</Text>
            <FieldGroup>
              <Field>
                <Label>Seed Keyword</Label>
                <Textarea 
                  name="seedKeyword" 
                  value={formData.seedKeyword}
                  onChange={handleInputChange}
                  placeholder="Enter your seed keyword..."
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
                >
                  <option value="gpt-4o">gpt-4o</option>
                  <option value="o1-preview">o1-preview</option>
                  <option selected value="claude-3.5-sonnet">Claude 3.5 Sonnet</option>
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
                Exploring Keywords...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Explore Keywords
              </>
            )}
          </Button>
        </form>
        {response && (
          <div ref={responseRef} className="mt-8 p-6 bg-indigo-50 rounded-lg border border-indigo-200">
            <h2 className="text-xl font-semibold mb-4 text-indigo-700">Keyword Variations</h2>
            <div className="max-w-none">
              <p className="whitespace-pre-wrap">{response}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
