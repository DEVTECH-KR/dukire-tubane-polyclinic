import { useState, useRef, ChangeEvent, useEffect } from 'react';
import uploadService from '../../../services/uploadService';

/**
 * AvatarUpload Component
 * Professional avatar upload with preview, validation, and upload functionality
 * Designed for user profile pictures with a clean, intuitive interface
 */

interface AvatarUploadProps {
  value?: string;
  onChange: (url: string) => void;
  userId?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  disabled?: boolean;
  className?: string;
  onUploadStart?: () => void;
  onUploadEnd?: () => void;
  onError?: (error: string) => void;
}

const sizeConfig = {
  sm: { container: 'w-16 h-16', icon: 'w-6 h-6', iconSize: 'text-sm' },
  md: { container: 'w-20 h-20', icon: 'w-7 h-7', iconSize: 'text-base' },
  lg: { container: 'w-24 h-24', icon: 'w-8 h-8', iconSize: 'text-lg' },
  xl: { container: 'w-32 h-32', icon: 'w-10 h-10', iconSize: 'text-xl' },
};

const AvatarUpload = ({
  value,
  onChange,
  userId,
  size = 'lg',
  disabled = false,
  className = '',
  onUploadStart,
  onUploadEnd,
  onError,
}: AvatarUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  const config = sizeConfig[size];
  // Use a data URI for the default avatar to avoid 404 loops
  const displayUrl = previewUrl || value || '';

  // Reset image error when value changes
  useEffect(() => {
    setImageError(false);
  }, [value]);

  const validateFile = (file: File): string | null => {
    // Check file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      return 'Format non supporté. Utilisez JPG, PNG, WebP ou GIF.';
    }

    // Check file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return 'Image trop volumineuse. Maximum 5MB.';
    }

    return null;
  };

  const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input to allow selecting same file again
    e.target.value = '';

    // Validate file
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      onError?.(validationError);
      return;
    }

    // Clear previous error
    setError(null);

    // Create preview immediately
    const preview = URL.createObjectURL(file);
    setPreviewUrl(preview);

    // Start upload
    setIsUploading(true);
    setUploadProgress(0);
    onUploadStart?.();

    try {
      // Simulate progress (actual progress would come from axios)
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      // Upload the file
      const result = await uploadService.uploadAvatar(file, userId);

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Update with the uploaded URL
      onChange(result.url);

      // Clean up preview
      URL.revokeObjectURL(preview);
      setPreviewUrl(null);

      // Reset progress after a short delay
      setTimeout(() => {
        setUploadProgress(0);
        setIsUploading(false);
        onUploadEnd?.();
      }, 500);
    } catch (err) {
      // Handle upload error
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du téléchargement';
      setError(errorMessage);
      onError?.(errorMessage);

      // Revert to previous value
      URL.revokeObjectURL(preview);
      setPreviewUrl(null);
      setIsUploading(false);
      setUploadProgress(0);
      onUploadEnd?.();
    }
  };

  const handleClick = () => {
    if (!disabled && !isUploading) {
      fileInputRef.current?.click();
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!disabled && !isUploading) {
      onChange('');
      setPreviewUrl(null);
      setError(null);
    }
  };

  return (
    <div className={`relative inline-block ${className}`}>
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || isUploading}
      />

      {/* Avatar Container */}
      <div
        onClick={handleClick}
        className={`
          ${config.container} 
          relative rounded-full overflow-hidden 
          border-4 border-white shadow-lg 
          cursor-pointer group
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${isUploading ? 'cursor-wait' : ''}
        `}
      >
        {/* Avatar Image or Placeholder */}
        {displayUrl && !imageError ? (
          <img
            src={displayUrl}
            alt="Avatar"
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          // Placeholder with icon when no avatar
          <div className="w-full h-full bg-gradient-to-br from-secondary/20 to-secondary/40 flex items-center justify-center">
            <i className={`bi bi-person-fill text-secondary/60 ${config.iconSize === 'text-xl' ? 'text-4xl' : config.iconSize === 'text-lg' ? 'text-3xl' : 'text-2xl'}`}></i>
          </div>
        )}

        {/* Upload Overlay */}
        {!disabled && !isUploading && (
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <i className={`bi bi-camera text-white ${config.iconSize}`}></i>
          </div>
        )}

        {/* Upload Progress Overlay */}
        {isUploading && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center">
            {/* Spinner */}
            <div className="w-8 h-8 border-3 border-white/30 border-t-white rounded-full animate-spin mb-2"></div>
            {/* Progress Text */}
            <span className="text-white text-xs font-medium">{uploadProgress}%</span>
          </div>
        )}
      </div>

      {/* Camera Icon Button (visible in edit mode) */}
      {!disabled && !isUploading && (
        <button
          type="button"
          onClick={handleClick}
          className={`
            absolute bottom-0 right-0 
            ${config.icon} 
            bg-secondary text-white rounded-full 
            flex items-center justify-center 
            shadow-lg hover:bg-secondary-dark 
            transition-colors z-10
          `}
          title="Changer la photo"
        >
          <i className="bi bi-camera"></i>
        </button>
      )}

      {/* Remove Button (shown when there's a custom avatar) */}
      {!disabled && !isUploading && value && (
        <button
          type="button"
          onClick={handleRemove}
          className={`
            absolute top-0 right-0 
            w-6 h-6
            bg-red-500 text-white rounded-full 
            flex items-center justify-center 
            shadow-lg hover:bg-red-600 
            transition-colors z-10
            text-xs
          `}
          title="Supprimer la photo"
        >
          <i className="bi bi-x"></i>
        </button>
      )}

      {/* Error Message */}
      {error && (
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <span className="text-xs text-red-500 bg-white dark:bg-gray-900 px-2 py-1 rounded shadow">
            {error}
          </span>
        </div>
      )}
    </div>
  );
};

export default AvatarUpload;
