'use client';

import { useState, FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast, Toaster } from 'sonner';

export default function SampleUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [presignedUrl, setPresignedUrl] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result as string;
        const imageData = base64Data.split(',')[1];

        const response = await fetch('/api/store-image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            imageData,
            contentType: file.type,
            fileName: file.name,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to upload image');
        }

        const data = await response.json();
        setPresignedUrl(data.url);
        toast.success('Image uploaded successfully');
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    }
  };

  return (
    <div className="container mx-auto p-4">
      <Toaster richColors />
      <h1 className="text-2xl font-bold mb-4">Sample Image Upload</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input type="file" onChange={handleFileChange} accept="image/*" />
        <Button type="submit">Upload Image</Button>
      </form>
      {presignedUrl && (
        <div className="mt-4">
          <h2 className="text-xl font-semibold mb-2">Presigned URL:</h2>
          <a href={presignedUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 break-all">
            {presignedUrl}
          </a>
        </div>
      )}
    </div>
  );
}
