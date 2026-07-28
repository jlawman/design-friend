'use client';

import { ChangeEvent, FormEvent, useState, useCallback } from 'react';
import { Field, FieldGroup, Fieldset, Label } from '@/components/ui/fieldset';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Download, Maximize2, X, ImageIcon, XCircleIcon, Wand2Icon } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { useDropzone } from 'react-dropzone';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function Home() {
  const [formData, setFormData] = useState({
    prompt: '',
    numImages: 1,
    realism: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<Array<{url: string, width: number, height: number}>>([]);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState<number | null>(null);
  const [isImageLoading, setIsImageLoading] = useState<boolean[]>([]);
  const [isFullscreenLoading, setIsFullscreenLoading] = useState(true);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'aesthetics' | 'realism'>('aesthetics');

  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement | HTMLSelectElement> | { target: { name: string; value: string; checked?: boolean } }) => {
    const { name, value, checked } = e.target as { name: string; value?: string; checked?: boolean };
    setFormData(prevData => ({
      ...prevData,
      [name]: name === 'numImages' ? parseInt(value!, 10) : (name === 'enhance' ? checked : value)
    }));

    // Reset numImages to 1 if switching to realism tab
    if (name === 'activeTab' && value === 'realism') {
      setFormData(prevData => ({
        ...prevData,
        numImages: 1
      }));
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    try {
      const response = await fetch('/api/store-image', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (data.url) {
        setUploadedImage(data.url);
        toast.success('Image uploaded successfully');
      } else {
        toast.error('Failed to upload image');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('An error occurred while uploading the image');
    } finally {
      setIsUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.png', '.jpg', '.gif']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const handleEnhancePrompt = async () => {
    setIsEnhancing(true);
    try {
      const enhanceResponse = await fetch('/api/ask-openai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `You are an AI assistant tasked with improving the quality of image generation prompts. Your goal is to enhance the original prompt to create more detailed, vivid, and specific descriptions that will result in higher-quality generated images.

Here is the original prompt you need to improve:

<original_prompt>
${formData.prompt}
</original_prompt>

To improve this prompt, follow these guidelines:

1. Add more specific details about the subject, setting, lighting, mood, and style.
2. Include relevant artistic terms, techniques, or references that could enhance the image quality.
3. Specify camera angles, perspectives, or composition details if applicable.
4. Incorporate sensory details to make the description more vivid.
5. Consider adding time period, cultural context, or thematic elements if relevant.
6. Ensure the prompt remains coherent and focused on a single, clear concept.
7. Aim for a length of 2-4 sentences, balancing detail with conciseness.

Now, write an improved version of the original prompt that incorporates these guidelines. Be creative and expansive in your improvements, but make sure to maintain the core idea of the original prompt.

Present your response in the following format:

<result>
[Insert your improved prompt here]
</result>`,
          model: 'gpt-5.4-nano', // You can change this to your preferred model
        }),
      });

      const enhanceData = await enhanceResponse.json();
      if (enhanceData.result) {
        setFormData(prevData => ({
          ...prevData,
          prompt: enhanceData.result
        }));
        toast.success('Prompt enhanced successfully');
      }
    } catch (error) {
      console.error('Error enhancing prompt:', error);
      toast.error('Failed to enhance prompt');
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setGeneratedImages([]);

    let finalPrompt = formData.prompt;

    // Update the realism value based on the active tab
    const isRealism = activeTab === 'realism';

    try {
      const response = await fetch('/api/generate-images', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: finalPrompt,
          num_images: formData.numImages,
          image_url: uploadedImage,
          realism: isRealism, // Add this line to send the realism value
        }),
      });

      const data = await response.json();

      if (data.images && Array.isArray(data.images)) {
        setGeneratedImages(data.images);
      } else {
        toast.error('Failed to generate images');
      }
    } catch (error) {
      console.error('Error generating images:', error);
      toast.error('An error occurred while generating images');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (url: string, index: number) => {
    setIsDownloading(index);
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `generated-image-${index + 1}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading image:', error);
      toast.error('Failed to download image');
    } finally {
      setIsDownloading(null);
    }
  };

  const openFullscreen = (url: string) => {
    setFullscreenImage(url);
  };

  const closeFullscreen = () => {
    setFullscreenImage(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 pt-12 pb-24">
      <Toaster richColors />
      <main className="w-full max-w-4xl mx-auto p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Image Generator</h1>
        <Text className="text-center mb-6">Generate images based on a description. Just describe the image you want. Optionally enhance your image description to add more details, or add a reference image to guide the new images.</Text>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Fieldset>
            <FieldGroup>
              <Field>
                <Label>Image Description</Label>
                <Textarea 
                  rows={3}
                  name="prompt" 
                  value={formData.prompt}
                  onChange={handleInputChange}
                  placeholder="Describe the image you want to generate..."
                  required
                  className="w-full"
                />
                <Button
                  type="button"
                  plain
                  onClick={handleEnhancePrompt}
                  disabled={isEnhancing || !formData.prompt}
                  className="mt-2"
                >
                  {isEnhancing ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Wand2Icon className="h-4 w-4 mr-2" />
                  )}
                  Expand Description
                </Button>
                <Text className="text-sm text-gray-500">(Click this to add more details to your description which can improve the quality of the generated image.)</Text>
              </Field>
            </FieldGroup>
          </Fieldset>
          <Field>
            <Label className="font-semibold">Generation Type</Label>
          </Field>
          <Tabs value={activeTab} onValueChange={(value) => {
            setActiveTab(value as 'aesthetics' | 'realism');
            handleInputChange({ target: { name: 'activeTab', value } });
          }}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="aesthetics">Optimized for Aesthetics</TabsTrigger>
              <TabsTrigger value="realism">Optimized for Realism</TabsTrigger>
            </TabsList>
            <TabsContent value="aesthetics">
              <Text className="mb-2">Generate any type of image optimized for pleasing aesthetics. With this option, you can also pass in an optional reference image to guide the generation.</Text>
              <Fieldset className="mt-4">
                <Label>Number of Generated Images</Label>
                <Select
                  name="numImages"
                  value={formData.numImages.toString()}
                  onChange={handleInputChange}
                >
                  {[1, 2, 3, 4].map((num) => (
                    <option key={num} value={num}>
                      {num}
                    </option>
                  ))}
                </Select>
              </Fieldset>
              <Fieldset className="mt-4">
                <Label>Upload Reference Image (Optional)</Label>
                <div {...getRootProps()} className={`mt-2 flex justify-center rounded-lg border border-dashed px-6 py-10 ${isDragActive ? 'border-indigo-600 bg-indigo-50' : 'border-gray-900/25'}`}>
                  {uploadedImage ? (
                    <div className="relative">
                      <Image 
                        src={uploadedImage} 
                        alt="Uploaded" 
                        className="max-h-48 rounded-lg" 
                        width={192} // Added width property
                        height={192} // Added height property for aspect ratio
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setUploadedImage(null);
                        }}
                        className="absolute -top-2 -right-2 text-red-500 hover:text-red-700"
                      >
                        <XCircleIcon className="h-6 w-6" />
                      </button>
                    </div>
                  ) : isUploading ? (
                    <div className="text-center">
                      <Loader2 className="mx-auto h-12 w-12 text-indigo-600 animate-spin" />
                      <p className="mt-4 text-sm text-gray-600">Uploading image...</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <ImageIcon className="mx-auto h-12 w-12 text-gray-300" />
                      <div className="mt-4 flex text-sm leading-6 text-gray-600">
                        <label className="relative cursor-pointer rounded-md font-semibold text-indigo-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 hover:text-indigo-500">
                          <span>Upload a file</span>
                          <input {...getInputProps()} />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs leading-5 text-gray-600">PNG, JPG up to 10MB</p>
                    </div>
                  )}
                </div>
              </Fieldset>
            </TabsContent>
            <TabsContent value="realism">
              <Text className="mb-2">Choose this if you want to maximize the realism of the image. It is especially useful if people are in the image, but no reference image is possible.</Text>
              <Text className="text-sm text-gray-500">Note: This option generates only one image.</Text>
            </TabsContent>
          </Tabs>

          <Button 
            className="mt-8 w-full" 
            type="submit" 
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Images...
              </>
            ) : (
              <>
                <Wand2Icon className="mr-2 h-4 w-4" />
                Generate Images
              </>
            )}
          </Button>
        </form>
        {generatedImages.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-semibold mb-4">Generated Images</h2>
            <div className="grid grid-cols-2 gap-6">
              {generatedImages.map((image, index) => (
                <div key={index} className="relative group overflow-hidden rounded-lg shadow-md">
                  {isImageLoading[index] && (
                    <Skeleton className="w-full h-64" /> // Adjust height as needed
                  )}
                  <Image
                    src={image.url}
                    alt={`Generated image ${index + 1}`}
                    width={image.width}
                    height={image.height}
                    className={`w-full h-auto transition-transform duration-300 group-hover:scale-110 ${
                      isImageLoading[index] ? 'hidden' : ''
                    }`}
                    onLoad={() => {
                      const newLoadingState = [...isImageLoading];
                      newLoadingState[index] = false;
                      setIsImageLoading(newLoadingState);
                    }}
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-4">
                    <Button
                      onClick={() => handleDownload(image.url, index)}
                      className="bg-white text-indigo-600 hover:bg-indigo-100"
                      disabled={isDownloading === index}
                    >
                      {isDownloading === index ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="mr-2 h-4 w-4" />
                      )}
                      Download
                    </Button>
                    <Button
                      onClick={() => openFullscreen(image.url)}
                      className="bg-white text-indigo-600 hover:bg-indigo-100"
                    >
                      <Maximize2 className="mr-2 h-4 w-4" />
                      Full Screen
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {fullscreenImage && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
          <div className="relative w-[90vw] h-[90vh] max-w-4xl max-h-[90vh]">
            {isFullscreenLoading && <Skeleton className="absolute inset-0" />}
            <Image
              src={fullscreenImage}
              alt="Fullscreen preview"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
              className="rounded-lg object-contain"
              onLoad={() => setIsFullscreenLoading(false)}
            />
            <Button
              onClick={closeFullscreen}
              className="absolute top-2 right-2 bg-white text-indigo-600 hover:bg-indigo-100"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}