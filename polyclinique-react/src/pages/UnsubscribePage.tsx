import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { contactService } from '../services/contactService';

/**
 * Newsletter Unsubscribe Page
 * Allows users to unsubscribe from the newsletter via a secure token link
 */
const UnsubscribePage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState<'loading' | 'confirming' | 'success' | 'error' | 'already'>('loading');
  const [email, setEmail] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [processing, setProcessing] = useState(false);

  // Check token validity on mount
  useEffect(() => {
    const checkToken = async () => {
      if (!token) {
        setStatus('error');
        setErrorMessage('Lien de désabonnement invalide. Aucun token fourni.');
        return;
      }

      try {
        const response = await contactService.getUnsubscribeInfo(token);
        setEmail(response.email);
        
        if (response.status === 'unsubscribed') {
          setStatus('already');
        } else {
          setStatus('confirming');
        }
      } catch (error) {
        setStatus('error');
        setErrorMessage('Ce lien de désabonnement est invalide ou a expiré.');
      }
    };

    checkToken();
  }, [token]);

  // Handle unsubscribe confirmation
  const handleUnsubscribe = async () => {
    if (!token) return;

    setProcessing(true);
    try {
      await contactService.unsubscribeByToken(token);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage('Une erreur est survenue lors du désabonnement. Veuillez réessayer.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 text-center">
          {/* Loading State */}
          {status === 'loading' && (
            <>
              <div className="w-16 h-16 mx-auto mb-6 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                <div className="w-8 h-8 border-3 border-secondary border-t-transparent rounded-full animate-spin"></div>
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Vérification en cours...
              </h1>
              <p className="text-gray-500">
                Veuillez patienter pendant que nous vérifions votre lien.
              </p>
            </>
          )}

          {/* Confirmation State */}
          {status === 'confirming' && (
            <>
              <div className="w-16 h-16 mx-auto mb-6 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center">
                <i className="bi bi-envelope-x text-3xl text-yellow-600"></i>
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Se désabonner de la newsletter
              </h1>
              <p className="text-gray-500 mb-6">
                Êtes-vous sûr de vouloir vous désabonner de notre newsletter?
              </p>
              
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-6">
                <p className="text-sm text-gray-500 mb-1">Adresse email</p>
                <p className="font-medium text-gray-900 dark:text-white">{email}</p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleUnsubscribe}
                  disabled={processing}
                  className="w-full py-3 px-4 bg-red-500 hover:bg-red-600 text-white rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {processing ? (
                    <>
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Désabonnement...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-x-circle"></i>
                      Confirmer le désabonnement
                    </>
                  )}
                </button>
                <Link
                  to="/"
                  className="block w-full py-3 px-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors"
                >
                  Annuler et retourner à l'accueil
                </Link>
              </div>

              <p className="mt-6 text-xs text-gray-400">
                Vous ne recevrez plus nos actualités, conseils santé et offres exclusives.
              </p>
            </>
          )}

          {/* Success State */}
          {status === 'success' && (
            <>
              <div className="w-16 h-16 mx-auto mb-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                <i className="bi bi-check-circle text-3xl text-green-600"></i>
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Désabonnement confirmé
              </h1>
              <p className="text-gray-500 mb-6">
                Vous avez été désabonné avec succès de notre newsletter.
              </p>
              
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-6">
                <p className="text-sm text-gray-500 mb-1">Adresse email</p>
                <p className="font-medium text-gray-900 dark:text-white">{email}</p>
              </div>

              <p className="text-sm text-gray-500 mb-6">
                Vous ne recevrez plus d'emails de notre part. Si vous changez d'avis, vous pouvez vous réinscrire à tout moment sur notre site.
              </p>

              <Link
                to="/"
                className="inline-flex items-center gap-2 py-3 px-6 bg-secondary hover:bg-secondary/90 text-white rounded-xl font-medium transition-colors"
              >
                <i className="bi bi-house"></i>
                Retour à l'accueil
              </Link>
            </>
          )}

          {/* Already Unsubscribed State */}
          {status === 'already' && (
            <>
              <div className="w-16 h-16 mx-auto mb-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                <i className="bi bi-info-circle text-3xl text-blue-600"></i>
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Déjà désabonné
              </h1>
              <p className="text-gray-500 mb-6">
                Cette adresse email est déjà désabonnée de notre newsletter.
              </p>
              
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-6">
                <p className="text-sm text-gray-500 mb-1">Adresse email</p>
                <p className="font-medium text-gray-900 dark:text-white">{email}</p>
              </div>

              <Link
                to="/"
                className="inline-flex items-center gap-2 py-3 px-6 bg-secondary hover:bg-secondary/90 text-white rounded-xl font-medium transition-colors"
              >
                <i className="bi bi-house"></i>
                Retour à l'accueil
              </Link>
            </>
          )}

          {/* Error State */}
          {status === 'error' && (
            <>
              <div className="w-16 h-16 mx-auto mb-6 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                <i className="bi bi-exclamation-triangle text-3xl text-red-600"></i>
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Lien invalide
              </h1>
              <p className="text-gray-500 mb-6">
                {errorMessage}
              </p>

              <div className="space-y-3">
                <Link
                  to="/contact"
                  className="block w-full py-3 px-4 bg-secondary hover:bg-secondary/90 text-white rounded-xl font-medium transition-colors"
                >
                  <i className="bi bi-envelope mr-2"></i>
                  Contactez-nous
                </Link>
                <Link
                  to="/"
                  className="block w-full py-3 px-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors"
                >
                  Retour à l'accueil
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-6">
          © {new Date().getFullYear()} Polyclinique Dukire Tubane. Tous droits réservés.
        </p>
      </div>
    </div>
  );
};

export default UnsubscribePage;
