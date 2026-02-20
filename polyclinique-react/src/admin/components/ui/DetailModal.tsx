import { ReactNode } from 'react';
import Modal from './Modal';
import { sanitizeHtml } from '../../../utils/sanitize';

/**
 * DetailModal Component
 * A professional, reusable modal for displaying entity details
 * Can be used across all admin modules (Departments, Doctors, Services, etc.)
 */

export interface DetailSection {
  title: string;
  icon?: string;
  fields: DetailField[];
}

export interface DetailField {
  label: string;
  value: ReactNode;
  fullWidth?: boolean;
  type?: 'text' | 'badge' | 'image' | 'list' | 'html' | 'custom';
}

interface DetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: string;
  image?: string;
  sections: DetailSection[];
  actions?: ReactNode;
  loading?: boolean;
  badge?: {
    label: string;
    variant: 'success' | 'warning' | 'danger' | 'info' | 'secondary';
  };
}

const badgeVariants = {
  success: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  danger: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  secondary: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
};

const DetailModal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  image,
  sections,
  actions,
  loading = false,
  badge,
}: DetailModalProps) => {
  if (loading) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="Chargement..." size="xl">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="" size="xl">
      <div className="space-y-4 sm:space-y-6">
        {/* Header with icon/image and title */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 sm:gap-4 pb-4 border-b border-gray-200 dark:border-gray-700">
          {/* Icon or Image */}
          {image ? (
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0">
              <img
                src={image}
                alt={title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          ) : icon ? (
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-secondary/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <i className={`bi ${icon} text-xl sm:text-2xl text-secondary`}></i>
            </div>
          ) : null}

          {/* Title and subtitle */}
          <div className="flex-1 min-w-0 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 sm:gap-3 flex-wrap">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white break-words">
                {title}
              </h2>
              {badge && (
                <span className={`px-2 sm:px-2.5 py-0.5 sm:py-1 text-xs font-medium rounded-full ${badgeVariants[badge.variant]}`}>
                  {badge.label}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-4 sm:space-y-6">
          {sections.map((section, sectionIndex) => (
            <div key={sectionIndex}>
              {/* Section Header */}
              <div className="flex items-center gap-2 mb-3 sm:mb-4">
                {section.icon && (
                  <i className={`bi ${section.icon} text-secondary text-sm sm:text-base`}></i>
                )}
                <h3 className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider">
                  {section.title}
                </h3>
              </div>

              {/* Section Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {section.fields.map((field, fieldIndex) => (
                  <div
                    key={fieldIndex}
                    className={`${field.fullWidth ? 'sm:col-span-2' : ''}`}
                  >
                    <dt className="text-[10px] sm:text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                      {field.label}
                    </dt>
                    <dd className="text-xs sm:text-sm text-gray-900 dark:text-white break-words">
                      {renderFieldValue(field)}
                    </dd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        {actions && (
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            {actions}
          </div>
        )}
      </div>
    </Modal>
  );
};

/**
 * Render field value based on type
 */
function renderFieldValue(field: DetailField): ReactNode {
  const { value, type = 'text' } = field;

  if (value === null || value === undefined || value === '') {
    return <span className="text-gray-400 italic">Non défini</span>;
  }

  switch (type) {
    case 'badge':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary/10 text-secondary">
          {value}
        </span>
      );

    case 'image':
      return typeof value === 'string' ? (
        <img
          src={value}
          alt=""
          className="w-32 h-32 object-cover rounded-lg"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : (
        value
      );

    case 'list':
      if (Array.isArray(value)) {
        if (value.length === 0) {
          return <span className="text-gray-400 italic">Aucun élément</span>;
        }
        return (
          <ul className="list-disc list-inside space-y-1">
            {value.map((item, index) => (
              <li key={index} className="text-sm">{item}</li>
            ))}
          </ul>
        );
      }
      return value;

    case 'html':
      return typeof value === 'string' ? (
        <div
          className="prose prose-sm dark:prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(value) }}
        />
      ) : (
        value
      );

    case 'custom':
      return value;

    case 'text':
    default:
      return value;
  }
}

export default DetailModal;
