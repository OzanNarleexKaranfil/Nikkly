'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, Loader2 } from 'lucide-react';
import { Button } from './button';
import { cn } from '../../lib/utils';
import Image from 'next/image';

interface FileUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  onUpload: (files: File[]) => Promise<string[]>;
  maxFiles?: number;
  disabled?: boolean;
}

export function FileUpload({
  value,
  onChange,
  onUpload,
  maxFiles = 6,
  disabled = false,
}: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (disabled || isUploading) return;
      
      const remainingSlots = maxFiles - value.length;
      const filesToUpload = acceptedFiles.slice(0, remainingSlots);
      
      if (filesToUpload.length === 0) return;

      setIsUploading(true);
      try {
        const newUrls = await onUpload(filesToUpload);
        onChange([...value, ...newUrls]);
      } catch (error) {
        console.error('Upload failed:', error);
      } finally {
        setIsUploading(false);
      }
    },
    [value, onChange, onUpload, maxFiles, disabled, isUploading]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
    },
    maxFiles: maxFiles - value.length,
    disabled: disabled || isUploading || value.length >= maxFiles,
  });

  const removeImage = (index: number) => {
    const newValue = value.filter((_, i) => i !== index);
    onChange(newValue);
  };

  return (
    <div className="space-y-4">
      {/* Image Preview Grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {value.map((url, index) => (
            <div key={url} className="relative aspect-square group">
              <Image
                src={url}
                alt={`Photo ${index + 1}`}
                fill
                className="object-cover rounded-lg"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => removeImage(index)}
                disabled={disabled}
              >
                <X className="h-4 w-4" />
              </Button>
              {index === 0 && (
                <div className="absolute bottom-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                  Main
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload Area */}
      {value.length < maxFiles && (
        <div
          {...getRootProps()}
          className={cn(
            'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
            isDragActive && 'border-primary bg-primary/5',
            disabled || isUploading
              ? 'cursor-not-allowed opacity-50'
              : 'hover:border-primary hover:bg-primary/5',
            value.length >= maxFiles && 'hidden'
          )}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-2">
            {isUploading ? (
              <>
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Uploading...</p>
              </>
            ) : (
              <>
                <Upload className="h-10 w-10 text-muted-foreground" />
                <p className="text-sm font-medium">
                  {isDragActive
                    ? 'Drop images here'
                    : 'Drag & drop images or click to browse'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {value.length} of {maxFiles} photos uploaded
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {value.length >= maxFiles && (
        <p className="text-sm text-center text-muted-foreground">
          Maximum {maxFiles} photos reached
        </p>
      )}
    </div>
  );
}

