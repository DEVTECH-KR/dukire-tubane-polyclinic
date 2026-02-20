import { useEffect, useRef, useCallback, ReactNode } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showCloseButton?: boolean;
  footer?: ReactNode;
  className?: string;
  /** ID for aria-labelledby - auto-generated if title is provided */
  ariaLabelledBy?: string;
  /** Description ID for aria-describedby */
  ariaDescribedBy?: string;
}

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-[95vw] h-[95vh]',
};

/**
 * Accessible Modal Component
 * - Focus trap: keeps focus within modal
 * - Focus restoration: returns focus to trigger element on close
 * - Keyboard navigation: Escape to close, Tab to cycle through elements
 * - ARIA attributes for screen readers
 *
 * NOTE: onClose is stored in a ref so that parent re-renders (e.g. from
 * typing in an input inside the modal) do NOT re-trigger focus management
 * effects, which would steal focus from the active input field.
 */
const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
  footer,
  className = '',
  ariaLabelledBy,
  ariaDescribedBy,
}: ModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const titleId = ariaLabelledBy || (title ? 'modal-title' : undefined);

  // Keep onClose in a ref so effects don't depend on the callback identity.
  // This prevents the "focus steal" bug when parents pass inline arrow functions.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Focus trap - get all focusable elements
  const getFocusableElements = useCallback(() => {
    if (!modalRef.current) return [];
    return Array.from(
      modalRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
  }, []);

  // Handle tab key for focus trap
  const handleTabKey = useCallback((e: KeyboardEvent) => {
    const focusableElements = getFocusableElements();
    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      }
    } else {
      // Tab
      if (document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  }, [getFocusableElements]);

  // Keyboard handler and scroll lock — uses onCloseRef so it only
  // re-binds when isOpen or handleTabKey actually change.
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      } else if (e.key === 'Tab') {
        handleTabKey(e);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleTabKey]);

  // Focus management — only runs on actual open/close transitions,
  // NOT on every parent re-render. This is the key fix that prevents
  // the "input loses focus after one character" bug.
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      // Modal just opened → save current focus and move into modal
      previousActiveElement.current = document.activeElement as HTMLElement;

      requestAnimationFrame(() => {
        if (closeButtonRef.current) {
          closeButtonRef.current.focus();
        } else {
          const focusableElements = getFocusableElements();
          if (focusableElements.length > 0) {
            focusableElements[0].focus();
          }
        }
      });
    }

    if (!isOpen && wasOpenRef.current) {
      // Modal just closed → restore focus to the element that was focused before
      if (previousActiveElement.current) {
        previousActiveElement.current.focus();
        previousActiveElement.current = null;
      }
    }

    wasOpenRef.current = isOpen;
  }, [isOpen, getFocusableElements]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4"
      role="presentation"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={ariaDescribedBy}
        className={`relative w-[calc(100%-1rem)] sm:w-full ${sizeClasses[size]} bg-white dark:bg-gray-900 rounded-2xl shadow-2xl transform transition-all animate-modal-enter mx-auto ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 dark:border-gray-800">
            {title && (
              <h2 
                id={titleId}
                className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white pr-2"
              >
                {title}
              </h2>
            )}
            {showCloseButton && (
              <button
                ref={closeButtonRef}
                onClick={onClose}
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors flex-shrink-0"
                aria-label="Fermer la fenêtre"
                type="button"
              >
                <i className="bi bi-x-lg text-gray-500" aria-hidden="true"></i>
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div className={`px-4 sm:px-6 py-3 sm:py-4 ${size === 'full' ? 'overflow-y-auto h-[calc(95vh-8rem)]' : 'max-h-[70vh] overflow-y-auto'}`}>
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-200 dark:border-gray-800 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
