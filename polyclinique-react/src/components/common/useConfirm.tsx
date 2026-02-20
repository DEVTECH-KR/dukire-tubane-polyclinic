import { useState, useCallback, ReactNode } from 'react';
import ConfirmDialog from './ConfirmDialog';

/**
 * useConfirm Hook
 * Provides a convenient way to show confirmation dialogs
 * 
 * Usage:
 * const { confirm, ConfirmDialogComponent } = useConfirm();
 * 
 * // In your component JSX, render the dialog:
 * {ConfirmDialogComponent}
 * 
 * // Call confirm when needed:
 * const handleDelete = async () => {
 *   const confirmed = await confirm({
 *     title: 'Supprimer?',
 *     message: 'Cette action est irréversible.',
 *     variant: 'danger',
 *   });
 *   if (confirmed) {
 *     // Proceed with deletion
 *   }
 * };
 */

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info' | 'success';
}

interface UseConfirmReturn {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  ConfirmDialogComponent: ReactNode;
}

export const useConfirm = (): UseConfirmReturn => {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [resolveRef, setResolveRef] = useState<((value: boolean) => void) | null>(null);

  const confirm = useCallback((opts: ConfirmOptions): Promise<boolean> => {
    setOptions(opts);
    setIsOpen(true);
    
    return new Promise<boolean>((resolve) => {
      setResolveRef(() => resolve);
    });
  }, []);

  const handleConfirm = useCallback(() => {
    setIsOpen(false);
    if (resolveRef) {
      resolveRef(true);
    }
  }, [resolveRef]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    if (resolveRef) {
      resolveRef(false);
    }
  }, [resolveRef]);

  const ConfirmDialogComponent = options ? (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={handleClose}
      onConfirm={handleConfirm}
      title={options.title}
      message={options.message}
      confirmLabel={options.confirmLabel}
      cancelLabel={options.cancelLabel}
      variant={options.variant}
    />
  ) : null;

  return {
    confirm,
    ConfirmDialogComponent,
  };
};

export default useConfirm;
