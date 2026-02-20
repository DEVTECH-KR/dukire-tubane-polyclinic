import { useState } from 'react';
import { Link } from 'react-router-dom';
import { validateEmail, validateRequired } from '../../utils/validation';
import { sanitizeEmail } from '../../utils/sanitize';
import { useSettings } from '../../context';
import authService from '../../services/authService';

/**
 * ForgotPasswordPage Component
 * Professional password recovery flow with real API integration
 */

interface FormErrors {
  email?: string;
}

const ForgotPasswordPage = () => {
  const { settings } = useSettings();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState('');

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Validate email
    const requiredCheck = validateRequired(email, 'L\'adresse email');
    if (!requiredCheck.isValid) {
      newErrors.email = requiredCheck.message;
    } else {
      const emailCheck = validateEmail(email);
      if (!emailCheck.isValid) {
        newErrors.email = emailCheck.message;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Sanitize input
      const cleanEmail = sanitizeEmail(email);

      // Call actual API
      await authService.forgotPassword(cleanEmail);
      
      // For security, always show success message even if email doesn't exist
      // This prevents email enumeration attacks (backend should behave the same way)
      setIsSubmitted(true);
    } catch (error) {
      console.error('Password reset error:', error);
      
      // Check error type to determine how to respond
      const apiErr = error as { status?: number; code?: string; message?: string };
      
      if (apiErr.code === 'AUTH_TOO_MANY_PASSWORD_RESET_REQUESTS') {
        // Rate limit error - display to user (this is a security feature, not enumeration risk)
        setApiError(apiErr.message || 'Trop de demandes. Veuillez réessayer dans quelques minutes.');
      } else if (apiErr.status && apiErr.status >= 500) {
        // Server error - show generic error message
        setApiError('Une erreur est survenue. Veuillez réessayer plus tard.');
      } else {
        // Other errors (including "user not found") - show success for security
        // This prevents email enumeration attacks
        setIsSubmitted(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Success state
  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 text-center">
            {/* Success Icon */}
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="bi bi-envelope-check text-4xl text-green-600 dark:text-green-400" aria-hidden="true"></i>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Email envoyé
            </h1>
            
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Si un compte existe avec l'adresse <strong className="text-gray-900 dark:text-white">{email}</strong>, 
              vous recevrez un email avec les instructions pour réinitialiser votre mot de passe.
            </p>

            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 mb-6">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                <i className="bi bi-info-circle mr-2" aria-hidden="true"></i>
                Vérifiez également votre dossier spam si vous ne recevez pas l'email dans les prochaines minutes.
              </p>
            </div>

            <div className="space-y-3">
              <Link
                to="/admin/login"
                className="block w-full py-3 px-4 bg-secondary text-white font-semibold rounded-xl hover:bg-secondary/90 transition-colors"
              >
                Retour à la connexion
              </Link>
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setEmail('');
                }}
                className="block w-full py-3 px-4 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                Essayer une autre adresse
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title - Dynamic from settings */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-6">
            {settings?.logo ? (
              <img 
                src={settings.logo} 
                alt={settings.clinicNameFr || 'Polyclinique'} 
                className="h-16 w-auto mx-auto object-contain"
              />
            ) : (
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                <i className="bi bi-hospital text-3xl text-white" aria-hidden="true"></i>
              </div>
            )}
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Mot de passe oublié
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Entrez votre adresse email pour recevoir un lien de réinitialisation
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8">
          {/* API Error */}
          {apiError && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl" role="alert">
              <p className="text-red-800 dark:text-red-200 text-sm flex items-center">
                <i className="bi bi-exclamation-triangle-fill mr-2" aria-hidden="true"></i>
                {apiError}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div className="mb-6">
              <label 
                htmlFor="email" 
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Adresse email
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true">
                  <i className="bi bi-envelope"></i>
                </span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  className={`w-full pl-11 pr-4 py-3 border rounded-xl bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 transition-colors ${
                    errors.email 
                      ? 'border-red-500 focus:ring-red-500/20' 
                      : 'border-gray-300 dark:border-gray-600 focus:ring-secondary/20 focus:border-secondary'
                  }`}
                  placeholder="votre@email.com"
                  autoComplete="email"
                  autoFocus
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  disabled={isLoading}
                />
              </div>
              {errors.email && (
                <p id="email-error" className="mt-2 text-sm text-red-500" role="alert">
                  <i className="bi bi-exclamation-circle mr-1" aria-hidden="true"></i>
                  {errors.email}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 bg-secondary text-white font-semibold rounded-xl hover:bg-secondary/90 focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" aria-hidden="true"></span>
                  Envoi en cours...
                </>
              ) : (
                <>
                  <i className="bi bi-send mr-2" aria-hidden="true"></i>
                  Envoyer le lien
                </>
              )}
            </button>
          </form>

          {/* Back to login */}
          <div className="mt-6 text-center">
            <Link 
              to="/admin/login" 
              className="text-sm text-secondary hover:text-secondary/80 transition-colors inline-flex items-center"
            >
              <i className="bi bi-arrow-left mr-2" aria-hidden="true"></i>
              Retour à la connexion
            </Link>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            <i className="bi bi-shield-lock mr-1" aria-hidden="true"></i>
            Le lien de réinitialisation expire après 5 minutes pour des raisons de sécurité.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
