'use client';

import { useState, ChangeEvent, FormEvent, useRef, useEffect, useCallback } from 'react';
import { Field, FieldGroup, Fieldset, Label, Legend } from '@/components/ui/fieldset';
import { Select } from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Send } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { Description } from '@/components/ui/fieldset';
import { LinkIcon } from 'lucide-react';
import { Divider } from '@/components/ui/divider';
import { Tooltip } from '@/components/ui/tooltip';
import { toast, Toaster } from 'sonner';
import { Copy, Check } from 'lucide-react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { HelpCircle } from 'lucide-react'; // Add this import

// Add this new component at the top of the file, outside the main function
const Correction = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOpen = useCallback(() => setIsOpen(!isOpen), []);

  return (
    <span className="relative inline-block group">
      <span className="bg-yellow-100 px-1 py-0.5 rounded">
        {children}
        <sup>
          <HelpCircle
            className="inline-block ml-0.5 w-3 h-3 text-gray-500 cursor-help"
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
          />
        </sup>
      </span>
      {isOpen && (
        <div className="absolute z-10 p-2 bg-white border border-gray-300 rounded shadow-lg text-sm max-w-xs left-1/2 transform -translate-x-1/2 mt-1">
          {title}
        </div>
      )}
    </span>
  );
};

export default function EmailCheck() {
  const [response, setResponse] = useState({
    result: '',
    timeTaken: 0
  });
  const [formData, setFormData] = useState({
    emailText: `Dear Team,
I hope this email finds you good. We have important meeting tomorrow for discuss new project.
Is very excited about opportunity to work together on this. I think we can make big success if we putting our minds to it.
Please bringing any ideas you have for project. We need creative thinking for solve problems.
Meeting start at 10 AM in conference room. Don't forget bring your laptop for presentation.
If you have any question, please don't hesitating to contact me.`,
    explanationLanguage: 'English', // Add this new state
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Create a reference to the response div
  const responseRef = useRef<HTMLDivElement>(null);

  // Scroll to the response div when the result is updated
  useEffect(() => {
    if (response.result && responseRef.current) {
      responseRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [response.result]);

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
          message: `You are tasked with cleaning up an email text, focusing only on changes that address non-native speaker errors. Your goal is to make the email sound more natural while preserving the original meaning and tone. You will highlight your changes with mouseoverable comments to explain the corrections. We support English and Nordic languages. 

Here is the email text you need to clean up:

<email_text>
${formData.emailText}
</email_text>

Follow these steps to complete the task:

1. Carefully read through the entire email text.

2. Identify errors or awkward phrasings that indicate the writer is not a native speaker of the language their e-mail is written in. Focus on:
   - Incorrect grammar or syntax
   - Unnatural word choices or idioms
   - Awkward sentence structures

3. Make corrections only for the issues identified in step 2. Do not alter the content, tone, or style of the email beyond these necessary changes.

4. For each correction you make, add a mouseoverable comment.  To do this, use the following format for any lines you have changed
   <correction_title="Explanation of the change">[correct text here]</correction>
   Replace "Explanation of the change" with a brief description of why the change was made.

5. If a sentence or phrase is correct and natural-sounding, leave it unchanged.

6. Preserve the original formatting, including paragraphs, line breaks, and any stylistic elements like bold or italic text.

7. After making all necessary corrections, present the cleaned-up email text with the mouseoverable comments in place.

8. Provide all explanations in ${formData.explanationLanguage}. However, the corrections should be in the original language of the email.

Remember, the goal is to make minimal edits to the email to make it sound more natural while maintaining its original meaning and tone. Only make changes that address non-native speaker errors, and explain each change with a mouseoverable comment.

Provide your cleaned-up email text in <result></result> tags.`,
          model: 'claude-3.5-sonnet', // Always use Claude 3.5 Sonnet
        }),
      });
      const data = await response.json();
      setResponse({
        result: data.result,
        timeTaken: data.timeTaken
      });
    } catch (error) {
      console.error('Error calling OpenAI:', error);
      setResponse({
        result: 'Error occurred while calling OpenAI',
        timeTaken: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    const cleanText = text.replace(/<correction[^>]*>|<\/correction>/g, '');
    navigator.clipboard.writeText(cleanText).then(() => {
      setIsCopied(true);
      toast.success('Copied to clipboard');
      setTimeout(() => setIsCopied(false), 2000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };



  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Toaster richColors />
      <main className="w-full max-w-4xl p-8 bg-white rounded-lg shadow-lg mt-6">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Multilingual Email Check</h1>
        <Text>Struggling to write native-sounding emails in a particular language? Copy your email here, and we'll check it for non-native language and polish it up for you.</Text>
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <Fieldset>
            <Legend>Email Details</Legend>
            <Text>Enter the email text to be cleaned up.</Text>
            <FieldGroup>
              <Field>
                <Textarea 
                  rows={10}
                  name="emailText" 
                  value={formData.emailText}
                  onChange={handleInputChange}
                  placeholder="Paste your email text here..."
                />
              </Field>
              <Field>
                <Label>Explanation Language</Label>
                <Select
                  name="explanationLanguage"
                  value={formData.explanationLanguage}
                  onChange={handleInputChange}
                >
                  <option value="English">English</option>
                  <option value="Norwegian">Norwegian</option>
                  <option value="Swedish">Swedish</option>
                  <option value="Danish">Danish</option>
                  <option value="Finnish">Finnish</option>
                  <option value="Icelandic">Icelandic</option>
                  {/* Add more language options as needed */}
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
                Cleaning up...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Clean up
              </>
            )}
          </Button>
        </form>
        {response.result && (
          <div ref={responseRef} className="mt-8 p-6 bg-indigo-50 rounded-lg border border-indigo-200 relative">
            <div className="max-w-none">
              <article className="prose prose-stone whitespace-pre-wrap">
                {response.result.split(/(<correction[^>]*>.*?<\/correction>)/g).map((part, index) => {
                  if (part.startsWith('<correction')) {
                    const match = part.match(/<correction title="([^"]+)">([^<]+)<\/correction>/);
                    if (match) {
                      const [_, title, text] = match;
                      return (
                        <Correction key={index} title={title}>
                          {text}
                        </Correction>
                      );
                    }
                  }
                  return part;
                })}
              </article>
              <Button
                outline
                onClick={() => copyToClipboard(response.result)}
                className="absolute top-2 right-2 text-indigo-600 hover:text-indigo-800"
              >
                {isCopied ? (
                  <Check className="w-4 h-4 mr-1" />
                ) : (
                  <Copy className="w-4 h-4 mr-1" />
                )}
                {isCopied ? 'Copied' : 'Copy'}
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}