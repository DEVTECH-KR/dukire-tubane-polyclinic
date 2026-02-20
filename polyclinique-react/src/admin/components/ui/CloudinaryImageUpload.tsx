import { useState, useRef, useCallback, DragEvent, ChangeEvent } from 'react';
import { uploadService, UploadResult, UploadFolder } from '../../../services/uploadService';

/**
 * CloudinaryImageUpload Component
 * Professional image upload with automatic Cloudinary upload
 * Returns persistent Cloudinary URLs, not blob URLs
 */

interface CloudinaryImageUploadProps {
  value?: string;
  onChange: (url: string | null) => void;
  folder?: UploadFolder;
  maxSize?: number; // in MB
  accept?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  error?: string;
}

const CloudinaryImageUpload = ({
  value,
  onChange,
  folder = 'misc',
  maxSize = 5,
  accept = 'image/jpeg,image/png,image/webp,image/gif,image/svg+xml',
  placeholder = 'Glissez-déposez une image ou cliquez pour sélectionner',
  className = '',
  disabled = false,
  error,
}: CloudinaryImageUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string>('');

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

  const uploadFile = useCallback(async (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setUploadError(validationError);
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    setUploadProgress('Téléchargement en cours...');

    try {
      const result: UploadResult = await uploadService.uploadImage(file, { folder });
      
      // Return the persistent Cloudinary URL
      onChange(result.url);
      setUploadProgress('');
    } catch (err) {
      console.error('Upload error:', err);
      setUploadError('Erreur lors du téléchargement. Veuillez réessayer.');
      setUploadProgress('');
    } finally {
      setIsUploading(false);
    }
  }, [folder, maxSize, accept, onChange]);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled && !isUploading) {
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
    
    if (disabled || isUploading) return;
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      uploadFile(files[0]);
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      uploadFile(files[0]);
    }
    // Reset input to allow selecting same file again
    e.target.value = '';
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    setUploadError(null);
  };

  const hasImage = !!value;

  return (
    <div className={className}>
      {/* Upload Area */}
      <div
        onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-4 transition-all ${
          isUploading
            ? 'border-secondary bg-secondary/5 cursor-wait'
            : isDragging
              ? 'border-secondary bg-secondary/5 cursor-copy'
              : hasImage
                ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 cursor-pointer'
                : 'border-gray-300 dark:border-gray-600 hover:border-secondary hover:bg-secondary/5 cursor-pointer'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${
          error || uploadError ? 'border-red-500' : ''
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileSelect}
          className="hidden"
          disabled={disabled || isUploading}
        />

        {isUploading ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-secondary mx-auto"></div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">{uploadProgress}</p>
          </div>
        ) : hasImage ? (
          <div className="relative group">
            <div className="aspect-video w-full max-w-xs mx-auto overflow-hidden rounded-lg">
              <img
                src={value}
                alt="Preview"
                className="w-full h-full object-contain bg-gray-100 dark:bg-gray-800"
                onError={(e) => {
                  // Handle broken image
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🖼️</text></svg>';
                }}
              />
            </div>
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleRemove}
                className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                title="Supprimer"
              >
                <i className="bi bi-trash"></i>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="p-2 bg-secondary text-white rounded-full hover:bg-secondary/80 transition-colors"
                title="Remplacer"
              >
                <i className="bi bi-arrow-repeat"></i>
              </button>
            </div>
            <p className="text-xs text-gray-500 text-center mt-2 truncate px-2">
              {value.includes('cloudinary') ? 'Image hébergée sur Cloudinary' : value.substring(0, 50)}
            </p>
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
              <i className="bi bi-cloud-upload text-2xl text-gray-400"></i>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{placeholder}</p>
            <p className="text-xs text-gray-500">
              {accept.replace(/image\//g, '').replace(/,/g, ', ').toUpperCase()} • Max {maxSize}MB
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

export default CloudinaryImageUpload;
