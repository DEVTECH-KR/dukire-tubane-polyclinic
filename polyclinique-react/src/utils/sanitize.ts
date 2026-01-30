/**
 * Sanitization Utilities
 * Professional-grade sanitization functions for security
 * Uses DOMPurify for XSS protection
 */

import DOMPurify from 'dompurify';

/**
 * Sanitize HTML content to prevent XSS attacks
 * Safe for use with dangerouslySetInnerHTML
 */
export const sanitizeHtml = (dirty: string): string => {
  if (!dirty) return '';
  
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [
      'p', 'br', 'b', 'i', 'u', 's', 'strong', 'em', 'mark',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li',
      'blockquote', 'pre', 'code',
      'a', 'img',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'div', 'span',
    ],
    ALLOWED_ATTR: [
      'href', 'target', 'rel', 'src', 'alt', 'title', 'class',
      'style', 'width', 'height',
    ],
    ALLOW_DATA_ATTR: false,
    ADD_ATTR: ['target'], // Allow target attribute
    // Force all links to open in new tab safely
    FORCE_BODY: true,
  });
};

/**
 * Sanitize HTML content with more restrictive rules
 * For user-generated content where less formatting is needed
 */
export const sanitizeBasicHtml = (dirty: string): string => {
  if (!dirty) return '';
  
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['p', 'br', 'b', 'i', 'u', 'strong', 'em'],
    ALLOWED_ATTR: [],
    ALLOW_DATA_ATTR: false,
  });
};

/**
 * Strip all HTML and return plain text
 */
export const stripHtml = (html: string): string => {
  if (!html) return '';
  
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  });
  
  // Decode HTML entities
  const textarea = document.createElement('textarea');
  textarea.innerHTML = clean;
  return textarea.value;
};

/**
 * Sanitize URL to prevent javascript: and data: URLs
 */
export const sanitizeUrl = (url: string): string => {
  if (!url) return '';
  
  const trimmed = url.trim().toLowerCase();
  
  // Block dangerous URL schemes
  if (
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('vbscript:') ||
    trimmed.startsWith('file:')
  ) {
    return '';
  }
  
  // Ensure proper URL format
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('/') && !trimmed.startsWith('#') && !trimmed.startsWith('mailto:') && !trimmed.startsWith('tel:')) {
    return `https://${url}`;
  }
  
  return url;
};

/**
 * Escape HTML special characters for displaying in text
 */
export const escapeHtml = (text: string): string => {
  if (!text) return '';
  
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  
  return text.replace(/[&<>"']/g, char => map[char]);
};

/**
 * Sanitize input for safe display (escape HTML but preserve line breaks)
 */
export const sanitizeForDisplay = (text: string): string => {
  if (!text) return '';
  
  return escapeHtml(text)
    .replace(/\n/g, '<br>')
    .replace(/\r/g, '');
};

/**
 * Clean and normalize phone number
 */
export const sanitizePhone = (phone: string): string => {
  if (!phone) return '';
  
  // Remove all non-digit characters except + at the beginning
  const hasPlus = phone.startsWith('+');
  const digits = phone.replace(/\D/g, '');
  
  return hasPlus ? `+${digits}` : digits;
};

/**
 * Clean and normalize email
 */
export const sanitizeEmail = (email: string): string => {
  if (!email) return '';
  
  return email.trim().toLowerCase();
};

/**
 * Clean string input (trim whitespace, normalize spaces)
 */
export const sanitizeString = (text: string): string => {
  if (!text) return '';
  
  return text
    .trim()
    .replace(/\s+/g, ' '); // Normalize multiple spaces to single
};

/**
 * Truncate text safely (HTML-safe)
 */
export const truncateText = (text: string, maxLength: number, suffix: string = '...'): string => {
  if (!text || text.length <= maxLength) return text;
  
  const plainText = stripHtml(text);
  if (plainText.length <= maxLength) return plainText;
  
  return plainText.slice(0, maxLength - suffix.length).trim() + suffix;
};

/**
 * Add hook for DOMPurify to make all links open in new tab safely
 */
if (typeof window !== 'undefined') {
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    // Set all links to open in new tab with security attributes
    if (node.tagName === 'A') {
      node.setAttribute('target', '_blank');
      node.setAttribute('rel', 'noopener noreferrer');
    }
    // Set all images to have alt text
    if (node.tagName === 'IMG' && !node.getAttribute('alt')) {
      node.setAttribute('alt', 'Image');
    }
  });
}

export default {
  sanitizeHtml,
  sanitizeBasicHtml,
  stripHtml,
  sanitizeUrl,
  escapeHtml,
  sanitizeForDisplay,
  sanitizePhone,
  sanitizeEmail,
  sanitizeString,
  truncateText,
};
