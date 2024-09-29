'use client';

import { useState, ChangeEvent, FormEvent, useRef, useEffect } from 'react';
import { Field, FieldGroup, Fieldset, Label, Legend, Description } from '@/components/ui/fieldset';
import { Select } from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Send, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import React from 'react';
import { LinkIcon } from 'lucide-react';
import { Input } from '@/components/ui/input'; // Added import for Input component
import { Card } from '@/components/ui/card'; // Add this import
import { toast, Toaster } from 'sonner';

export default function Home() {
  const [response, setResponse] = useState('');
  const [formData, setFormData] = useState({
    reviewType: 'positive',
    businessName: 'Acme Corp',
    city: 'New York',
    primaryService: 'software development',
    model: 'claude-3.5-sonnet',
    timeTaken: 0,
    voiceSample: '',
    voiceDescription: '',
    originalReview: '' // Add this new field
  });
  const [isLoading, setIsLoading] = useState(false);
  const [templates, setTemplates] = useState<string[]>([]);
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
          message: `You are tasked with generating personalized response templates for business reviews. Your goal is to create authentic, engaging responses that address the reviewer's feedback while naturally incorporating specific keywords.

You will be given the following inputs:
<review_type>${formData.reviewType}</review_type>
<business_name>${formData.businessName}</business_name>
<city>${formData.city}</city>
<primary_service>${formData.primaryService}</primary_service>
${formData.voiceSample ? `<voice_sample>${formData.voiceSample}</voice_sample>` : ''}
${formData.voiceDescription ? `<voice_description>${formData.voiceDescription}</voice_description>` : ''}
${formData.originalReview ? `<original_review>${formData.originalReview}</original_review>` : ''}

Guidelines for generating personalized response templates:

1. Create three distinct response templates.
2. Each template should be appropriate for the review_type (positive or negative).
3. Naturally incorporate the business_name, city, and primary_service into each response.
4. If provided, use the voice_sample and voice_description to tailor the tone and style of the responses.
5. For positive reviews:
   - Express gratitude for the feedback
   - Highlight a specific aspect of the service mentioned (if applicable)
   - Encourage future visits or referrals
6. For negative reviews:
   - Apologize for the unsatisfactory experience
   - Show empathy and understanding
   - Offer to address the issue and improve
   - Provide contact information for further discussion
7. Keep responses between 50-100 words each.
8. Vary the structure and wording of each response to avoid repetition.

Output your response templates in the following format:
<result>
<template1>
[First response template]
</template1>
<template2>
[Second response template]
</template2>
<template3>
[Third response template]
</template3>
</result>

Here are examples of good responses (do not copy these exactly):

For a positive review:
"Thank you for your wonderful review! We're thrilled to hear you enjoyed your experience at [business_name] in [city]. Our team takes pride in providing top-notch [primary_service], and we're glad it showed. We look forward to serving you again soon!"

For a negative review:
"We're sorry to hear about your disappointing experience at [business_name]. As the leading provider of [primary_service] in [city], we strive for excellence and clearly fell short. Please contact our manager at manager@[business_name].com so we can make things right and ensure a better experience next time."

Additional tips:
- Use a friendly and professional tone
- Be specific in your responses, but avoid overpromising
- Maintain a positive attitude, even when addressing negative reviews
- Subtly highlight the business's strengths and unique selling points

Remember to generate three unique templates that fit the given review type and naturally incorporate all provided keywords.`,
          model: formData.model,
        }),
      });
      const data = await response.json();
      setResponse(data.result);
      
      // Split the response into separate templates
      const templateMatches = data.result.match(/<template\d>([\s\S]*?)<\/template\d>/g);
      if (templateMatches) {
        const extractedTemplates = templateMatches.map((match: string) => 
          match.replace(/<\/?template\d>/g, '').trim()
        );
        setTemplates(extractedTemplates);
      }
    } catch (error) {
      console.error('Error calling OpenAI:', error);
      setResponse('Error occurred while calling OpenAI');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIndex(index);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedIndex(null), 2000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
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
      <Toaster richColors />
      <main className="w-full max-w-2xl p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Business Review Response Generator</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Fieldset>
            <Legend>Review Details</Legend>
            <Text>Enter the details of the business review to generate response templates.</Text>
            <FieldGroup>
              <Field>
                <Label>Review Type</Label>
                <Select 
                  name="reviewType"
                  value={formData.reviewType}
                  onChange={handleInputChange}
                >
                  <option value="positive">Positive</option>
                  <option value="negative">Negative</option>
                </Select>
              </Field>
              <Field>
                <Label>Business Name</Label>
                <Input
                  name="businessName" 
                  value={formData.businessName}
                  onChange={handleInputChange}
                  placeholder="Enter business name..."
                />
              </Field>
              <Field>
                <Label>City</Label>
                <Input 
                  name="city" 
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="Enter city..."
                />
              </Field>
              <Field>
                <Label>Primary Service</Label>
                <Input 
                  name="primaryService" 
                  value={formData.primaryService}
                  onChange={handleInputChange}
                  placeholder="Enter primary service..."
                />
              </Field>
              <Field>
                <Label>Voice Sample (Optional)</Label>
                <Textarea
                  name="voiceSample"
                  value={formData.voiceSample}
                  onChange={handleInputChange}
                  placeholder="Enter a sample of the business's voice..."
                  rows={3}
                />
              </Field>
              <Field>
                <Label>Voice Description (Optional)</Label>
                <Input
                  name="voiceDescription"
                  value={formData.voiceDescription}
                  onChange={handleInputChange}
                  placeholder="Describe the desired voice (e.g., friendly, professional)..."
                />
              </Field>
              <Field>
                <Label>Original Review (Optional)</Label>
                <Textarea
                  name="originalReview"
                  value={formData.originalReview}
                  onChange={handleInputChange}
                  placeholder="Enter the original review text..."
                  rows={4}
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
                Generating...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Generate Response Templates
              </>
            )}
          </Button>
        </form>
        {templates.length > 0 && (
          <div ref={responseRef} className="mt-8">
            <h2 className="text-xl font-semibold mb-4 text-indigo-700">Generated Response Templates</h2>
            <div className="space-y-4">
              {templates.map((template, index) => (
                <Card key={index} className="p-4 bg-indigo-50 border border-indigo-200">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-medium mb-2 text-indigo-600">Template {index + 1}</h3>
                    <Button
                      outline
                      onClick={() => copyToClipboard(template, index)}
                      className="text-indigo-600 hover:text-indigo-800"
                    >
                      {copiedIndex === index ? (
                        <Check className="w-4 h-4 mr-1" />
                      ) : (
                        <Copy className="w-4 h-4 mr-1" />
                      )}
                    </Button>
                  </div>
                  <div className="prose prose-stone">
                    <ReactMarkdown>{template}</ReactMarkdown>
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
