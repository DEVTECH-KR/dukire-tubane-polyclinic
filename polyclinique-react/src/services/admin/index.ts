/**
 * Admin Services Index
 * Export all admin API services from a single entry point
 */

// User Management
export { adminUserService } from './userService';
export type {
  UserFilters,
  UserStats,
  CreateUserDto,
  UpdateUserDto,
  UpdateProfileDto,
  ChangePasswordDto,
  PaginatedUsers,
} from './userService';

// Dashboard
export { dashboardService } from './dashboardService';
export type {
  DashboardStats,
  RecentActivity,
  DashboardData,
  ActionRequired,
  AppointmentStats as DashboardAppointmentStats,
  MessageStats as DashboardMessageStats,
  NewsletterStats as DashboardNewsletterStats,
  PartnerStats as DashboardPartnerStats,
  NewsStats as DashboardNewsStats,
  ContentStats,
  ActivitySummary,
  ChartDataPoint,
  ActivityChartDataPoint,
} from './dashboardService';
export {
  activityTypeConfig,
  actionLabels,
  getActionLabel,
  getActivityTypeConfig,
  formatRelativeTime,
} from './dashboardService';

// Notifications
export { notificationService } from './notificationService';
export type {
  NotificationFilters,
  PaginatedNotifications,
} from './notificationService';

// Doctor Management
export { adminDoctorService } from './doctorService';
export type {
  DoctorFilters,
  CreateDoctorDto,
  UpdateDoctorDto,
  PaginatedDoctors,
  DoctorStats,
} from './doctorService';

// Service Management
export { adminServiceService } from './serviceManagementService';
export type {
  ServiceFilters,
  CreateServiceDto,
  UpdateServiceDto,
  PaginatedServices,
  ServiceStats,
} from './serviceManagementService';

// Appointment Management
export { adminAppointmentService } from './appointmentManagementService';
export type {
  AdminAppointment,
  AppointmentFilters,
  PaginatedAppointments,
  AppointmentStats,
  ValidateAppointmentDto,
  RejectAppointmentDto,
  CompleteAppointmentDto,
  CancelAppointmentDto,
  AppointmentStatus,
} from './appointmentManagementService';

// Message Management
export { adminMessageService } from './messageService';
export type {
  ContactMessage,
  MessageFilters,
  PaginatedMessages,
  MessageStats,
  ReplyMessageDto,
} from './messageService';

// News Management
export { adminNewsService } from './newsManagementService';
export type {
  NewsFilters,
  CreateNewsDto,
  UpdateNewsDto,
  PaginatedNews,
  NewsStats,
} from './newsManagementService';

// Announcement Management
export { adminAnnouncementService } from './announcementService';

// Settings Management
export { settingsService } from './settingsService';

// Department Management
export { departmentService as adminDepartmentService } from './departmentService';

// FAQ Management
export { adminFaqService } from './faqService';
export type { FAQFilterParams } from './faqService';

// Gallery Management
export { adminGalleryService } from './galleryService';

// Testimonial Management
export { adminTestimonialService } from './testimonialService';

// Partner Management
export { adminPartnerService } from './partnerService';

// Newsletter Management
export { adminNewsletterService } from './newsletterService';
export type {
  NewsletterSubscriber,
  SubscriberFilters,
  PaginatedSubscribers,
  SubscriberStats,
  AddSubscriberDto,
} from './newsletterService';

// Campaign Management
export { adminCampaignService } from './campaignService';
export type {
  NewsletterCampaign,
  CampaignFilters,
  PaginatedCampaigns,
  CampaignStats,
  CreateCampaignDto,
  UpdateCampaignDto,
  SendCampaignDto,
  CampaignRecipient,
  CampaignRecipientsResponse,
  CampaignStatus,
} from './campaignService';

// Audit Log Management
export { auditService } from './auditService';
export type {
  AuditLog,
  AuditAction,
  AuditLogFilters,
  AuditStats,
  AuditUser,
  ActionCount,
  ResourceCount,
  PaginatedAuditLogs,
} from './auditService';
export {
  actionTypeConfig,
  resourceLabels,
  getResourceLabel,
  formatDetails,
} from './auditService';
