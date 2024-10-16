'use client';

import { EnvelopeIcon, ListBulletIcon, LanguageIcon, SwatchIcon, PhotoIcon, LightBulbIcon } from '@heroicons/react/24/outline';

const actions = [
  {
    title: 'Email Check',
    href: '/email-check',
    icon: EnvelopeIcon,
    iconForeground: 'text-blue-700',
    iconBackground: 'bg-blue-50',
    description: 'Check and validate multilingual email content.',
  },
  {
    title: 'Mood-List Expander',
    href: '/mood-list-expander',
    icon: ListBulletIcon,
    iconForeground: 'text-blue-700',
    iconBackground: 'bg-blue-50',
    description: 'Expand and explore mood-related word lists.',
  },
  {
    title: 'Phrase Finder',
    href: '/multilingual-phrase-finder',
    icon: LanguageIcon,
    iconForeground: 'text-blue-700',
    iconBackground: 'bg-blue-50',
    description: 'Find and translate phrases across multiple languages.',
  },
  {
    title: 'Palette Suggestion',
    href: '/palette-suggestion',
    icon: SwatchIcon,
    iconForeground: 'text-green-700',
    iconBackground: 'bg-green-50',
    description: 'Get color palette suggestions for your designs.',
  },
  {
    title: 'Image Generator',
    href: '/image-generator',
    icon: PhotoIcon,
    iconForeground: 'text-green-700',
    iconBackground: 'bg-green-50',
    description: 'Create images based on a prompt. Just describe the image you want.',
  },
  {
    title: 'Material Brainstorm',
    href: '/material-brainstorm',
    icon: LightBulbIcon,
    iconForeground: 'text-green-700',
    iconBackground: 'bg-green-50',
    description: 'Brainstorm materials for your design projects.',
  },
];

// Separate actions into writing-related and image-related groups
const writingActions = actions.slice(0, 3);
const imageActions = actions.slice(3);

function classNames(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-start pt-24 p-6 sm:p-24">
      <div className="text-center mb-8 sm:mb-12">
        <h1 className="hidden sm:block text-3xl sm:text-4xl font-extrabold text-gray-900 sm:text-5xl sm:tracking-tight lg:text-6xl">
          Design Venn
        </h1>
        <p className="mt-0 sm:mt-5 text-lg sm:text-xl text-gray-500">
          A collection of small AI tools related to interior design and communication in the Nordic region.
        </p>
      </div>
      <div className="w-full max-w-4xl">
        {['Visual Tools', 'Writing Tools'].map((sectionTitle, index) => (
          <div key={sectionTitle}>
            <div className={` ${index > 0 ? 'mt-8 border-t border-gray-200' : 'mt-2'} pt-8`}>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">{sectionTitle}</h2>
            </div>
            <div className="divide-y divide-gray-200 overflow-hidden rounded-lg bg-gray-200 shadow sm:grid sm:grid-cols-3 sm:gap-px sm:divide-y-0">
              {(index === 0 ? imageActions : writingActions).map((action, actionIdx) => (
                <div
                  key={action.title}
                  className={classNames(
                    actionIdx === 0 ? 'rounded-tl-lg rounded-tr-lg sm:rounded-tr-none' : '',
                    actionIdx === 2 ? 'sm:rounded-tr-lg' : '',
                    actionIdx === imageActions.length - 1 ? 'rounded-bl-lg rounded-br-lg sm:rounded-bl-none' : '',
                    actionIdx === imageActions.length - 3 ? 'sm:rounded-bl-lg' : '',
                    'group relative bg-white p-4 sm:p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-500'
                  )}
                >
                  <div className="flex items-center sm:block">
                    <span
                      className={classNames(
                        action.iconBackground,
                        action.iconForeground,
                        'inline-flex rounded-lg p-2 sm:p-3 ring-4 ring-white'
                      )}
                    >
                      <action.icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                    </span>
                    <h3 className="ml-3 sm:ml-0 sm:mt-8 text-base font-semibold leading-6 text-gray-900">
                      <a href={action.href} className="focus:outline-none">
                        <span className="absolute inset-0" aria-hidden="true" />
                        {action.title}
                      </a>
                    </h3>
                  </div>
                  <p className="mt-2 text-sm text-gray-500 hidden sm:block">
                    {action.description}
                  </p>
                  <span
                    className="pointer-events-none absolute right-6 top-6 text-gray-300 group-hover:text-gray-400"
                    aria-hidden="true"
                  >
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20 4h1a1 1 0 00-1-1v1zm-1 12a1 1 0 102 0h-2zM8 3a1 1 0 000 2V3zM3.293 19.293a1 1 0 101.414 1.414l-1.414-1.414zM19 4v12h2V4h-2zm1-1H8v2h12V3zm-.707.293l-16 16 1.414 1.414 16-16-1.414-1.414z" />
                    </svg>
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
