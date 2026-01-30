/**
 * Toast Notification System Exports
 * Centralized toast notifications for the entire application
 * 
 * Usage:
 * 
 * 1. Wrap your app with ToastProvider:
 *    <ToastProvider>
 *      <App />
 *      <ToastContainer />
 *    </ToastProvider>
 * 
 * 2. Use the hook in any component:
 *    const toast = useToast();
 *    
 *    // Simple usage
 *    toast.success('Operation completed successfully!');
 *    toast.error('Something went wrong.');
 *    toast.warning('Please review your input.');
 *    toast.info('New updates available.');
 *    
 *    // With title and options
 *    toast.success('Your profile has been updated.', {
 *      title: 'Success',
 *      duration: 5000,
 *    });
 *    
 *    // With action button
 *    toast.info('New message received.', {
 *      title: 'Notification',
 *      action: {
 *        label: 'View',
 *        onClick: () => navigate('/messages'),
 *      },
 *    });
 *    
 *    // Generic toast
 *    toast.addToast({
 *      type: 'success',
 *      title: 'Custom Toast',
 *      message: 'This is a custom toast notification.',
 *      duration: 3000,
 *    });
 */

export { ToastProvider, useToast } from './ToastContext';
export type { Toast, ToastType } from './ToastContext';
export { default as ToastContainer } from './ToastContainer';
