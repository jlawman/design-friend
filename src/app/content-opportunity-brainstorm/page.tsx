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
    keyword: 'best hiking boots',
    searchResults: `1. REI Co-op: "10 Best Hiking Boots of 2024"
2. Switchback Travel: "Best Hiking Boots of 2024"
3. Outdoor Gear Lab: "Best Hiking Boots of 2024"
4. Backpacker: "The 12 Best Hiking Boots for 2024"
5. GearJunkie: "The Best Hiking Boots of 2024"
6. CleverHiker: "10 Best Hiking Boots of 2024"
7. Outside Online: "The Best Hiking Boots of 2024"
8. Wirecutter: "The Best Hiking Boots"
9. Adventure Alan: "Best Lightweight Hiking Boots"
10. Section Hiker: "10 Best Hiking Boots and Trail Shoes"
11. Gear Patrol: "The 25 Best Hiking Boots of 2024"
12. TripSavvy: "The 11 Best Hiking Boots of 2024"
13. Switchback Travel: "Best Lightweight Hiking Boots of 2024"
14. Outdoor Gear Lab: "Best Hiking Boots for Women of 2024"
15. REI Co-op: "How to Choose Hiking Boots"
16. Backpacker: "How to Choose Hiking Boots"
17. The Trek: "Best Hiking Boots for Thru-Hiking"
18. Clever Hiker: "How to Choose Hiking Boots"
19. Outside Online: "How to Break in Hiking Boots"
20. GearLab: "How to Choose Hiking Boots"`,
    model: 'claude-3.5-sonnet',
    timeTaken: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [contentIdeas, setContentIdeas] = useState<string[]>([]);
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
          message: `You are a content strategist tasked with identifying content opportunities for a given keyword. Your goal is to analyze search results, identify gaps in existing content, and suggest unique content ideas that could potentially outperform current top-ranking pages.

Here is the target keyword you will be working with:
<target_keyword>
${formData.keyword}
</target_keyword>

Below are the top 20 search results for this keyword:
<search_results>
${formData.searchResults}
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
[First content idea]
[Suggested title with ### markdown formatting]
**Unique Angle:** [Explanation of the unique approach with bold markdown formatting]
**Key Points:**
- [Point 1]
- [Point 2]
- [Point 3]
**Potential for Outperforming:** [Explanation of why this idea could outperform existing content]
</content_idea_1>

<content_idea_2>
[Second content idea]
[Follow the same structure as above]
</content_idea_2>

<content_idea_3>
[Third content idea]
[Follow the same structure as above]
</content_idea_3>
</result>
Ensure that your content ideas are original, well-thought-out, and have the potential to add significant value beyond what's already available in the top search results.`,
          model: formData.model,
        }),
      });
      const data = await response.json();
      setResponse(data.result);
      
      // Split the response into content analysis and content ideas
      const contentAnalysis = data.result.match(/<content_analysis>([\s\S]*?)<\/content_analysis>/)?.[1] || '';
      const contentIdeaMatches = data.result.match(/<content_idea_\d>([\s\S]*?)<\/content_idea_\d>/g);
      if (contentIdeaMatches) {
        const extractedContentIdeas = contentIdeaMatches.map((match: string) => 
          match.replace(/<\/?content_idea_\d>/g, '').trim()
        );
        setContentIdeas(extractedContentIdeas);
      }
      setResponse(contentAnalysis);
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
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Content Opportunity Brainstorm</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Fieldset>
            <Text>Enter the target keyword and search results for content ideas.</Text>
            <FieldGroup>
              <Field>
                <Label>Target Keyword</Label>
                <Textarea 
                  rows={2}
                  name="keyword" 
                  value={formData.keyword}
                  onChange={handleInputChange}
                  placeholder="Enter your target keyword here..."
                  required
                />
              </Field>
              <Field>
                <Label>Search Results</Label>
                <Textarea 
                  rows={6}
                  name="searchResults" 
                  value={formData.searchResults}
                  onChange={handleInputChange}
                  placeholder="Enter the top 20 search results here..."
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
                Analyzing...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Analyze Content
              </>
            )}
          </Button>
        </form>
        {response && (
          <div ref={responseRef} className="mt-8">
            <h2 className="text-xl font-semibold mb-4 text-indigo-700">Content Analysis</h2>
            <Card className="p-4 bg-indigo-50 border border-indigo-200">
              <div className="flex justify-between items-start">
                <div className="prose prose-stone">
                  <ReactMarkdown>{response}</ReactMarkdown>
                </div>
              </div>
            </Card>
          </div>
        )}
        {contentIdeas.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4 text-indigo-700">Content Ideas</h2>
            <div className="space-y-4">
              {contentIdeas.map((idea, index) => (
                <Card key={index} className="p-4 bg-indigo-50 border border-indigo-200">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-medium mb-2 text-indigo-600">Idea {index + 1}</h3>
                    <Button
                      outline
                      onClick={() => copyToClipboard(idea, index)}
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
                    <ReactMarkdown>{idea}</ReactMarkdown>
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
