/**
 * EmptyState Component
 * Displays a friendly message when there's no data to show
 * 
 * Usage:
 * <EmptyState
 *   icon="bi-inbox"
 *   title="Aucun message"
 *   description="Vous n'avez pas encore reçu de messages."
 *   action={{ label: "Envoyer un message", onClick: () => {} }}
 * />
 */

import { ReactNode } from 'react';

interface EmptyStateAction {
  label: string;
  onClick: () => void;
  icon?: string;
  variant?: 'primary' | 'secondary' | 'outline';
}

interface EmptyStateProps {
  /** Bootstrap icon class (e.g., "bi-inbox", "bi-search") */
  icon?: string;
  /** Custom icon element (overrides icon prop) */
  customIcon?: ReactNode;
  /** Main title text */
  title: string;
  /** Description text */
  description?: string;
  /** Primary action button */
  action?: EmptyStateAction;
  /** Secondary action button */
  secondaryAction?: EmptyStateAction;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Additional CSS classes */
  className?: string;
}

const EmptyState = ({
  icon = 'bi-inbox',
  customIcon,
  title,
  description,
  action,
  secondaryAction,
  size = 'md',
  className = '',
}: EmptyStateProps) => {
  const sizeClasses = {
    sm: {
      container: 'py-6',
      icon: 'text-3xl',
      title: 'text-base',
      description: 'text-sm',
      button: 'px-3 py-1.5 text-sm',
    },
    md: {
      container: 'py-12',
      icon: 'text-5xl',
      title: 'text-lg',
      description: 'text-sm',
      button: 'px-4 py-2 text-sm',
    },
    lg: {
      container: 'py-16',
      icon: 'text-6xl',
      title: 'text-xl',
      description: 'text-base',
      button: 'px-5 py-2.5 text-base',
    },
  };

  const sizes = sizeClasses[size];

  const getButtonClasses = (variant: EmptyStateAction['variant'] = 'primary') => {
    const base = `${sizes.button} font-medium rounded-lg transition-colors inline-flex items-center gap-2`;
    switch (variant) {
      case 'secondary':
        return `${base} bg-secondary text-white hover:bg-secondary/90`;
      case 'outline':
        return `${base} border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800`;
      case 'primary':
      default:
        return `${base} bg-primary text-white hover:bg-primary/90`;
    }
  };

  return (
    <div 
      className={`flex flex-col items-center justify-center text-center ${sizes.container} ${className}`}
      role="status"
      aria-label={title}
    >
      {/* Icon */}
      <div className="mb-4">
        {customIcon || (
          <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto">
            <i 
              className={`bi ${icon} ${sizes.icon} text-gray-400 dark:text-gray-500`}
              aria-hidden="true"
            ></i>
          </div>
        )}
      </div>

      {/* Title */}
      <h3 className={`${sizes.title} font-semibold text-gray-900 dark:text-white mb-2`}>
        {title}
      </h3>

      {/* Description */}
      {description && (
        <p className={`${sizes.description} text-gray-500 dark:text-gray-400 max-w-sm mb-6`}>
          {description}
        </p>
      )}

      {/* Actions */}
      {(action || secondaryAction) && (
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {action && (
            <button
              onClick={action.onClick}
              className={getButtonClasses(action.variant)}
              type="button"
            >
              {action.icon && <i className={`bi ${action.icon}`} aria-hidden="true"></i>}
              {action.label}
            </button>
          )}
          {secondaryAction && (
            <button
              onClick={secondaryAction.onClick}
              className={getButtonClasses(secondaryAction.variant || 'outline')}
              type="button"
            >
              {secondaryAction.icon && <i className={`bi ${secondaryAction.icon}`} aria-hidden="true"></i>}
              {secondaryAction.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// Pre-built empty states for common scenarios
export const NoResultsState = ({ 
  searchTerm,
  onClear,
}: { 
  searchTerm?: string;
  onClear?: () => void;
}) => (
  <EmptyState
    icon="bi-search"
    title="Aucun résultat trouvé"
    description={searchTerm 
      ? `Aucun résultat pour "${searchTerm}". Essayez avec d'autres termes.`
      : "Aucun élément ne correspond à vos critères de recherche."
    }
    action={onClear ? {
      label: "Effacer les filtres",
      onClick: onClear,
      icon: "bi-x-circle",
      variant: 'outline',
    } : undefined}
  />
);

export const NoDataState = ({ 
  entityName,
  onAdd,
}: { 
  entityName: string;
  onAdd?: () => void;
}) => (
  <EmptyState
    icon="bi-folder2-open"
    title={`Aucun ${entityName}`}
    description={`Vous n'avez pas encore de ${entityName}. Commencez par en créer un.`}
    action={onAdd ? {
      label: `Ajouter un ${entityName}`,
      onClick: onAdd,
      icon: "bi-plus-lg",
      variant: 'secondary',
    } : undefined}
  />
);

export const ErrorState = ({ 
  message,
  onRetry,
}: { 
  message?: string;
  onRetry?: () => void;
}) => (
  <EmptyState
    icon="bi-exclamation-triangle"
    title="Une erreur est survenue"
    description={message || "Impossible de charger les données. Veuillez réessayer."}
    action={onRetry ? {
      label: "Réessayer",
      onClick: onRetry,
      icon: "bi-arrow-clockwise",
      variant: 'primary',
    } : undefined}
  />
);

export const NoNotificationsState = () => (
  <EmptyState
    icon="bi-bell-slash"
    title="Aucune notification"
    description="Vous êtes à jour ! Aucune nouvelle notification."
    size="sm"
  />
);

export const NoMessagesState = ({ onCompose }: { onCompose?: () => void }) => (
  <EmptyState
    icon="bi-envelope-open"
    title="Boîte de réception vide"
    description="Vous n'avez aucun message pour le moment."
    action={onCompose ? {
      label: "Nouveau message",
      onClick: onCompose,
      icon: "bi-pencil-square",
      variant: 'secondary',
    } : undefined}
  />
);

export default EmptyState;
