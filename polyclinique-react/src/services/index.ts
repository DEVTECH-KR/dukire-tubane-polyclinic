/**
 * Services Index
 * Export all API services from a single entry point
 */

// Core API
export { default as apiClient, api, tokenManager } from './api';
export type { ApiResponse, PaginatedResponse, ApiError } from './api';

// Authentication
export { default as authService } from './authService';
export type {
  LoginCredentials,
  LoginResponse,
  TwoFactorSetupResponse,
  TwoFactorVerifyRequest,
  PasswordResetRequest,
  PasswordResetConfirm,
  ChangePasswordRequest,
  RefreshTokenResponse,
} from './authService';

// File Uploads
export { default as uploadService } from './uploadService';
export type {
  UploadFolder,
  CloudinaryResourceType,
  UploadOptions,
  UploadResult,
  MultipleUploadResult,
  DeleteResult,
  GeneratedUrl,
  TransformationOptions,
} from './uploadService';

// Content Services
export { departmentService } from './departmentService';
export { serviceService } from './serviceService';
export { staffService } from './staffService';
export { newsService } from './newsService';
export { partnerService } from './partnerService';

// Lead Generation Services
export { appointmentService } from './appointmentService';
export { contactService } from './contactService';

// FAQ Service
export { faqService } from './faqService';
export type { FAQCategoryCount } from './faqService';

// Gallery Service
export { galleryService } from './galleryService';
export type { GalleryCategoryCount } from './galleryService';

// Testimonial Service
export { testimonialService } from './testimonialService';
export type { TestimonialPublicStats } from './testimonialService';
