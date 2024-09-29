'use client';

import { ChangeEvent, FormEvent, useRef, useEffect } from 'react';
import { Field, FieldGroup, Fieldset, Label, Legend } from '@/components/ui/fieldset';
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export default function Home() {
  const [response, setResponse] = useState('');
  const [formData, setFormData] = useState({
    platform: 'Twitter',
    socialMediaPost: '',
    extraContext: '',
    model: 'claude-3.5-sonnet',
    timeTaken: 0,
    emojiUsage: 'Mimic Original',
    tone: 'Mimic Original',
    contentLength: 'Mimic Original',
    hashtagDensity: 'Mimic Original',
    callToAction: 'Mimic Original',
    mediaIncorporation: 'Mimic Original',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [remixes, setRemixes] = useState<string[]>([]);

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
          message: `You are a content strategist tasked with identifying content opportunities for a given keyword. Your goal is to analyze search results, identify gaps in existing content, and suggest unique content ideas that could potentially outperform current top-ranking pages.

Here is the target keyword you will be working with:
<target_keyword>
${formData.socialMediaPost}
</target_keyword>

Below are the top 20 search results for this keyword:
<search_results>
${formData.extraContext}
</search_results>

Please follow these steps:

1. Carefully analyze the provided search results. Pay attention to:
   - Common themes and topics covered
   - Content formats (e.g., listicles, how-to guides, in-depth articles)
   - Depth of information provided
   - Unique selling points of each result

2. Identify content gaps and unique angles:
   - Look for subtopics or perspectives that are not well-covered in the existing results
   - Consider different content formats that might be underrepresented
   - Think about potential questions or pain points that the current results might not fully address

3. Based on your analysis, generate 3 detailed content ideas that could potentially outperform the existing results. For each idea:
   - Provide a compelling title
   - Explain the unique angle or approach
   - Outline key points or sections to be covered
   - Describe why this idea could outperform existing content

Present your findings in the following format:

<result>
<content_analysis>
[Provide a brief overview of your analysis of the existing content, highlighting common themes and identifying gaps]
</content_analysis>

<content_idea_1>
1. [First content idea]
   Title: [Suggested title]
   Unique Angle: [Explanation of the unique approach]
   Key Points:
   - [Point 1]
   - [Point 2]
   - [Point 3]
   Potential for Outperforming: [Explanation of why this idea could outperform existing content]
</content_idea_1>

<content_idea_2>
2. [Second content idea]
   [Follow the same structure as above]
</content_idea_2>

<content_idea_3>
3. [Third content idea]
   [Follow the same structure as above]
</content_idea_3>
</result>
Ensure that your content ideas are original, well-thought-out, and have the potential to add significant value beyond what's already available in the top search results.`,
          model: formData.model,
        }),
      });
      const data = await response.json();
      setResponse(data.result);
      
      // Split the response into separate remixes
      const remixMatches = data.result.match(/<remix_\d>([\s\S]*?)<\/remix_\d>/g);
      if (remixMatches) {
        const extractedRemixes = remixMatches.map((match: string) => 
          match.replace(/<\/?remix_\d>/g, '').trim()
        );
        setRemixes(extractedRemixes);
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

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <main className="w-full max-w-2xl p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Social Media Post Remixer</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Fieldset>
            <Legend>Post Details</Legend>
            <Text>Enter the details of the social media post to be remixed.</Text>
            <FieldGroup>
              <Field>
                <Label>Target Platform</Label>
                <Select 
                  name="platform"
                  value={formData.platform}
                  onChange={handleInputChange}
                >
                  <option value="Twitter">Twitter</option>
                  <option value="Facebook">Facebook</option>
                  <option value="Instagram">Instagram</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="TikTok">TikTok</option>
                </Select>
              </Field>
              <Field>
                <Label>Original Social Media Post</Label>
                <Textarea 
                  rows={4}
                  name="socialMediaPost" 
                  value={formData.socialMediaPost}
                  onChange={handleInputChange}
                  placeholder="Enter your original social media post here..."
                  required
                />
              </Field>
              <Field>
                <Label>Extra Context (Optional)</Label>
                <Textarea 
                  rows={3}
                  name="extraContext" 
                  value={formData.extraContext}
                  onChange={handleInputChange}
                  placeholder="Enter any additional context or ideas for the remixes..."
                />
              </Field>
            </FieldGroup>
            <Accordion type="single" collapsible className="my-4 w-full">
              <AccordionItem value="customization-options">
                <AccordionTrigger className="text-indigo-700">Show/Hide Customization Options</AccordionTrigger>
                <AccordionContent>
                  <FieldGroup>
                    <Field>
                      <Label>Emoji Usage</Label>
                      <Select 
                        name="emojiUsage"
                        value={formData.emojiUsage}
                        onChange={handleInputChange}
                      >
                        <option value="Mimic Original">Mimic Original</option>
                        <option value="None">None</option>
                        <option value="Light">Light</option>
                        <option value="Default">Default</option>
                        <option value="Heavy">Heavy</option>
                        <option value="Extreme">Extreme</option>
                      </Select>
                    </Field>
                    <Field>
                      <Label>Tone</Label>
                      <Select 
                        name="tone"
                        value={formData.tone}
                        onChange={handleInputChange}
                      >
                        <option value="Mimic Original">Mimic Original</option>
                        <option value="Neutral">Neutral</option>
                        <option value="Casual">Casual</option>
                        <option value="Professional">Professional</option>
                        <option value="Humorous">Humorous</option>
                        <option value="Inspirational">Inspirational</option>
                        <option value="Controversial">Controversial</option>
                      </Select>
                    </Field>
                    <Field>
                      <Label>Content Length</Label>
                      <Select 
                        name="contentLength"
                        value={formData.contentLength}
                        onChange={handleInputChange}
                      >
                        <option value="Mimic Original">Mimic Original</option>
                        <option value="Very Short">Very Short</option>
                        <option value="Short">Short</option>
                        <option value="Medium">Medium</option>
                        <option value="Long">Long</option>
                        <option value="Very Long">Very Long</option>
                      </Select>
                    </Field>
                    <Field>
                      <Label>Hashtag Density</Label>
                      <Select 
                        name="hashtagDensity"
                        value={formData.hashtagDensity}
                        onChange={handleInputChange}
                      >
                        <option value="Mimic Original">Mimic Original</option>
                        <option value="None">None</option>
                        <option value="Minimal">Minimal</option>
                        <option value="Moderate">Moderate</option>
                        <option value="High">High</option>
                        <option value="Extreme">Extreme</option>
                      </Select>
                    </Field>
                    <Field>
                      <Label>Call to Action</Label>
                      <Select 
                        name="callToAction"
                        value={formData.callToAction}
                        onChange={handleInputChange}
                      >
                        <option value="Mimic Original">Mimic Original</option>
                        <option value="None">None</option>
                        <option value="Subtle">Subtle</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Strong">Strong</option>
                        <option value="Aggressive">Aggressive</option>
                      </Select>
                    </Field>
                    <Field>
                      <Label>Media Incorporation</Label>
                      <Select 
                        name="mediaIncorporation"
                        value={formData.mediaIncorporation}
                        onChange={handleInputChange}
                      >
                        <option value="Mimic Original">Mimic Original</option>
                        <option value="None">None</option>
                        <option value="Suggest Image">Suggest Image</option>
                        <option value="Suggest Video">Suggest Video</option>
                        <option value="Suggest Link">Suggest Link</option>
                        <option value="Suggest Poll">Suggest Poll</option>
                      </Select>
                    </Field>
                  </FieldGroup>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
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
                Remixing...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Remix Post
              </>
            )}
          </Button>
        </form>
        {remixes.length > 0 && (
          <div ref={responseRef} className="mt-8">
            <h2 className="text-xl font-semibold mb-4 text-indigo-700">Generated Post Remixes</h2>
            <div className="space-y-4">
              {remixes.map((remix, index) => (
                <Card key={index} className="p-4 bg-indigo-50 border border-indigo-200">
                  <h3 className="text-lg font-medium mb-2 text-indigo-600">Remix {index + 1}</h3>
                  <div className="prose prose-stone">
                    <ReactMarkdown>{remix}</ReactMarkdown>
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
