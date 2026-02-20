/**
 * WebSocket Hook for Real-time Notifications
 * Connects to the backend notifications gateway and handles real-time updates
 * Includes automatic token refresh on connection errors
 */
import { useEffect, useRef, useCallback, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { AdminNotification } from '../types/admin';
import { tokenManager } from '../services/api';
import { authService } from '../services/authService';

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:3000';
const NAMESPACE = '/notifications';

interface UseNotificationSocketOptions {
  token: string | null;
  enabled?: boolean;
  onNotification?: (notification: AdminNotification) => void;
  onUnreadCountChange?: (count: number) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Error) => void;
}

interface UseNotificationSocketReturn {
  isConnected: boolean;
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  disconnect: () => void;
  reconnect: () => void;
}

export const useNotificationSocket = ({
  token,
  enabled = true,
  onNotification,
  onUnreadCountChange,
  onConnect,
  onDisconnect,
  onError,
}: UseNotificationSocketOptions): UseNotificationSocketReturn => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const isRefreshingToken = useRef(false);
  const currentTokenRef = useRef<string | null>(token);

  // Store callbacks in refs to avoid reconnection on callback changes
  const callbacksRef = useRef({
    onNotification,
    onUnreadCountChange,
    onConnect,
    onDisconnect,
    onError,
  });

  // Update refs when callbacks change
  useEffect(() => {
    callbacksRef.current = {
      onNotification,
      onUnreadCountChange,
      onConnect,
      onDisconnect,
      onError,
    };
  }, [onNotification, onUnreadCountChange, onConnect, onDisconnect, onError]);

  // Update current token ref
  useEffect(() => {
    currentTokenRef.current = token;
  }, [token]);

  // Try to refresh token and reconnect
  const refreshTokenAndReconnect = useCallback(async () => {
    if (isRefreshingToken.current) {
      console.log('[NotificationSocket] Token refresh already in progress');
      return false;
    }

    isRefreshingToken.current = true;
    console.log('[NotificationSocket] Attempting token refresh...');

    try {
      const result = await authService.refreshToken();
      
      if (result && result.accessToken) {
        console.log('[NotificationSocket] Token refreshed successfully');
        currentTokenRef.current = result.accessToken;
        isRefreshingToken.current = false;
        return true;
      } else {
        console.log('[NotificationSocket] Token refresh failed - no new token');
        isRefreshingToken.current = false;
        return false;
      }
    } catch (error) {
      console.error('[NotificationSocket] Token refresh error:', error);
      isRefreshingToken.current = false;
      return false;
    }
  }, []);

  // Connect to WebSocket
  const connect = useCallback(async (tokenToUse?: string) => {
    const effectiveToken = tokenToUse || currentTokenRef.current;
    
    console.log('[NotificationSocket] Connect called', { 
      hasToken: !!effectiveToken, 
      enabled, 
      SOCKET_URL 
    });
    
    if (!effectiveToken || !enabled) {
      console.log('[NotificationSocket] Skipping connection - token or enabled is false');
      return;
    }

    // Check if token is about to expire (within 30 seconds)
    if (tokenManager.isTokenExpired(effectiveToken)) {
      console.log('[NotificationSocket] Token expired, attempting refresh before connect');
      const refreshed = await refreshTokenAndReconnect();
      if (!refreshed) {
        console.log('[NotificationSocket] Could not refresh token, aborting connection');
        callbacksRef.current.onError?.(new Error('Token expired and refresh failed'));
        return;
      }
    }

    // Disconnect existing socket if any
    if (socketRef.current) {
      socketRef.current.disconnect();
    }

    const socketUrl = `${SOCKET_URL}${NAMESPACE}`;
    console.log('[NotificationSocket] Connecting to:', socketUrl);

    const socket = io(socketUrl, {
      auth: { token: currentTokenRef.current || effectiveToken },
      transports: ['websocket', 'polling'],
      reconnection: false, // We handle reconnection manually with token refresh
      timeout: 10000,
    });

    socketRef.current = socket;

    // Connection events
    socket.on('connect', () => {
      console.log('[NotificationSocket] Connected');
      setIsConnected(true);
      reconnectAttempts.current = 0;
      callbacksRef.current.onConnect?.();
    });

    socket.on('disconnect', async (reason) => {
      console.log('[NotificationSocket] Disconnected:', reason);
      setIsConnected(false);
      callbacksRef.current.onDisconnect?.();

      // If disconnected due to server disconnect (likely token issue), try to refresh and reconnect
      if (reason === 'io server disconnect' || reason === 'transport close') {
        console.log('[NotificationSocket] Server disconnected, attempting token refresh...');
        
        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++;
          
          // Wait a bit before attempting refresh
          await new Promise(resolve => setTimeout(resolve, 1000 * reconnectAttempts.current));
          
          const refreshed = await refreshTokenAndReconnect();
          if (refreshed) {
            console.log('[NotificationSocket] Token refreshed, reconnecting...');
            connect(currentTokenRef.current || undefined);
          } else {
            console.log('[NotificationSocket] Token refresh failed, not reconnecting');
          }
        }
      }
    });

    socket.on('connect_error', async (error) => {
      console.error('[NotificationSocket] Connection error:', error.message);
      
      // Check if error is due to expired token
      const isTokenError = error.message.includes('jwt expired') || 
                          error.message.includes('invalid token') ||
                          error.message.includes('Invalid token');
      
      if (isTokenError && reconnectAttempts.current < maxReconnectAttempts) {
        reconnectAttempts.current++;
        console.log(`[NotificationSocket] Token error detected, attempt ${reconnectAttempts.current}/${maxReconnectAttempts}`);
        
        // Wait before attempting refresh
        await new Promise(resolve => setTimeout(resolve, 1000 * reconnectAttempts.current));
        
        const refreshed = await refreshTokenAndReconnect();
        if (refreshed) {
          console.log('[NotificationSocket] Token refreshed after error, reconnecting...');
          connect(currentTokenRef.current || undefined);
        } else {
          console.log('[NotificationSocket] Token refresh failed after error');
          callbacksRef.current.onError?.(new Error('Unable to refresh authentication token'));
        }
      } else if (reconnectAttempts.current >= maxReconnectAttempts) {
        console.error('[NotificationSocket] Max reconnection attempts reached');
        callbacksRef.current.onError?.(new Error('Unable to connect to notification server'));
      } else {
        // Non-token error, try regular reconnect
        reconnectAttempts.current++;
        if (reconnectAttempts.current < maxReconnectAttempts) {
          await new Promise(resolve => setTimeout(resolve, 1000 * reconnectAttempts.current));
          connect();
        }
      }
    });

    // Notification events
    socket.on('notification', (notification: AdminNotification) => {
      console.log('[NotificationSocket] New notification:', notification);
      callbacksRef.current.onNotification?.(notification);
    });

    socket.on('unread_count', (data: { count: number }) => {
      console.log('[NotificationSocket] Unread count:', data.count);
      setUnreadCount(data.count);
      callbacksRef.current.onUnreadCountChange?.(data.count);
    });

    return socket;
  }, [enabled, refreshTokenAndReconnect]);

  // Initialize connection
  useEffect(() => {
    if (token && enabled) {
      connect();
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [token, enabled, connect]);

  // Mark notification as read via WebSocket
  const markAsRead = useCallback((id: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('mark_read', { id });
    }
  }, []);

  // Mark all notifications as read via WebSocket
  const markAllAsRead = useCallback(() => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('mark_all_read');
    }
  }, []);

  // Manual disconnect
  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    }
  }, []);

  // Manual reconnect
  const reconnect = useCallback(() => {
    reconnectAttempts.current = 0;
    connect();
  }, [connect]);

  return {
    isConnected,
    unreadCount,
    markAsRead,
    markAllAsRead,
    disconnect,
    reconnect,
  };
};

export default useNotificationSocket;
