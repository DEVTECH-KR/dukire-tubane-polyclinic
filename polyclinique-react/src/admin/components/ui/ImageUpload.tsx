import { useState, useRef, useCallback, DragEvent, ChangeEvent } from 'react';

/**
 * ImageUpload Component
 * Professional image upload with preview, drag & drop, and multiple file support
 * Backend-ready: returns File objects that can be sent via FormData
 */

interface ImageUploadProps {
  value?: string | string[];
  onChange: (files: File | File[] | null, previewUrls?: string | string[]) => void;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number; // in MB
  accept?: string;
  aspectRatio?: 'free' | 'square' | 'portrait' | 'landscape' | 'wide';
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  error?: string;
}

// Aspect ratio config - reserved for future cropping feature
// const aspectRatioConfig = {
//   free: { label: 'Libre', value: undefined },
//   square: { label: '1:1', value: 1 },
//   portrait: { label: '3:4', value: 3 / 4 },
//   landscape: { label: '16:9', value: 16 / 9 },
//   wide: { label: '4:3', value: 4 / 3 },
// };

const ImageUpload = ({
  value,
  onChange,
  multiple = false,
  maxFiles = 10,
  maxSize = 5, // 5MB default
  accept = 'image/jpeg,image/png,image/webp,image/gif',
  placeholder = 'Glissez-déposez des images ou cliquez pour sélectionner',
  className = '',
  disabled = false,
  error,
}: ImageUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<{ file: File; preview: string }[]>([]);

  // Initialize with existing values
  const existingPreviews = value
    ? Array.isArray(value)
      ? value
      : [value]
    : [];

  const validateFile = (file: File): string | null => {
    // Check file type
    const validTypes = accept.split(',').map(t => t.trim());
    if (!validTypes.includes(file.type)) {
      return `Type de fichier non supporté: ${file.type}`;
    }

    // Check file size
    const maxSizeBytes = maxSize * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `Fichier trop volumineux (max ${maxSize}MB)`;
    }

    return null;
  };

  const processFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const newFiles: { file: File; preview: string }[] = [];
    let hasError = false;

    // Check max files limit
    const totalFiles = uploadedFiles.length + fileArray.length;
    if (multiple && totalFiles > maxFiles) {
      setUploadError(`Maximum ${maxFiles} fichiers autorisés`);
      return;
    }

    for (const file of fileArray) {
      const error = validateFile(file);
      if (error) {
        setUploadError(error);
        hasError = true;
        break;
      }

      // Create preview URL
      const preview = URL.createObjectURL(file);
      newFiles.push({ file, preview });

      if (!multiple) break; // Only process first file if not multiple
    }

    if (!hasError && newFiles.length > 0) {
      setUploadError(null);
      
      if (multiple) {
        const allFiles = [...uploadedFiles, ...newFiles];
        setUploadedFiles(allFiles);
        onChange(
          allFiles.map(f => f.file),
          allFiles.map(f => f.preview)
        );
      } else {
        // Clean up previous preview
        if (uploadedFiles.length > 0) {
          URL.revokeObjectURL(uploadedFiles[0].preview);
        }
        setUploadedFiles(newFiles);
        onChange(newFiles[0].file, newFiles[0].preview);
      }
    }
  }, [uploadedFiles, multiple, maxFiles, maxSize, accept, onChange]);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (disabled) return;
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFiles(files);
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFiles(files);
    }
    // Reset input to allow selecting same file again
    e.target.value = '';
  };

  const handleRemove = (index: number) => {
    // Clean up preview URL
    if (uploadedFiles[index]) {
      URL.revokeObjectURL(uploadedFiles[index].preview);
    }

    const newFiles = uploadedFiles.filter((_, i) => i !== index);
    setUploadedFiles(newFiles);
    
    if (multiple) {
      onChange(
        newFiles.length > 0 ? newFiles.map(f => f.file) : null,
        newFiles.length > 0 ? newFiles.map(f => f.preview) : undefined
      );
    } else {
      onChange(null, undefined);
    }
  };

  const allPreviews = [
    ...existingPreviews.filter(p => !uploadedFiles.some(f => f.preview === p)),
    ...uploadedFiles.map(f => f.preview),
  ];

  const hasImages = allPreviews.length > 0;

  return (
    <div className={className}>
      {/* Upload Area */}
      <div
        onClick={() => !disabled && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-6 transition-all cursor-pointer ${
          isDragging
            ? 'border-secondary bg-secondary/5'
            : hasImages
              ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'
              : 'border-gray-300 dark:border-gray-600 hover:border-secondary hover:bg-secondary/5'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${
          error || uploadError ? 'border-red-500' : ''
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileSelect}
          className="hidden"
          disabled={disabled}
        />

        {hasImages ? (
          <div className="space-y-4">
            {/* Preview Grid */}
            <div className={`grid gap-3 sm:gap-4 ${multiple ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1'}`}>
              {allPreviews.map((preview, index) => (
                <div key={index} className="relative group aspect-square">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(index);
                      }}
                      className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              ))}
              
              {/* Add More Button (for multiple) */}
              {multiple && allPreviews.length < maxFiles && (
                <div className="aspect-square border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col items-center justify-center hover:border-secondary hover:bg-secondary/5 transition-colors">
                  <i className="bi bi-plus-lg text-2xl text-gray-400"></i>
                  <span className="text-xs text-gray-500 mt-1">Ajouter</span>
                </div>
              )}
            </div>

            {/* Info */}
            {multiple && (
              <p className="text-xs text-gray-500 text-center">
                {allPreviews.length} / {maxFiles} images
              </p>
            )}
          </div>
        ) : (
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
              <i className="bi bi-cloud-upload text-3xl text-gray-400"></i>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{placeholder}</p>
            <p className="text-xs text-gray-500">
              {accept.replace(/image\//g, '').replace(/,/g, ', ').toUpperCase()} • Max {maxSize}MB
              {multiple && ` • Max ${maxFiles} fichiers`}
            </p>
          </div>
        )}
      </div>

      {/* Error Message */}
      {(error || uploadError) && (
        <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
          <i className="bi bi-exclamation-circle"></i>
          {error || uploadError}
        </p>
      )}
    </div>
  );
};

export default ImageUpload;
