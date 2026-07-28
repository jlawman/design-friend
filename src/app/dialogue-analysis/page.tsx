'use client';

import { useState, ChangeEvent, FormEvent, useRef, useEffect } from 'react';
import { Field, FieldGroup, Fieldset, Label, Legend } from '@/components/ui/fieldset';
import { Select } from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, WandSparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { Description } from '@/components/ui/fieldset';
import { LinkIcon } from 'lucide-react';
import { Divider } from '@/components/ui/divider';


export default function DialogueAnalysis() {
  const [response, setResponse] = useState({
    result: '',
    errors: '',
    suggestions: '',
    timeTaken: 0
  });
  const [formData, setFormData] = useState({
    doctorLanguage: 'English',
    patientLanguage: 'Spanish',
    medicalSpecialty: 'General',
    conversationText: `Doctor
------
Good morning. What brings you in today?

Interpreter
------
Buenos días. ¿Qué le trae por aquí hoy?

Patient
-------
Tengo un dolor agudo en el costado derecho que empeora cuando respiro profundamente.

Interpreter
------
I have a sharp pain on my right side that gets worse when I breathe deeply.

Doctor
------
I see. When did this pain start, and have you experienced any fever or chills?

Interpreter
------
Entiendo. ¿Cuándo comenzó este dolor y ha experimentado fiebre o escalofríos?

Patient
-------
Comenzó hace unos tres días. No he tenido fiebre, pero sí he sentido como si tuviera "carne de gallina" a veces.

Interpreter
------
It started about three days ago. I haven't had a fever, but I have felt like I have "goosebumps" sometimes.

Doctor
------
Interesting. When you say "goosebumps," do you mean you feel cold, or is it more of a skin sensation?

Interpreter
------
Interesante. Cuando dice "carne de gallina", ¿quiere decir que siente frío, o es más una sensación en la piel?

Patient
-------
Es más como un hormigueo en la piel, como si algo estuviera caminando sobre mí. ¿Eso es normal?

Interpreter
------
It's more like a tingling in the skin, as if something were walking on me. Is that normal?

Doctor
------
That's an unusual symptom. It could be related to nerve irritation. I'd like to perform a few tests, including checking for costochondritis and possibly ordering an MRI to rule out any intercostal neuralgia.

Interpreter
------
Ese es un síntoma inusual. Podría estar relacionado con irritación nerviosa. Me gustaría realizar algunas pruebas, incluyendo una revisión de costocondritis y posiblemente ordenar una resonancia magnética para descartar cualquier neuralgia intercostal.

Patient
-------
¿Neuralgia inter-qué? No entiendo estos términos médicos. ¿Es grave?

Interpreter
------
Intercostal what? I don't understand these medical terms. Is it serious?`,
    analysisDepth: 'Standard',
    model: 'gpt-5.6-terra',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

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
          message: `
<conversation>
${encodeURIComponent(formData.conversationText)}
</conversation>
<doctor_language>${encodeURIComponent(formData.doctorLanguage)}</doctor_language>
<patient_language>${encodeURIComponent(formData.patientLanguage)}</patient_language>
<medical_specialty>${encodeURIComponent(formData.medicalSpecialty)}</medical_specialty>
<analysis_depth>${encodeURIComponent(formData.analysisDepth)}</analysis_depth>
<instructions>
  Analyze this medical interpretation conversation. Identify any translation errors, omissions, or inaccuracies. Provide insights on the quality of interpretation and suggestions for improvement. Enclose the main analysis in <result></result> tags, specific errors in <errors></errors> tags, and improvement suggestions in <suggestions></suggestions> tags. The output should be in markdown format for clarity.
</instructions>
          `,
          model: formData.model,
        }),
      });
      const data = await response.json();
      setResponse({
        result: data.result,
        errors: data.errors,
        suggestions: data.suggestions,
        timeTaken: data.timeTaken
      });
    } catch (error) {
      console.error('Error calling OpenAI:', error);
      setResponse({
        result: 'Error occurred while calling OpenAI',
        errors: '',
        suggestions: '',
        timeTaken: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  function closeModal() {
    setIsOpen(false);
  }

  function openModal() {
    setIsOpen(true);
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <main className="w-full max-w-4xl p-8 bg-white rounded-lg shadow-lg mt-6">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Dialogue Analysis</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Fieldset>
            <Legend>Conversation Details</Legend>
            <Text>Enter the details for the medical interpretation conversation to be analyzed.</Text>
            <FieldGroup>
              <Field>
                <Label>Doctor Language</Label>
                <Select 
                  name="doctorLanguage"
                  value={formData.doctorLanguage}
                  onChange={handleInputChange}
                >
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Chinese">Chinese</option>
                </Select>
              </Field>
              <Field>
                <Label>Patient Language</Label>
                <Select 
                  name="patientLanguage"
                  value={formData.patientLanguage}
                  onChange={handleInputChange}
                >
                  <option value="Spanish">Spanish</option>
                  <option value="English">English</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Chinese">Chinese</option>
                </Select>
              </Field>
              <Field>
                <Label>Medical Specialty</Label>
                <Select 
                  name="medicalSpecialty"
                  value={formData.medicalSpecialty}
                  onChange={handleInputChange}
                >
                  <option value="General">General</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Neurology">Neurology</option>
                  <option value="Oncology">Oncology</option>
                  <option value="Pediatrics">Pediatrics</option>
                </Select>
              </Field>
              <Field>
                <Label>Analysis Depth</Label>
                <Select 
                  name="analysisDepth"
                  value={formData.analysisDepth}
                  onChange={handleInputChange}
                >
                  <option value="Basic">Basic</option>
                  <option value="Standard">Standard</option>
                  <option value="Comprehensive">Comprehensive</option>
                </Select>
              </Field>
              <Field>
                <Label>Conversation Text</Label>
                <Textarea 
                  rows={10}
                  name="conversationText" 
                  value={formData.conversationText}
                  onChange={handleInputChange}
                  placeholder="Paste your conversation here..."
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
                  <option value="gpt-5.6-terra">gpt-4o</option>
                  <option value="gpt-5.6-terra">o1-preview</option>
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
                Analyzing...
              </>
            ) : (
              <>
               <WandSparkles className="mr-2 h-4 w-4" />
                Analyze
              </>
            )}
          </Button>
        </form>
        {response.result && (
          <div ref={responseRef} className="mt-8 p-6 bg-indigo-50 rounded-lg border border-indigo-200">
            <div className="max-w-none">
              <article className="prose prose-stone">
                <ReactMarkdown>{response.result}</ReactMarkdown>
                {response.timeTaken > 0 && (
                  <Text className="text-xs text-gray-500 mb-4">
                    Response time: {response.timeTaken}s
                  </Text>
                )}
                <Button
                  type="button"
                  onClick={openModal}
                >
                  View Errors and Suggestions
                </Button>
              </article>
            </div>
          </div>
        )}

        <Transition appear show={isOpen} as={Fragment}>
          <Dialog as="div" className="relative z-10" onClose={closeModal}>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-black bg-opacity-25" />
            </Transition.Child>

            <div className="fixed inset-0 overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4 text-center">
                <Transition.Child
                  as={Fragment}
                  enter="ease-out duration-300"
                  enterFrom="opacity-0 scale-95"
                  enterTo="opacity-100 scale-100"
                  leave="ease-in duration-200"
                  leaveFrom="opacity-100 scale-100"
                  leaveTo="opacity-0 scale-95"
                >
                  <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                    <Dialog.Title
                      as="h3"
                      className="text-lg font-medium leading-6 text-gray-900"
                    >
                      
                    </Dialog.Title>
                    <Dialog.Description className="mt-2 text-sm text-gray-500">
                      
                    </Dialog.Description>
                    <div className="mt-4">
                      <h4 className="text-md font-medium text-gray-700">Errors</h4>
                      <div className="mt-2 prose prose-sm max-w-none text-gray-500">
                        <ReactMarkdown>{response.errors}</ReactMarkdown>
                      </div>
                      <Divider className="my-4" />
                      <h4 className="text-md font-medium text-gray-700 mt-4">Suggestions</h4>
                      <div className="mt-2 prose prose-sm max-w-none text-gray-500">
                        <ReactMarkdown>{response.suggestions}</ReactMarkdown>
                      </div>
                    </div>

                    <div className="mt-6">
                      <button
                        type="button"
                        className="inline-flex justify-center rounded-md border border-transparent bg-indigo-100 px-4 py-2 text-sm font-medium text-indigo-900 hover:bg-indigo-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                        onClick={closeModal}
                      >
                        Close
                      </button>
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition>
      </main>
    </div>
  );
}
