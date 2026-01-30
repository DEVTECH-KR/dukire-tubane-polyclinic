import { useEffect, useState } from 'react';
import { useToast, Toast, ToastType } from './ToastContext';

/**
 * ToastContainer Component
 * Renders all active toast notifications with animations
 * Positioned at top-right of the screen
 */

// Icon configurations for each toast type
const TOAST_CONFIG: Record<ToastType, { icon: string; bgColor: string; iconColor: string; progressColor: string }> = {
  success: {
    icon: 'bi-check-circle-fill',
    bgColor: 'bg-white dark:bg-gray-800',
    iconColor: 'text-green-500',
    progressColor: 'bg-green-500',
  },
  error: {
    icon: 'bi-x-circle-fill',
    bgColor: 'bg-white dark:bg-gray-800',
    iconColor: 'text-red-500',
    progressColor: 'bg-red-500',
  },
  warning: {
    icon: 'bi-exclamation-triangle-fill',
    bgColor: 'bg-white dark:bg-gray-800',
    iconColor: 'text-amber-500',
    progressColor: 'bg-amber-500',
  },
  info: {
    icon: 'bi-info-circle-fill',
    bgColor: 'bg-white dark:bg-gray-800',
    iconColor: 'text-blue-500',
    progressColor: 'bg-blue-500',
  },
};

interface ToastItemProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

const ToastItem = ({ toast, onRemove }: ToastItemProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const config = TOAST_CONFIG[toast.type];

  // Animate in
  useEffect(() => {
    requestAnimationFrame(() => {
      setIsVisible(true);
    });
  }, []);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      onRemove(toast.id);
    }, 300);
  };

  return (
    <div
      role="alert"
      aria-live="polite"
      className={`
        relative overflow-hidden
        w-full max-w-sm
        ${config.bgColor}
        rounded-xl shadow-lg
        border border-gray-200 dark:border-gray-700
        transform transition-all duration-300 ease-out
        ${isVisible && !isLeaving 
          ? 'translate-x-0 opacity-100' 
          : 'translate-x-full opacity-0'
        }
      `}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className={`flex-shrink-0 ${config.iconColor}`}>
            <i className={`bi ${config.icon} text-xl`} aria-hidden="true"></i>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {toast.title && (
              <p className="text-sm font-semibold text-gray-900 dark:text-white mb-0.5">
                {toast.title}
              </p>
            )}
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {toast.message}
            </p>
            
            {/* Action Button */}
            {toast.action && (
              <button
                onClick={() => {
                  toast.action?.onClick();
                  handleClose();
                }}
                className={`mt-2 text-sm font-medium ${config.iconColor} hover:underline`}
              >
                {toast.action.label}
              </button>
            )}
          </div>

          {/* Close Button */}
          <button
            onClick={handleClose}
            className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Fermer"
          >
            <i className="bi bi-x-lg text-sm" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      {toast.duration && toast.duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700">
          <div
            className={`h-full ${config.progressColor} transition-all ease-linear`}
            style={{
              animation: `shrink ${toast.duration}ms linear forwards`,
            }}
          />
        </div>
      )}
    </div>
  );
};

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <>
      {/* Keyframe animation for progress bar */}
      <style>
        {`
          @keyframes shrink {
            from { width: 100%; }
            to { width: 0%; }
          }
        `}
      </style>

      {/* Toast Container */}
      <div
        aria-label="Notifications"
        className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none"
        style={{ maxHeight: 'calc(100vh - 2rem)' }}
      >
        {toasts.map(toast => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItem toast={toast} onRemove={removeToast} />
          </div>
        ))}
      </div>
    </>
  );
};

export default ToastContainer;
