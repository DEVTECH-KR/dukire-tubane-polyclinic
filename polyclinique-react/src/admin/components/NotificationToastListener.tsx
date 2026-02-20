/**
 * NotificationToastListener
 * Listens for new real-time notifications and displays toast messages
 */
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../components/common/Toast';
import { AdminNotification } from '../../types/admin';

const NotificationToastListener = () => {
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const handleNewNotification = (event: CustomEvent<AdminNotification>) => {
      const notification = event.detail;
      
      // Determine toast type based on notification type
      const toastType = notification.type === 'error' ? 'error' 
        : notification.type === 'warning' ? 'warning'
        : notification.type === 'success' ? 'success'
        : 'info';

      // Show toast with action if there's an actionUrl
      if (notification.actionUrl) {
        toast[toastType](
          `${notification.title}: ${notification.message}`,
          {
            duration: 8000,
            action: {
              label: 'Voir',
              onClick: () => navigate(notification.actionUrl!),
            },
          }
        );
      } else {
        toast[toastType](
          `${notification.title}: ${notification.message}`,
          { duration: 6000 }
        );
      }

      // Play notification sound (optional)
      playNotificationSound();
    };

    // Listen for new notification events
    window.addEventListener('admin:new-notification', handleNewNotification as EventListener);

    return () => {
      window.removeEventListener('admin:new-notification', handleNewNotification as EventListener);
    };
  }, [toast, navigate]);

  return null; // This component doesn't render anything
};

/**
 * Play a subtle notification sound
 */
const playNotificationSound = () => {
  try {
    // Create a simple notification beep using Web Audio API
    const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  } catch {
    // Silently fail if audio is not available
  }
};

export default NotificationToastListener;
