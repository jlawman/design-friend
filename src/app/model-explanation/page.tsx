'use client';

import React from 'react';
import { Rocket, Clock, Turtle } from 'lucide-react';
import { Link } from '@/components/ui/link';
import { DescriptionList, DescriptionTerm, DescriptionDetails } from '@/components/ui/description-list';
import { Subheading } from '@/components/ui/heading';

const ModelExplanation = () => {
  const models = [
    {
      name: 'o1-preview',
      icon: <Clock className="w-8 h-8 text-blue-500" />,
      description: 'o1-preview is basically what you get if you let the default model from ChatGPT do some extra processing for 20-30 seconds. We think it\'s the best model for logical thinking.',
      company: 'OpenAI',
      learnMoreLink: 'https://openai.com/o1/',
      speed: {
        icon: <Turtle className="w-6 h-6 text-gray-500" />,
        count: 5,
        time: '~20 seconds'
      }
    },
    {
      name: 'Claude 3.5 Sonnet',
      icon: <Rocket className="w-8 h-8 text-purple-500" />,
      description: 'Anthropic\'s best model. We think it\'s the best model for writing and We recommend it as the go to model for 90% of the use cases on this site.',
      company: 'Anthropic',
      learnMoreLink: 'https://www.anthropic.com/news/claude-3-5-sonnet',
      speed: {
        icon: <Turtle className="w-6 h-6 text-gray-500" />,
        count: 1,
        time: '1-2 seconds'
      }
    },
    {
      name: 'GPT-4o',
      icon: <Rocket className="w-8 h-8 text-red-500" />,
      description: 'GPT-4o is the default model from ChatGPT. It\'s a very powerful model and we have it hear to let people who love it use it, but we don\'t think it\'s the best for logical thinking or writing.',
      company: 'OpenAI',
      learnMoreLink: 'https://openai.com/index/hello-gpt-4o/',
      speed: {
        icon: <Turtle className="w-6 h-6 text-gray-500" />,
        count: 1,
        time: '1-2 seconds'
      }
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-gray-900 mb-12">AI Model Explanations</h1>
        <div className="space-y-12">
          {models.map((model, index) => (
            <div key={index} className="bg-white shadow-lg rounded-lg overflow-hidden">
              <div className="p-6">
                <Subheading className="flex items-center mb-4">
                  {model.icon}
                  <span className="ml-4">{model.name}</span>
                </Subheading>
                <DescriptionList>
                  <DescriptionTerm>Description</DescriptionTerm>
                  <DescriptionDetails>{model.description}</DescriptionDetails>

                  <DescriptionTerm>Company</DescriptionTerm>
                  <DescriptionDetails>{model.company}</DescriptionDetails>

                  <DescriptionTerm>Speed</DescriptionTerm>
                  <DescriptionDetails className="flex items-center">
                    {Array(model.speed.count).fill(model.speed.icon).map((icon, i) => (
                      <span key={i} className="mr-1">{icon}</span>
                    ))}
                    
                  </DescriptionDetails>
                  <DescriptionTerm>Learn More</DescriptionTerm>
                  <DescriptionDetails>
                    <Link href={model.learnMoreLink} className="text-blue-600 hover:text-blue-800">
                      Model Announcement
                    </Link>
                  </DescriptionDetails>

                </DescriptionList>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ModelExplanation;
