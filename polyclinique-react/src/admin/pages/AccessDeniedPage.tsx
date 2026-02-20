import { Link } from 'react-router-dom';
import { usePermission } from '../hooks/usePermission';

/**
 * Access Denied Page
 * Shown when user doesn't have permission to access a resource
 */
const AccessDeniedPage = () => {
  const { user } = usePermission();

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-md mx-auto px-4">
        {/* Icon */}
        <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <i className="bi bi-shield-lock text-4xl text-red-600 dark:text-red-400"></i>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
          Accès Refusé
        </h1>

        {/* Description */}
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Vous n'avez pas les permissions nécessaires pour accéder à cette page.
          {user && (
            <span className="block mt-2 text-sm">
              Votre rôle actuel : <span className="font-medium text-secondary">{user.role}</span>
            </span>
          )}
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/admin"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-secondary text-white rounded-xl hover:bg-secondary/90 transition-colors"
          >
            <i className="bi bi-house"></i>
            Retour au tableau de bord
          </Link>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <i className="bi bi-arrow-left"></i>
            Page précédente
          </button>
        </div>

        {/* Help text */}
        <p className="mt-8 text-sm text-gray-500 dark:text-gray-400">
          Si vous pensez qu'il s'agit d'une erreur, veuillez contacter votre administrateur.
        </p>
      </div>
    </div>
  );
};

export default AccessDeniedPage;
