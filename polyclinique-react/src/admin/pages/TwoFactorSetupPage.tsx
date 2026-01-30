import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';
import { validateOTP } from '../../utils/validation';

/**
 * TwoFactorSetupPage Component
 * Professional 2FA setup flow with QR code
 * Backend-ready: prepared for API integration
 */

const TwoFactorSetupPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAdmin();
  
  const [step, setStep] = useState<'intro' | 'setup' | 'verify' | 'backup' | 'complete'>('intro');
  const [isLoading, setIsLoading] = useState(false);
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedBackup, setCopiedBackup] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin/login');
    }
  }, [isAuthenticated, navigate]);

  const generateSetup = async () => {
    setIsLoading(true);
    setError('');

    try {
      // TODO: Replace with actual API call
      // const { qrCode, secret } = await authService.generate2FASecret();
      
      // Simulate API response
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data - In production, this comes from the backend
      setQrCode('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
      setSecret('JBSWY3DPEHPK3PXP'); // Example secret
      setStep('setup');
    } catch {
      setError('Impossible de générer la configuration 2FA. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const verifyAndEnable = async () => {
    setError('');

    const validation = validateOTP(verificationCode);
    if (!validation.isValid) {
      setError(validation.message || 'Code invalide');
      return;
    }

    setIsLoading(true);

    try {
      // TODO: Replace with actual API call
      // const { backupCodes } = await authService.enable2FA(verificationCode);
      
      // Simulate API response
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock backup codes
      setBackupCodes([
        'ABCD-1234-EFGH',
        'IJKL-5678-MNOP',
        'QRST-9012-UVWX',
        'YZ01-2345-6789',
        'ABCD-EFGH-IJKL',
        'MNOP-QRST-UVWX',
        'YZ01-2345-ABCD',
        'EFGH-6789-IJKL',
      ]);
      setStep('backup');
    } catch {
      setError('Code invalide. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const copySecret = async () => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = secret;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const copyBackupCodes = async () => {
    try {
      await navigator.clipboard.writeText(backupCodes.join('\n'));
      setCopiedBackup(true);
      setTimeout(() => setCopiedBackup(false), 2000);
    } catch {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = backupCodes.join('\n');
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedBackup(true);
      setTimeout(() => setCopiedBackup(false), 2000);
    }
  };

  const downloadBackupCodes = () => {
    const content = `Codes de récupération 2FA - Polyclinique Dukire Tubane
================================================
Généré le: ${new Date().toLocaleString('fr-FR')}
Compte: ${user?.email}

IMPORTANT: Gardez ces codes en lieu sûr.
Chaque code ne peut être utilisé qu'une seule fois.

Codes:
${backupCodes.join('\n')}

================================================
Ne partagez jamais ces codes avec personne.
`;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'codes-recuperation-2fa.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const complete2FASetup = () => {
    setStep('complete');
    // Redirect after 2 seconds
    setTimeout(() => {
      navigate('/admin/profile');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12 px-4">
      <div className="max-w-lg mx-auto">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {['intro', 'setup', 'verify', 'backup', 'complete'].map((s, i) => (
              <div key={s} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step === s ? 'bg-secondary text-white' :
                  ['intro', 'setup', 'verify', 'backup', 'complete'].indexOf(step) > i 
                    ? 'bg-green-500 text-white' 
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                }`}>
                  {['intro', 'setup', 'verify', 'backup', 'complete'].indexOf(step) > i ? (
                    <i className="bi bi-check" aria-hidden="true"></i>
                  ) : (
                    i + 1
                  )}
                </div>
                {i < 4 && (
                  <div className={`w-12 sm:w-20 h-1 mx-1 ${
                    ['intro', 'setup', 'verify', 'backup', 'complete'].indexOf(step) > i 
                      ? 'bg-green-500' 
                      : 'bg-gray-200 dark:bg-gray-700'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8">
          {/* Step 1: Introduction */}
          {step === 'intro' && (
            <div className="text-center">
              <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="bi bi-shield-lock text-4xl text-secondary" aria-hidden="true"></i>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Authentification à deux facteurs
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Ajoutez une couche de sécurité supplémentaire à votre compte en activant l'authentification à deux facteurs (2FA).
              </p>

              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 mb-6 text-left">
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                  <i className="bi bi-info-circle mr-2" aria-hidden="true"></i>
                  Ce dont vous aurez besoin:
                </h3>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                  <li className="flex items-center">
                    <i className="bi bi-check mr-2" aria-hidden="true"></i>
                    Une application d'authentification (Google Authenticator, Authy, etc.)
                  </li>
                  <li className="flex items-center">
                    <i className="bi bi-check mr-2" aria-hidden="true"></i>
                    Quelques minutes pour configurer
                  </li>
                </ul>
              </div>

              <button
                onClick={generateSetup}
                disabled={isLoading}
                className="w-full py-3 px-4 bg-secondary text-white font-semibold rounded-xl hover:bg-secondary/90 transition-colors disabled:opacity-50 flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
                    Préparation...
                  </>
                ) : (
                  <>
                    <i className="bi bi-play-fill mr-2" aria-hidden="true"></i>
                    Commencer la configuration
                  </>
                )}
              </button>
            </div>
          )}

          {/* Step 2: QR Code Setup */}
          {step === 'setup' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 text-center">
                Scannez le QR Code
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6 text-center">
                Ouvrez votre application d'authentification et scannez ce QR code.
              </p>

              {/* QR Code */}
              <div className="bg-white p-6 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 mb-6">
                <div className="w-48 h-48 mx-auto bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                  {qrCode ? (
                    <img src={qrCode} alt="QR Code 2FA" className="w-full h-full" />
                  ) : (
                    <div className="text-center text-gray-400">
                      <i className="bi bi-qr-code text-6xl"></i>
                      <p className="text-sm mt-2">QR Code</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Manual Entry */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Impossible de scanner? Entrez ce code manuellement:
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg font-mono text-sm break-all">
                    {secret}
                  </code>
                  <button
                    onClick={copySecret}
                    className="px-3 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    title="Copier"
                  >
                    <i className={`bi ${copiedCode ? 'bi-check' : 'bi-clipboard'}`} aria-hidden="true"></i>
                  </button>
                </div>
                {copiedCode && (
                  <p className="text-xs text-green-500 mt-1">Code copié!</p>
                )}
              </div>

              <button
                onClick={() => setStep('verify')}
                className="w-full py-3 px-4 bg-secondary text-white font-semibold rounded-xl hover:bg-secondary/90 transition-colors"
              >
                J'ai scanné le code
                <i className="bi bi-arrow-right ml-2" aria-hidden="true"></i>
              </button>
            </div>
          )}

          {/* Step 3: Verification */}
          {step === 'verify' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 text-center">
                Vérification
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6 text-center">
                Entrez le code à 6 chiffres affiché dans votre application d'authentification.
              </p>

              {error && (
                <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl" role="alert">
                  <p className="text-red-800 dark:text-red-200 text-sm flex items-center">
                    <i className="bi bi-exclamation-triangle-fill mr-2" aria-hidden="true"></i>
                    {error}
                  </p>
                </div>
              )}

              <div className="mb-6">
                <label htmlFor="verification-code" className="sr-only">Code de vérification</label>
                <input
                  id="verification-code"
                  type="text"
                  value={verificationCode}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setVerificationCode(value);
                    setError('');
                  }}
                  className="w-full text-center text-3xl font-mono tracking-[0.5em] py-4 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
                  placeholder="000000"
                  maxLength={6}
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  autoFocus
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('setup')}
                  className="flex-1 py-3 px-4 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <i className="bi bi-arrow-left mr-2" aria-hidden="true"></i>
                  Retour
                </button>
                <button
                  onClick={verifyAndEnable}
                  disabled={isLoading || verificationCode.length !== 6}
                  className="flex-1 py-3 px-4 bg-secondary text-white font-semibold rounded-xl hover:bg-secondary/90 transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
                      Vérification...
                    </>
                  ) : (
                    <>
                      Vérifier
                      <i className="bi bi-check-lg ml-2" aria-hidden="true"></i>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Backup Codes */}
          {step === 'backup' && (
            <div>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="bi bi-check-circle text-3xl text-green-600 dark:text-green-400" aria-hidden="true"></i>
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  2FA activé avec succès!
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Sauvegardez vos codes de récupération en lieu sûr.
                </p>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 mb-4">
                <p className="text-sm text-yellow-800 dark:text-yellow-200 flex items-start">
                  <i className="bi bi-exclamation-triangle-fill mr-2 mt-0.5" aria-hidden="true"></i>
                  <span>
                    <strong>Important:</strong> Ces codes vous permettront de vous connecter si vous perdez l'accès à votre application d'authentification. Chaque code ne peut être utilisé qu'une seule fois.
                  </span>
                </p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-4">
                <div className="grid grid-cols-2 gap-2">
                  {backupCodes.map((code, i) => (
                    <code key={i} className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg font-mono text-sm text-center">
                      {code}
                    </code>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 mb-6">
                <button
                  onClick={copyBackupCodes}
                  className="flex-1 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm flex items-center justify-center"
                >
                  <i className={`bi ${copiedBackup ? 'bi-check' : 'bi-clipboard'} mr-2`} aria-hidden="true"></i>
                  {copiedBackup ? 'Copié!' : 'Copier'}
                </button>
                <button
                  onClick={downloadBackupCodes}
                  className="flex-1 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm flex items-center justify-center"
                >
                  <i className="bi bi-download mr-2" aria-hidden="true"></i>
                  Télécharger
                </button>
              </div>

              <button
                onClick={complete2FASetup}
                className="w-full py-3 px-4 bg-secondary text-white font-semibold rounded-xl hover:bg-secondary/90 transition-colors"
              >
                J'ai sauvegardé mes codes
                <i className="bi bi-check-lg ml-2" aria-hidden="true"></i>
              </button>
            </div>
          )}

          {/* Step 5: Complete */}
          {step === 'complete' && (
            <div className="text-center">
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="bi bi-shield-check text-4xl text-green-600 dark:text-green-400" aria-hidden="true"></i>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Configuration terminée!
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Votre compte est maintenant protégé par l'authentification à deux facteurs.
              </p>
              <div className="w-8 h-8 border-4 border-secondary/30 border-t-secondary rounded-full animate-spin mx-auto"></div>
              <p className="text-sm text-gray-500 mt-4">Redirection...</p>
            </div>
          )}
        </div>

        {/* Cancel link */}
        {step !== 'complete' && step !== 'backup' && (
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/admin/profile')}
              className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              Annuler et revenir au profil
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TwoFactorSetupPage;
