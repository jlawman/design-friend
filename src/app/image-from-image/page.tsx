'use client';

import { ChangeEvent, FormEvent, useState } from 'react';
import { Field, FieldGroup, Fieldset, Label } from '@/components/ui/fieldset';
import { Select } from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Upload } from 'lucide-react';
import { toast, Toaster } from 'sonner';

export default function Home() {
  const [formData, setFormData] = useState({
    prompt: '',
    numImages: 1,
    image: null as File | null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: name === 'numImages' ? parseInt(value, 10) : value
    }));
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prevData => ({
        ...prevData,
        image: e.target.files![0]
      }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setGeneratedImages([]);

    try {
      const imageUrl = formData.image ? await uploadImage(formData.image) : null;

      const response = await fetch('/api/generate-images', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: formData.prompt,
          image_url: imageUrl,
          num_images: formData.numImages,
        }),
      });

      const data = await response.json();

      if (data.images) {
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

  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/upload-image', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    return data.url;
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br mb-12 from-blue-50 to-indigo-100">
      <Toaster richColors />
      <main className="w-full max-w-4xl p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Image Generator</h1>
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
            <Label>Upload Image (Optional)</Label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="mt-1"
            />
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
                <Upload className="mr-2 h-4 w-4" />
                Generate Images
              </>
            )}
          </Button>
        </form>
        {generatedImages.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-semibold mb-4">Generated Images</h2>
            <div className="grid grid-cols-2 gap-4">
              {generatedImages.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`Generated image ${index + 1}`}
                  className="w-full h-auto rounded-lg shadow-md"
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}