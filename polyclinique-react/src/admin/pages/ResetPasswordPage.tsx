import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { validatePassword, validatePasswordsMatch, getPasswordStrength } from '../../utils/validation';
import { useSettings } from '../../context';
import authService from '../../services/authService';

/**
 * ResetPasswordPage Component
 * Professional password reset flow with real API integration
 */

interface FormErrors {
  password?: string;
  confirmPassword?: string;
}

const ResetPasswordPage = () => {
  const { settings } = useSettings();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isTokenValid, setIsTokenValid] = useState<boolean | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState('');

  const passwordStrength = getPasswordStrength(password);

  // Verify token on mount
  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setIsTokenValid(false);
        return;
      }

      try {
        // Call actual API to validate token
        const result = await authService.validateResetToken(token);
        setIsTokenValid(result.valid);
      } catch {
        setIsTokenValid(false);
      }
    };

    verifyToken();
  }, [token]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Validate password
    const passwordCheck = validatePassword(password, 8);
    if (!passwordCheck.isValid) {
      newErrors.password = passwordCheck.message;
    } else if (passwordStrength.score < 3) {
      newErrors.password = 'Le mot de passe est trop faible. ' + passwordStrength.feedback[0];
    }

    // Validate password confirmation
    const matchCheck = validatePasswordsMatch(password, confirmPassword);
    if (!matchCheck.isValid) {
      newErrors.confirmPassword = matchCheck.message;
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
      // Call actual API to reset password
      await authService.resetPassword({
        token: token!,
        password,
        confirmPassword,
      });
      
      setIsSuccess(true);
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/admin/login', { 
          state: { message: 'Votre mot de passe a été réinitialisé avec succès.' } 
        });
      }, 3000);
    } catch (error) {
      const apiErr = error as { message?: string };
      setApiError(apiErr.message || 'Une erreur est survenue. Le lien a peut-être expiré. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  // Loading state while verifying token
  if (isTokenValid === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-secondary/30 border-t-secondary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Vérification du lien...</p>
        </div>
      </div>
    );
  }

  // Invalid token state
  if (!isTokenValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 text-center">
            {/* Error Icon */}
            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="bi bi-x-circle text-4xl text-red-600 dark:text-red-400" aria-hidden="true"></i>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Lien invalide ou expiré
            </h1>
            
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Ce lien de réinitialisation n'est plus valide. Les liens expirent après 5 minutes pour des raisons de sécurité.
            </p>

            <div className="space-y-3">
              <Link
                to="/admin/forgot-password"
                className="block w-full py-3 px-4 bg-secondary text-white font-semibold rounded-xl hover:bg-secondary/90 transition-colors"
              >
                Demander un nouveau lien
              </Link>
              <Link
                to="/admin/login"
                className="block w-full py-3 px-4 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                Retour à la connexion
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Success state
  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 text-center">
            {/* Success Icon */}
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="bi bi-check-circle text-4xl text-green-600 dark:text-green-400" aria-hidden="true"></i>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Mot de passe modifié
            </h1>
            
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Votre mot de passe a été réinitialisé avec succès. Vous allez être redirigé vers la page de connexion...
            </p>

            <div className="w-8 h-8 border-4 border-secondary/30 border-t-secondary rounded-full animate-spin mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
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
            Nouveau mot de passe
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Créez un nouveau mot de passe sécurisé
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
            {/* New Password */}
            <div className="mb-4">
              <label 
                htmlFor="password" 
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Nouveau mot de passe
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true">
                  <i className="bi bi-lock"></i>
                </span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: undefined });
                  }}
                  className={`w-full pl-11 pr-12 py-3 border rounded-xl bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 transition-colors ${
                    errors.password 
                      ? 'border-red-500 focus:ring-red-500/20' 
                      : 'border-gray-300 dark:border-gray-600 focus:ring-secondary/20 focus:border-secondary'
                  }`}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  autoFocus
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'password-error' : 'password-strength'}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
              </div>
              
              {/* Password Strength Indicator */}
              {password && (
                <div id="password-strength" className="mt-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all ${passwordStrength.color}`}
                        style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                      />
                    </div>
                    <span className={`text-xs font-medium ${
                      passwordStrength.score <= 2 ? 'text-red-500' : 
                      passwordStrength.score === 3 ? 'text-yellow-500' : 'text-green-500'
                    }`}>
                      {passwordStrength.label}
                    </span>
                  </div>
                  {passwordStrength.feedback.length > 0 && (
                    <ul className="text-xs text-gray-500 space-y-0.5">
                      {passwordStrength.feedback.slice(0, 2).map((tip, i) => (
                        <li key={i} className="flex items-center">
                          <i className="bi bi-dot mr-1" aria-hidden="true"></i>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              
              {errors.password && (
                <p id="password-error" className="mt-2 text-sm text-red-500" role="alert">
                  <i className="bi bi-exclamation-circle mr-1" aria-hidden="true"></i>
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="mb-6">
              <label 
                htmlFor="confirmPassword" 
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true">
                  <i className="bi bi-lock-fill"></i>
                </span>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: undefined });
                  }}
                  className={`w-full pl-11 pr-12 py-3 border rounded-xl bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 transition-colors ${
                    errors.confirmPassword 
                      ? 'border-red-500 focus:ring-red-500/20' 
                      : confirmPassword && password === confirmPassword
                        ? 'border-green-500 focus:ring-green-500/20'
                        : 'border-gray-300 dark:border-gray-600 focus:ring-secondary/20 focus:border-secondary'
                  }`}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={errors.confirmPassword ? 'confirm-error' : undefined}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={showConfirmPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
              </div>
              {confirmPassword && password === confirmPassword && (
                <p className="mt-2 text-sm text-green-500">
                  <i className="bi bi-check-circle mr-1" aria-hidden="true"></i>
                  Les mots de passe correspondent
                </p>
              )}
              {errors.confirmPassword && (
                <p id="confirm-error" className="mt-2 text-sm text-red-500" role="alert">
                  <i className="bi bi-exclamation-circle mr-1" aria-hidden="true"></i>
                  {errors.confirmPassword}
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
                  Réinitialisation...
                </>
              ) : (
                <>
                  <i className="bi bi-check-lg mr-2" aria-hidden="true"></i>
                  Réinitialiser le mot de passe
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
            <i className="bi bi-shield-check mr-1" aria-hidden="true"></i>
            Utilisez un mot de passe unique que vous n'utilisez pas ailleurs.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
