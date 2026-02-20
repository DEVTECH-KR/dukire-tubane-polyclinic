/**
 * Upload Service
 * Handles all file upload operations via Cloudinary
 */
import { api } from './api';

// ===========================================
// Types
// ===========================================

export type UploadFolder =
  | 'avatars'
  | 'doctors'
  | 'gallery'
  | 'news'
  | 'partners'
  | 'services'
  | 'departments'
  | 'testimonials'
  | 'documents'
  | 'misc';

export type CloudinaryResourceType = 'image' | 'video' | 'raw' | 'auto';

export interface UploadOptions {
  folder?: UploadFolder;
  tags?: string[];
  userId?: string;
}

export interface UploadResult {
  publicId: string;
  url: string;
  originalFilename: string;
  format: string;
  resourceType: CloudinaryResourceType;
  bytes: number;
  width?: number;
  height?: number;
  duration?: number;
  createdAt: string;
  folder: string;
  placeholder?: string;
}

export interface MultipleUploadResult {
  successful: UploadResult[];
  failed: { filename: string; error: string }[];
  total: number;
  successCount: number;
  failedCount: number;
}

export interface DeleteResult {
  publicId: string;
  result: 'ok' | 'not found';
}

export interface GeneratedUrl {
  url: string;
  publicId: string;
  transformation?: TransformationOptions;
}

export interface TransformationOptions {
  width?: number;
  height?: number;
  crop?: 'scale' | 'fit' | 'fill' | 'pad' | 'thumb' | 'crop';
  quality?: string;
  format?: 'jpg' | 'png' | 'webp' | 'avif' | 'auto';
}

// ===========================================
// Upload Service
// ===========================================

export const uploadService = {
  /**
   * Upload a single image
   */
  uploadImage: async (file: File, options?: UploadOptions): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append('file', file);
    
    if (options?.folder) {
      formData.append('folder', options.folder);
    }
    if (options?.tags) {
      formData.append('tags', options.tags.join(','));
    }

    return api.post<UploadResult>('/admin/uploads/image', formData);
  },

  /**
   * Upload multiple images
   */
  uploadImages: async (files: File[], options?: UploadOptions): Promise<MultipleUploadResult> => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    
    if (options?.folder) {
      formData.append('folder', options.folder);
    }
    if (options?.tags) {
      formData.append('tags', options.tags.join(','));
    }

    return api.post<MultipleUploadResult>('/admin/uploads/images', formData);
  },

  /**
   * Upload a video
   */
  uploadVideo: async (file: File, options?: UploadOptions): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append('file', file);
    
    if (options?.folder) {
      formData.append('folder', options.folder);
    }
    if (options?.tags) {
      formData.append('tags', options.tags.join(','));
    }

    return api.post<UploadResult>('/admin/uploads/video', formData);
  },

  /**
   * Upload a document (PDF, DOC, etc.)
   */
  uploadDocument: async (file: File, options?: UploadOptions): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append('file', file);
    
    if (options?.folder) {
      formData.append('folder', options.folder);
    }
    if (options?.tags) {
      formData.append('tags', options.tags.join(','));
    }

    return api.post<UploadResult>('/admin/uploads/document', formData);
  },

  /**
   * Upload any file (auto-detect type)
   */
  uploadFile: async (file: File, options?: UploadOptions): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append('file', file);
    
    if (options?.folder) {
      formData.append('folder', options.folder);
    }
    if (options?.tags) {
      formData.append('tags', options.tags.join(','));
    }

    return api.post<UploadResult>('/admin/uploads/file', formData);
  },

  /**
   * Upload user avatar (with face-centered cropping)
   */
  uploadAvatar: async (file: File, userId?: string): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append('file', file);
    
    if (userId) {
      formData.append('userId', userId);
    }

    return api.post<UploadResult>('/admin/uploads/avatar', formData);
  },

  /**
   * Delete a file
   */
  deleteFile: async (publicId: string, resourceType?: CloudinaryResourceType): Promise<DeleteResult> => {
    return api.delete<DeleteResult>(`/admin/uploads?publicId=${encodeURIComponent(publicId)}${resourceType ? `&resourceType=${resourceType}` : ''}`);
  },

  /**
   * Delete multiple files
   */
  deleteMultiple: async (publicIds: string[], resourceType?: CloudinaryResourceType): Promise<{ deleted: Record<string, string>; partial: boolean }> => {
    return api.post<{ deleted: Record<string, string>; partial: boolean }>('/admin/uploads/bulk', {
      publicIds,
      resourceType,
    });
  },

  /**
   * Generate URL with transformations
   */
  generateUrl: async (publicId: string, options?: TransformationOptions & { resourceType?: CloudinaryResourceType }): Promise<GeneratedUrl> => {
    return api.post<GeneratedUrl>('/admin/uploads/url', {
      publicId,
      ...options,
    });
  },

  /**
   * List available folders
   */
  getFolders: async (): Promise<{ name: string; path: string }[]> => {
    return api.get<{ name: string; path: string }[]>('/admin/uploads/folders');
  },

  /**
   * List resources in a folder
   */
  getResources: async (params?: {
    folder?: string;
    resourceType?: CloudinaryResourceType;
    maxResults?: number;
    nextCursor?: string;
  }): Promise<{
    resources: UploadResult[];
    nextCursor?: string;
    totalCount: number;
  }> => {
    return api.get<{
      resources: UploadResult[];
      nextCursor?: string;
      totalCount: number;
    }>('/admin/uploads/resources', params);
  },

  /**
   * Get resource details
   */
  getResource: async (publicId: string, resourceType?: CloudinaryResourceType): Promise<UploadResult | null> => {
    return api.get<UploadResult | null>(`/admin/uploads/resource/${encodeURIComponent(publicId)}`, { resourceType });
  },

  // ===========================================
  // Utility Functions
  // ===========================================

  /**
   * Check if file is an image
   */
  isImage: (file: File): boolean => {
    return file.type.startsWith('image/');
  },

  /**
   * Check if file is a video
   */
  isVideo: (file: File): boolean => {
    return file.type.startsWith('video/');
  },

  /**
   * Check if file is a document
   */
  isDocument: (file: File): boolean => {
    const documentTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
    ];
    return documentTypes.includes(file.type);
  },

  /**
   * Get file size in human-readable format
   */
  formatFileSize: (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  /**
   * Validate file size
   */
  validateFileSize: (file: File, maxSizeMB: number): boolean => {
    return file.size <= maxSizeMB * 1024 * 1024;
  },

  /**
   * Validate file type
   */
  validateFileType: (file: File, allowedTypes: string[]): boolean => {
    return allowedTypes.includes(file.type);
  },

  /**
   * Get allowed image types
   */
  allowedImageTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],

  /**
   * Get allowed video types
   */
  allowedVideoTypes: ['video/mp4', 'video/webm', 'video/quicktime'],

  /**
   * Get allowed document types
   */
  allowedDocumentTypes: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
  ],
};

export default uploadService;
