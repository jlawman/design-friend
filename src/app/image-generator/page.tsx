'use client';

import { ChangeEvent, FormEvent, useState } from 'react';
import { Field, FieldGroup, Fieldset, Label } from '@/components/ui/fieldset';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Download, Maximize2, X, ImageIcon, XCircleIcon } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { Checkbox } from '@/components/ui/checkbox';

export default function Home() {
  const [formData, setFormData] = useState({
    prompt: '',
    numImages: 1,
    enhance: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<Array<{url: string, width: number, height: number}>>([]);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState<number | null>(null);
  const [isImageLoading, setIsImageLoading] = useState<boolean[]>([]);
  const [isFullscreenLoading, setIsFullscreenLoading] = useState(true);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement | HTMLSelectElement> | { target: { name: string; checked: boolean } }) => {
    const { name, value, checked } = e.target as { name: string; value?: string; checked?: boolean };
    setFormData(prevData => ({
      ...prevData,
      [name]: name === 'numImages' ? parseInt(value!, 10) : (name === 'enhance' ? checked : value)
    }));
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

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
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setGeneratedImages([]);

    let finalPrompt = formData.prompt;

    if (formData.enhance) {
      try {
        const enhanceResponse = await fetch('/api/ask-openai', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: `Enhance the following image prompt with more colorful details and descriptions: "${formData.prompt}"`,
            model: 'gpt-3.5-turbo', // You can change this to your preferred model
          }),
        });

        const enhanceData = await enhanceResponse.json();
        if (enhanceData.result) {
          finalPrompt = enhanceData.result;
          toast.success('Prompt enhanced successfully');
        }
      } catch (error) {
        console.error('Error enhancing prompt:', error);
        toast.error('Failed to enhance prompt');
      }
    }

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
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br mb-12 from-blue-50 to-indigo-100">
      <Toaster richColors />
      <main className="w-full max-w-4xl p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Image Generator</h1>
        <Text className="text-center mb-6">Generate images based on a prompt. Just describe the image you want.</Text>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Fieldset>
            <FieldGroup>
              <Field>
                <Label>Prompt</Label>
                <Textarea 
                  rows={3}
                  name="prompt" 
                  value={formData.prompt}
                  onChange={handleInputChange}
                  placeholder="Describe the image you want to generate..."
                  required
                />
              </Field>
            </FieldGroup>
          </Fieldset>
          <Fieldset>
            <Label>Number of Images</Label>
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
          <Fieldset>
            <Label>Upload Reference Image (Optional)</Label>
            <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10">
              {uploadedImage ? (
                <div className="relative">
                  <img src={uploadedImage} alt="Uploaded" className="max-h-48 rounded-lg" />
                  <button
                    type="button"
                    onClick={() => setUploadedImage(null)}
                    className="absolute -top-2 -right-2 text-red-500 hover:text-red-700"
                  >
                    <XCircleIcon className="h-6 w-6" />
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <ImageIcon className="mx-auto h-12 w-12 text-gray-300" />
                  <div className="mt-4 flex text-sm leading-6 text-gray-600">
                    <label
                      htmlFor="file-upload"
                      className="relative cursor-pointer rounded-md bg-white font-semibold text-indigo-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 hover:text-indigo-500"
                    >
                      <span>Upload a file</span>
                      <input
                        id="file-upload"
                        name="file-upload"
                        type="file"
                        className="sr-only"
                        onChange={handleFileUpload}
                        accept="image/*"
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs leading-5 text-gray-600">PNG, JPG up to 10MB</p>
                </div>
              )}
            </div>
          </Fieldset>
          <Fieldset>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="enhance"
                name="enhance"
                checked={formData.enhance}
                onCheckedChange={(checked) => handleInputChange({ target: { name: 'enhance', checked: checked as boolean } })}
              />
              <Label htmlFor="enhance">Enhance prompt (we&apos;ll automatically add more descriptions to help make the final image more vivid - adds +5 seconds processing time)</Label>
            </div>
          </Fieldset>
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
              'Generate Images'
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