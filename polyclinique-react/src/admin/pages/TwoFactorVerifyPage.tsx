import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { validateOTP } from '../../utils/validation';
import { useAdmin } from '../context';
import { useSettings } from '../../context';
import { useApiError } from '../../hooks/useApiError';

/**
 * TwoFactorVerifyPage Component
 * Professional 2FA verification during login with real API integration
 */

const TwoFactorVerifyPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { verify2FA } = useAdmin();
  const { settings } = useSettings();
  const { showError, showSuccess } = useApiError({ redirectOnAuthError: false });
  
  // Get the pending auth state from login - supports both 'pendingToken' and 'pendingAuth' for backwards compatibility
  const pendingToken = location.state?.pendingToken || location.state?.pendingAuth;
  const userEmail = location.state?.email || '';
  const rememberMe = location.state?.rememberMe || false;

  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [backupCode, setBackupCode] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTimer, setLockTimer] = useState(0);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Redirect if no pending token
  useEffect(() => {
    if (!pendingToken) {
      navigate('/admin/login');
    }
  }, [pendingToken, navigate]);

  // Lockout timer
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isLocked && lockTimer > 0) {
      interval = setInterval(() => {
        setLockTimer(prev => {
          if (prev <= 1) {
            setIsLocked(false);
            setAttemptsLeft(5);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isLocked, lockTimer]);

  const handleCodeChange = (index: number, value: string) => {
    if (isLocked) return;
    
    // Only allow digits
    const digit = value.replace(/\D/g, '').slice(-1);
    
    const newCode = [...code];
    newCode[index] = digit;
    setCode(newCode);
    setError('');

    // Auto-focus next input
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits entered
    if (digit && index === 5 && newCode.every(d => d)) {
      handleVerify(newCode.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    
    if (pastedData.length === 6) {
      const newCode = pastedData.split('');
      setCode(newCode);
      inputRefs.current[5]?.focus();
      handleVerify(pastedData);
    }
  };

  const handleVerify = async (verificationCode?: string) => {
    const codeToVerify = verificationCode || code.join('');
    
    if (isLocked) {
      setError(`Compte temporairement verrouillé. Réessayez dans ${lockTimer} secondes.`);
      return;
    }

    const validation = validateOTP(codeToVerify);
    if (!validation.isValid) {
      setError(validation.message || 'Code invalide');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Call actual API to verify 2FA code
      const result = await verify2FA(codeToVerify, pendingToken, rememberMe);
      
      if (result.success) {
        showSuccess('Vérification réussie. Bienvenue!');
        navigate('/admin', { replace: true });
      } else {
        throw new Error(result.error || 'Code incorrect');
      }
    } catch (err) {
      const newAttemptsLeft = attemptsLeft - 1;
      setAttemptsLeft(newAttemptsLeft);
      
      if (newAttemptsLeft <= 0) {
        setIsLocked(true);
        setLockTimer(30); // 30 second lockout
        setError('Trop de tentatives. Compte temporairement verrouillé.');
      } else {
        const errorMsg = err instanceof Error ? err.message : 'Code incorrect';
        setError(`${errorMsg}. ${newAttemptsLeft} tentative${newAttemptsLeft > 1 ? 's' : ''} restante${newAttemptsLeft > 1 ? 's' : ''}.`);
      }
      
      // Clear code on error
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackupCodeVerify = async () => {
    if (isLocked) {
      setError(`Compte temporairement verrouillé. Réessayez dans ${lockTimer} secondes.`);
      return;
    }

    if (!backupCode.trim()) {
      setError('Veuillez entrer un code de récupération');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Import authService inline to avoid circular dependencies
      const { default: authService } = await import('../../services/authService');
      
      // Call actual API to verify backup code
      await authService.verifyWithBackupCode(backupCode.trim(), pendingToken);
      
      showSuccess('Vérification réussie. Bienvenue!');
      navigate('/admin', { replace: true });
    } catch (err) {
      const newAttemptsLeft = attemptsLeft - 1;
      setAttemptsLeft(newAttemptsLeft);
      
      if (newAttemptsLeft <= 0) {
        setIsLocked(true);
        setLockTimer(30);
        setError('Trop de tentatives. Compte temporairement verrouillé.');
      } else {
        const errorMsg = err instanceof Error ? err.message : 'Code de récupération invalide';
        setError(`${errorMsg}. ${newAttemptsLeft} tentative${newAttemptsLeft > 1 ? 's' : ''} restante${newAttemptsLeft > 1 ? 's' : ''}.`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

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
                <i className="bi bi-shield-lock text-3xl text-white" aria-hidden="true"></i>
              </div>
            )}
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Vérification en deux étapes
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {useBackupCode 
              ? 'Entrez un code de récupération'
              : 'Entrez le code de votre application d\'authentification'
            }
          </p>
          {userEmail && (
            <p className="text-sm text-gray-500 mt-2">
              <i className="bi bi-person mr-1" aria-hidden="true"></i>
              {userEmail}
            </p>
          )}
        </div>

        {/* Form Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8">
          {/* Lockout Warning */}
          {isLocked && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-center">
              <i className="bi bi-lock-fill text-2xl text-red-500 mb-2" aria-hidden="true"></i>
              <p className="text-red-800 dark:text-red-200 font-medium">
                Compte temporairement verrouillé
              </p>
              <p className="text-red-600 dark:text-red-300 text-sm">
                Réessayez dans {formatTimer(lockTimer)}
              </p>
            </div>
          )}

          {/* Error Message */}
          {error && !isLocked && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl" role="alert">
              <p className="text-red-800 dark:text-red-200 text-sm flex items-center">
                <i className="bi bi-exclamation-triangle-fill mr-2" aria-hidden="true"></i>
                {error}
              </p>
            </div>
          )}

          {!useBackupCode ? (
            /* OTP Code Input */
            <div>
              <label className="sr-only">Code de vérification</label>
              <div 
                className="flex justify-center gap-2 mb-6"
                onPaste={handlePaste}
              >
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={el => inputRefs.current[index] = el}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleCodeChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    disabled={isLoading || isLocked}
                    className={`w-12 h-14 text-center text-2xl font-mono border rounded-xl bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 transition-all ${
                      isLocked
                        ? 'border-gray-200 dark:border-gray-700 opacity-50'
                        : 'border-gray-300 dark:border-gray-600 focus:ring-secondary/20 focus:border-secondary'
                    }`}
                    aria-label={`Digit ${index + 1}`}
                    autoFocus={index === 0}
                  />
                ))}
              </div>

              <button
                onClick={() => handleVerify()}
                disabled={isLoading || code.some(d => !d) || isLocked}
                className="w-full py-3.5 px-4 bg-secondary text-white font-semibold rounded-xl hover:bg-secondary/90 focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" aria-hidden="true"></span>
                    Vérification...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-lg mr-2" aria-hidden="true"></i>
                    Vérifier
                  </>
                )}
              </button>
            </div>
          ) : (
            /* Backup Code Input */
            <div>
              <div className="mb-6">
                <label htmlFor="backup-code" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Code de récupération
                </label>
                <input
                  id="backup-code"
                  type="text"
                  value={backupCode}
                  onChange={(e) => {
                    setBackupCode(e.target.value.toUpperCase());
                    setError('');
                  }}
                  disabled={isLoading || isLocked}
                  className="w-full px-4 py-3 text-center font-mono text-lg tracking-wide border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
                  placeholder="XXXX-XXXX-XXXX"
                  autoFocus
                />
              </div>

              <button
                onClick={handleBackupCodeVerify}
                disabled={isLoading || !backupCode.trim() || isLocked}
                className="w-full py-3.5 px-4 bg-secondary text-white font-semibold rounded-xl hover:bg-secondary/90 focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" aria-hidden="true"></span>
                    Vérification...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-lg mr-2" aria-hidden="true"></i>
                    Vérifier
                  </>
                )}
              </button>
            </div>
          )}

          {/* Toggle between OTP and backup code */}
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => {
                setUseBackupCode(!useBackupCode);
                setError('');
                setCode(['', '', '', '', '', '']);
                setBackupCode('');
              }}
              className="w-full text-sm text-secondary hover:text-secondary/80 transition-colors"
              disabled={isLocked}
            >
              {useBackupCode ? (
                <>
                  <i className="bi bi-phone mr-2" aria-hidden="true"></i>
                  Utiliser l'application d'authentification
                </>
              ) : (
                <>
                  <i className="bi bi-key mr-2" aria-hidden="true"></i>
                  Utiliser un code de récupération
                </>
              )}
            </button>
          </div>

          {/* Back to login */}
          <div className="mt-4 text-center">
            <Link 
              to="/admin/login" 
              className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors inline-flex items-center"
            >
              <i className="bi bi-arrow-left mr-2" aria-hidden="true"></i>
              Annuler et se reconnecter
            </Link>
          </div>
        </div>

        {/* Help text */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            <i className="bi bi-question-circle mr-1" aria-hidden="true"></i>
            Vous avez perdu l'accès? <Link to="/admin/forgot-password" className="text-secondary hover:underline">Réinitialiser votre compte</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default TwoFactorVerifyPage;
