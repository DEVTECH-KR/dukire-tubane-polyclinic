/**
 * Validation Utilities
 * Professional-grade validation functions for forms
 * Backend-ready: same rules can be implemented server-side
 */

// Email validation regex (RFC 5322 simplified)
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

// Phone validation regex (international format)
const PHONE_REGEX = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/;

// URL validation regex
const URL_REGEX = /^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/;

// Password strength regex
const PASSWORD_UPPERCASE = /[A-Z]/;
const PASSWORD_LOWERCASE = /[a-z]/;
const PASSWORD_NUMBER = /[0-9]/;
const PASSWORD_SPECIAL = /[!@#$%^&*(),.?":{}|<>]/;

export interface ValidationResult {
  isValid: boolean;
  message?: string;
}

export interface PasswordStrength {
  score: number; // 0-5
  label: 'Très faible' | 'Faible' | 'Moyen' | 'Fort' | 'Très fort';
  color: string;
  feedback: string[];
}

/**
 * Validate required field
 */
export const validateRequired = (value: string | undefined | null, fieldName: string = 'Ce champ'): ValidationResult => {
  if (!value || value.trim().length === 0) {
    return { isValid: false, message: `${fieldName} est requis` };
  }
  return { isValid: true };
};

/**
 * Validate minimum length
 */
export const validateMinLength = (value: string, minLength: number, fieldName: string = 'Ce champ'): ValidationResult => {
  if (value.length < minLength) {
    return { isValid: false, message: `${fieldName} doit contenir au moins ${minLength} caractères` };
  }
  return { isValid: true };
};

/**
 * Validate maximum length
 */
export const validateMaxLength = (value: string, maxLength: number, fieldName: string = 'Ce champ'): ValidationResult => {
  if (value.length > maxLength) {
    return { isValid: false, message: `${fieldName} ne doit pas dépasser ${maxLength} caractères` };
  }
  return { isValid: true };
};

/**
 * Validate email format
 */
export const validateEmail = (email: string): ValidationResult => {
  if (!email || !EMAIL_REGEX.test(email)) {
    return { isValid: false, message: 'Veuillez entrer une adresse email valide' };
  }
  return { isValid: true };
};

/**
 * Validate phone number
 */
export const validatePhone = (phone: string): ValidationResult => {
  if (!phone || !PHONE_REGEX.test(phone.replace(/\s/g, ''))) {
    return { isValid: false, message: 'Veuillez entrer un numéro de téléphone valide' };
  }
  return { isValid: true };
};

/**
 * Validate URL format
 */
export const validateUrl = (url: string, required: boolean = false): ValidationResult => {
  if (!url && !required) {
    return { isValid: true };
  }
  if (!url || !URL_REGEX.test(url)) {
    return { isValid: false, message: 'Veuillez entrer une URL valide' };
  }
  // Additional security check: block javascript: and data: URLs
  const lowerUrl = url.toLowerCase();
  if (lowerUrl.startsWith('javascript:') || lowerUrl.startsWith('data:')) {
    return { isValid: false, message: 'URL non autorisée pour des raisons de sécurité' };
  }
  return { isValid: true };
};

/**
 * Validate password with strength check
 */
export const validatePassword = (password: string, minLength: number = 8): ValidationResult => {
  if (!password) {
    return { isValid: false, message: 'Le mot de passe est requis' };
  }
  if (password.length < minLength) {
    return { isValid: false, message: `Le mot de passe doit contenir au moins ${minLength} caractères` };
  }
  return { isValid: true };
};

/**
 * Get password strength score and feedback
 */
export const getPasswordStrength = (password: string): PasswordStrength => {
  const feedback: string[] = [];
  let score = 0;

  if (!password) {
    return {
      score: 0,
      label: 'Très faible',
      color: 'bg-red-500',
      feedback: ['Veuillez entrer un mot de passe'],
    };
  }

  // Length check
  if (password.length >= 8) score++;
  else feedback.push('Au moins 8 caractères');

  if (password.length >= 12) score++;
  else if (password.length >= 8) feedback.push('12 caractères ou plus recommandés');

  // Complexity checks
  if (PASSWORD_UPPERCASE.test(password)) score++;
  else feedback.push('Au moins une lettre majuscule');

  if (PASSWORD_LOWERCASE.test(password)) score++;
  else feedback.push('Au moins une lettre minuscule');

  if (PASSWORD_NUMBER.test(password)) score++;
  else feedback.push('Au moins un chiffre');

  if (PASSWORD_SPECIAL.test(password)) score++;
  else feedback.push('Au moins un caractère spécial (!@#$%^&*)');

  // Determine label and color
  let label: PasswordStrength['label'];
  let color: string;

  if (score <= 1) {
    label = 'Très faible';
    color = 'bg-red-500';
  } else if (score === 2) {
    label = 'Faible';
    color = 'bg-orange-500';
  } else if (score === 3) {
    label = 'Moyen';
    color = 'bg-yellow-500';
  } else if (score === 4) {
    label = 'Fort';
    color = 'bg-lime-500';
  } else {
    label = 'Très fort';
    color = 'bg-green-500';
  }

  return { score, label, color, feedback };
};

/**
 * Validate passwords match
 */
export const validatePasswordsMatch = (password: string, confirmPassword: string): ValidationResult => {
  if (password !== confirmPassword) {
    return { isValid: false, message: 'Les mots de passe ne correspondent pas' };
  }
  return { isValid: true };
};

/**
 * Validate date is in the future
 */
export const validateFutureDate = (date: string): ValidationResult => {
  const inputDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (inputDate < today) {
    return { isValid: false, message: 'Veuillez sélectionner une date future' };
  }
  return { isValid: true };
};

/**
 * Validate date is not in the future
 */
export const validatePastDate = (date: string): ValidationResult => {
  const inputDate = new Date(date);
  const today = new Date();

  if (inputDate > today) {
    return { isValid: false, message: 'La date ne peut pas être dans le futur' };
  }
  return { isValid: true };
};

/**
 * Validate age is at least minimum
 */
export const validateMinAge = (birthDate: string, minAge: number): ValidationResult => {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  if (age < minAge) {
    return { isValid: false, message: `Vous devez avoir au moins ${minAge} ans` };
  }
  return { isValid: true };
};

/**
 * Validate file size (in bytes)
 */
export const validateFileSize = (file: File, maxSizeBytes: number): ValidationResult => {
  if (file.size > maxSizeBytes) {
    const maxSizeMB = (maxSizeBytes / (1024 * 1024)).toFixed(1);
    return { isValid: false, message: `Le fichier ne doit pas dépasser ${maxSizeMB} MB` };
  }
  return { isValid: true };
};

/**
 * Validate file type
 */
export const validateFileType = (file: File, allowedTypes: string[]): ValidationResult => {
  const fileType = file.type.toLowerCase();
  const isAllowed = allowedTypes.some(type => {
    if (type.endsWith('/*')) {
      return fileType.startsWith(type.slice(0, -1));
    }
    return fileType === type;
  });

  if (!isAllowed) {
    return { isValid: false, message: `Type de fichier non autorisé. Types acceptés: ${allowedTypes.join(', ')}` };
  }
  return { isValid: true };
};

/**
 * Validate a 6-digit OTP code
 */
export const validateOTP = (code: string): ValidationResult => {
  const cleanCode = code.replace(/\s/g, '');
  if (!/^\d{6}$/.test(cleanCode)) {
    return { isValid: false, message: 'Le code doit contenir 6 chiffres' };
  }
  return { isValid: true };
};

/**
 * Run multiple validations and return all errors
 */
export const runValidations = (validations: ValidationResult[]): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  for (const result of validations) {
    if (!result.isValid && result.message) {
      errors.push(result.message);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Create a form validator with field-specific rules
 */
export interface FieldValidation {
  field: string;
  value: unknown;
  rules: ((value: unknown) => ValidationResult)[];
}

export const validateForm = (fields: FieldValidation[]): Record<string, string> => {
  const errors: Record<string, string> = {};

  for (const { field, value, rules } of fields) {
    for (const rule of rules) {
      const result = rule(value);
      if (!result.isValid && result.message) {
        errors[field] = result.message;
        break; // Stop at first error for this field
      }
    }
  }

  return errors;
};
