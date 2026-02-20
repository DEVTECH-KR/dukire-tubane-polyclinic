/**
 * Text Utility Functions
 * Helper functions for text manipulation and formatting
 */

/**
 * Strip HTML tags from a string
 * @param html - HTML string to strip
 * @returns Plain text without HTML tags
 */
export const stripHtml = (html: string): string => {
  if (!html) return '';
  
  // Create a temporary element to parse HTML
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
};

/**
 * Truncate text to a specified length with ellipsis
 * @param text - Text to truncate
 * @param maxLength - Maximum length (default: 150)
 * @param suffix - Suffix to add when truncated (default: '...')
 * @returns Truncated text
 */
export const truncateText = (text: string, maxLength: number = 150, suffix: string = '...'): string => {
  if (!text) return '';
  
  // Strip HTML first if present
  const plainText = stripHtml(text);
  
  if (plainText.length <= maxLength) {
    return plainText;
  }
  
  // Find the last space before maxLength to avoid cutting words
  const truncated = plainText.substring(0, maxLength);
  const lastSpaceIndex = truncated.lastIndexOf(' ');
  
  if (lastSpaceIndex > maxLength * 0.8) {
    return truncated.substring(0, lastSpaceIndex) + suffix;
  }
  
  return truncated + suffix;
};

/**
 * Truncate HTML content while preserving some formatting
 * @param html - HTML content to truncate
 * @param maxLength - Maximum plain text length
 * @returns Truncated plain text
 */
export const truncateHtml = (html: string, maxLength: number = 150): string => {
  return truncateText(html, maxLength);
};

/**
 * Calculate estimated reading time in minutes
 * @param text - Text content (can be HTML)
 * @param wordsPerMinute - Average reading speed (default: 200)
 * @returns Estimated reading time in minutes
 */
export const calculateReadTime = (text: string, wordsPerMinute: number = 200): number => {
  if (!text) return 1;
  
  const plainText = stripHtml(text);
  const wordCount = plainText.split(/\s+/).filter(word => word.length > 0).length;
  const readTime = Math.ceil(wordCount / wordsPerMinute);
  
  return Math.max(1, readTime);
};

/**
 * Generate a URL-friendly slug from text
 * @param text - Text to convert to slug
 * @returns URL-friendly slug
 */
export const generateSlug = (text: string): string => {
  if (!text) return '';
  
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
};
