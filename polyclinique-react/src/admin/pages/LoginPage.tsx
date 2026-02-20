import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAdmin } from '../context';
import { useSettings } from '../../context';
import { validateEmail, validateRequired, validateMinLength } from '../../utils/validation';
import { sanitizeEmail } from '../../utils/sanitize';
import { useApiError } from '../../hooks/useApiError';

/**
 * LoginPage Component
 * Professional, secure login page with proper validation
 * Integrated with backend API and toast notifications
 */

interface FormErrors {
  email?: string;
  password?: string;
}

const LoginPage = () => {
  const { login, isLoading } = useAdmin();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const { showError, showSuccess, showWarning } = useApiError({ redirectOnAuthError: false });
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTimer, setLockTimer] = useState(0);

  // Check for success message from password reset
  useEffect(() => {
    if (location.state?.message) {
      showSuccess(location.state.message);
      // Clear the state
      window.history.replaceState({}, document.title);
    }
  }, [location.state, showSuccess]);

  // Lockout timer
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isLocked && lockTimer > 0) {
      interval = setInterval(() => {
        setLockTimer(prev => {
          if (prev <= 1) {
            setIsLocked(false);
            setLoginAttempts(0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isLocked, lockTimer]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Validate email
    const emailRequired = validateRequired(email, 'L\'adresse email');
    if (!emailRequired.isValid) {
      newErrors.email = emailRequired.message;
    } else {
      const emailValid = validateEmail(email);
      if (!emailValid.isValid) {
        newErrors.email = emailValid.message;
      }
    }

    // Validate password
    const passwordRequired = validateRequired(password, 'Le mot de passe');
    if (!passwordRequired.isValid) {
      newErrors.password = passwordRequired.message;
    } else {
      const passwordLength = validateMinLength(password, 6, 'Le mot de passe');
      if (!passwordLength.isValid) {
        newErrors.password = passwordLength.message;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isLocked) {
      showWarning(`Trop de tentatives. Réessayez dans ${lockTimer} secondes.`);
      return;
    }

    if (!validateForm()) {
      return;
    }

    // Sanitize email
    const cleanEmail = sanitizeEmail(email);

    try {
      // Pass rememberMe to login function
      const result = await login(cleanEmail, password, rememberMe);
      
      if (result.success) {
        // Check if 2FA is required
        if (result.requires2FA && result.pendingToken) {
          navigate('/admin/2fa-verify', { 
            state: { 
              pendingToken: result.pendingToken, 
              email: cleanEmail,
              rememberMe, // Pass rememberMe for 2FA completion
            } 
          });
          return;
        }
        
        // Login successful, show success toast and redirect to admin
        showSuccess('Connexion réussie. Bienvenue!');
        navigate('/admin');
      } else {
        // Show error from API - prioritize backend error messages
        const errorMsg = result.error || 'Identifiants incorrects.';
        
        // Check if the error indicates account is locked by the backend
        const isBackendLocked = errorMsg.toLowerCase().includes('verrouillé') || 
                                errorMsg.toLowerCase().includes('locked');
        
        if (isBackendLocked) {
          // Backend says account is locked - show the backend message
          setIsLocked(true);
          setLockTimer(60); // Show as locked for a while
          setLoginAttempts(5); // Max attempts reached
          showError(errorMsg, 'Compte verrouillé');
        } else {
          // Use remaining attempts from backend if available
          const remaining = result.remainingAttempts;
          
          if (remaining !== undefined) {
            // Backend provided remaining attempts
            const usedAttempts = 5 - remaining;
            setLoginAttempts(usedAttempts);
            
            if (remaining === 0) {
              // Next attempt will lock the account
              setIsLocked(true);
              setLockTimer(60);
              showError('Trop de tentatives de connexion. Veuillez patienter.', 'Compte temporairement verrouillé');
            } else {
              // Show error with remaining attempts from backend
              const attemptsInfo = ` (${remaining} tentative${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''})`;
              showError(errorMsg + attemptsInfo, 'Erreur de connexion');
            }
          } else {
            // Fallback to frontend tracking if backend doesn't provide attempts
            const newAttempts = loginAttempts + 1;
            setLoginAttempts(newAttempts);
            
            if (newAttempts >= 5) {
              setIsLocked(true);
              setLockTimer(30);
              showError('Trop de tentatives de connexion. Veuillez patienter.', 'Compte temporairement verrouillé');
            } else {
              const attemptsInfo = ` (${5 - newAttempts} tentative${5 - newAttempts > 1 ? 's' : ''} restante${5 - newAttempts > 1 ? 's' : ''})`;
              showError(errorMsg + attemptsInfo, 'Erreur de connexion');
            }
          }
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      showError('Une erreur est survenue. Veuillez réessayer.', 'Erreur');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white dark:bg-gray-900">
        <div className="w-full max-w-md">
          {/* Logo - Dynamic from settings */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-block">
              {settings?.logo ? (
                <img 
                  src={settings.logo} 
                  alt={settings.clinicNameFr || 'DukireTubane'} 
                  className="h-16 w-auto mx-auto mb-4 object-contain"
                  onError={(e) => {
                    // Fallback to icon if image fails to load
                    (e.target as HTMLImageElement).style.display = 'none';
                    const fallback = document.getElementById('logo-fallback');
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
              ) : null}
              <div 
                id="logo-fallback"
                className={`w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl items-center justify-center mx-auto mb-4 shadow-lg ${settings?.logo ? 'hidden' : 'flex'}`}
              >
                <i className="bi bi-hospital text-3xl text-white" aria-hidden="true"></i>
              </div>
              <h1 className="text-2xl font-bold text-primary dark:text-white">
                {settings?.clinicNameFr ? (
                  <>
                    {settings.clinicNameFr.split(' ')[0]}
                    <span className="text-secondary">
                      {settings.clinicNameFr.split(' ').slice(1).join(' ')}
                    </span>
                  </>
                ) : (
                  <>Dukire<span className="text-secondary">Tubane</span></>
                )}
              </h1>
            </Link>
            <p className="text-gray-500 mt-2">Administration de la Polyclinique</p>
          </div>

          {/* Welcome */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Bienvenue!</h2>
            <p className="text-gray-500 mt-1">Connectez-vous pour accéder à l'espace d'administration.</p>
          </div>

          {/* Lockout Warning */}
          {isLocked && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-center" role="alert">
              <i className="bi bi-lock-fill text-2xl text-red-500 mb-2" aria-hidden="true"></i>
              <p className="text-red-800 dark:text-red-200 font-medium">
                Compte temporairement verrouillé
              </p>
              <p className="text-red-600 dark:text-red-300 text-sm">
                Réessayez dans {lockTimer} secondes
              </p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Email */}
            <div>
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
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  placeholder="votre@email.com"
                  autoComplete="email"
                  disabled={isLoading || isLocked}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  className={`w-full pl-11 pr-4 py-3 border rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 transition-colors ${
                    errors.email 
                      ? 'border-red-500 focus:ring-red-500/20' 
                      : 'border-gray-300 dark:border-gray-600 focus:ring-secondary/20 focus:border-secondary'
                  } ${isLocked ? 'opacity-50' : ''}`}
                />
              </div>
              {errors.email && (
                <p id="email-error" className="mt-2 text-sm text-red-500" role="alert">
                  <i className="bi bi-exclamation-circle mr-1" aria-hidden="true"></i>
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label 
                htmlFor="password" 
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Mot de passe
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true">
                  <i className="bi bi-lock"></i>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: undefined });
                  }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={isLoading || isLocked}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  className={`w-full pl-11 pr-12 py-3 border rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 transition-colors ${
                    errors.password 
                      ? 'border-red-500 focus:ring-red-500/20' 
                      : 'border-gray-300 dark:border-gray-600 focus:ring-secondary/20 focus:border-secondary'
                  } ${isLocked ? 'opacity-50' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  disabled={isLocked}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true"></i>
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="mt-2 text-sm text-red-500" role="alert">
                  <i className="bi bi-exclamation-circle mr-1" aria-hidden="true"></i>
                  {errors.password}
                </p>
              )}
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isLocked}
                  className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">Se souvenir de moi</span>
              </label>
              <Link 
                to="/admin/forgot-password" 
                className="text-sm text-secondary hover:text-secondary/80 transition-colors"
              >
                Mot de passe oublié?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading || isLocked}
              className="w-full py-3.5 bg-secondary text-white font-semibold rounded-xl hover:bg-secondary/90 focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true"></span>
                  Connexion en cours...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i>
                  Se connecter
                </>
              )}
            </button>
          </form>

          {/* Security Notice */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <p className="text-xs text-blue-700 dark:text-blue-300 flex items-start">
              <i className="bi bi-shield-check mr-2 mt-0.5" aria-hidden="true"></i>
              <span>
                Connexion sécurisée. Vos données sont protégées par chiffrement SSL.
              </span>
            </p>
          </div>

          {/* Back to site */}
          <div className="mt-6 text-center">
            <Link to="/" className="text-sm text-gray-500 hover:text-secondary transition-colors inline-flex items-center">
              <i className="bi bi-arrow-left mr-2" aria-hidden="true"></i>
              Retour au site
            </Link>
          </div>
        </div>
      </div>

      {/* Right Side - Image/Branding */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-primary to-primary/80 items-center justify-center p-12">
        <div className="max-w-md text-center text-white">
          {settings?.logo ? (
            <div className="w-24 h-24 bg-white rounded-full mx-auto mb-8 flex items-center justify-center p-3 shadow-lg">
              <img 
                src={settings.logo} 
                alt={settings.clinicNameFr || 'Polyclinique'} 
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="w-24 h-24 bg-white/20 rounded-full mx-auto mb-8 flex items-center justify-center">
              <i className="bi bi-shield-check text-5xl" aria-hidden="true"></i>
            </div>
          )}
          <h2 className="text-3xl font-bold mb-4">Espace Administration</h2>
          <p className="text-white/80 text-lg mb-8">
            Gérez efficacement {settings?.clinicNameFr ? `la ${settings.clinicNameFr}` : 'votre polyclinique'} avec notre interface d'administration moderne et intuitive.
          </p>
          <div className="grid grid-cols-2 gap-4 text-left">
            <div className="bg-white/10 rounded-xl p-4">
              <i className="bi bi-calendar-check text-2xl mb-2" aria-hidden="true"></i>
              <p className="font-semibold">Rendez-vous</p>
              <p className="text-sm text-white/70">Gestion complète</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <i className="bi bi-people text-2xl mb-2" aria-hidden="true"></i>
              <p className="font-semibold">Équipe</p>
              <p className="text-sm text-white/70">Médecins & staff</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <i className="bi bi-newspaper text-2xl mb-2" aria-hidden="true"></i>
              <p className="font-semibold">Contenu</p>
              <p className="text-sm text-white/70">Publications</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <i className="bi bi-graph-up text-2xl mb-2" aria-hidden="true"></i>
              <p className="font-semibold">Statistiques</p>
              <p className="text-sm text-white/70">Analyses</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
