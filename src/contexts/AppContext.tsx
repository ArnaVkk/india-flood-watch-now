import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { useAuth } from '@/hooks/useAuth';
import { realTimeService } from '@/services/realTimeService';
import { notificationService } from '@/services/notificationService';

// App State Interface
interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  notifications: Notification[];
  alerts: Alert[];
  preferences: UserPreferences;
  connectionStatus: 'online' | 'offline' | 'reconnecting';
  errors: AppError[];
}

interface Notification {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

interface Alert {
  id: string;
  type: 'flood_warning' | 'heavy_rain' | 'evacuation' | 'emergency';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  location: string;
  timestamp: Date;
  isActive: boolean;
}

interface UserPreferences {
  language: string;
  theme: 'light' | 'dark' | 'system';
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
    emergencyOnly: boolean;
  };
  location: {
    state?: string;
    city?: string;
    coordinates?: [number, number];
  };
}

interface AppError {
  id: string;
  type: 'network' | 'auth' | 'validation' | 'api' | 'unknown';
  message: string;
  timestamp: Date;
  context?: any;
}

// Action Types
type AppAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'REMOVE_NOTIFICATION'; payload: string }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'ADD_ALERT'; payload: Alert }
  | { type: 'REMOVE_ALERT'; payload: string }
  | { type: 'UPDATE_PREFERENCES'; payload: Partial<UserPreferences> }
  | { type: 'SET_CONNECTION_STATUS'; payload: 'online' | 'offline' | 'reconnecting' }
  | { type: 'ADD_ERROR'; payload: AppError }
  | { type: 'REMOVE_ERROR'; payload: string }
  | { type: 'CLEAR_ERRORS' };

// Initial State
const initialState: AppState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  notifications: [],
  alerts: [],
  preferences: {
    language: 'en',
    theme: 'system',
    notifications: {
      email: true,
      push: true,
      sms: false,
      emergencyOnly: false,
    },
    location: {},
  },
  connectionStatus: 'online',
  errors: [],
};

// Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications].slice(0, 50), // Keep last 50
      };

    case 'REMOVE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload),
      };

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(n =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };

    case 'ADD_ALERT':
      return {
        ...state,
        alerts: [action.payload, ...state.alerts.filter(a => a.id !== action.payload.id)],
      };

    case 'REMOVE_ALERT':
      return {
        ...state,
        alerts: state.alerts.filter(a => a.id !== action.payload),
      };

    case 'UPDATE_PREFERENCES':
      return {
        ...state,
        preferences: {
          ...state.preferences,
          ...action.payload,
        },
      };

    case 'SET_CONNECTION_STATUS':
      return {
        ...state,
        connectionStatus: action.payload,
      };

    case 'ADD_ERROR':
      return {
        ...state,
        errors: [action.payload, ...state.errors].slice(0, 10), // Keep last 10 errors
      };

    case 'REMOVE_ERROR':
      return {
        ...state,
        errors: state.errors.filter(e => e.id !== action.payload),
      };

    case 'CLEAR_ERRORS':
      return {
        ...state,
        errors: [],
      };

    default:
      return state;
  }
};

// Context
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  actions: {
    addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
    removeNotification: (id: string) => void;
    markNotificationRead: (id: string) => void;
    addAlert: (alert: Omit<Alert, 'id' | 'timestamp'>) => void;
    removeAlert: (id: string) => void;
    updatePreferences: (preferences: Partial<UserPreferences>) => void;
    addError: (error: Omit<AppError, 'id' | 'timestamp'>) => void;
    removeError: (id: string) => void;
    clearErrors: () => void;
  };
} | null>(null);

// Provider Component
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { user, loading } = useAuth();

  // Sync auth state
  useEffect(() => {
    dispatch({ type: 'SET_USER', payload: user });
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, [user, loading]);

  // Initialize real-time services
  useEffect(() => {
    if (user) {
      // Subscribe to real-time alerts
      const unsubscribeAlerts = realTimeService.subscribeToAlerts((alert) => {
        actions.addAlert({
          type: alert.alert_type as any,
          severity: alert.severity as any,
          title: alert.title,
          description: alert.description,
          location: alert.location || 'Unknown',
          isActive: alert.is_active,
        });

        // Also create a notification for the alert
        actions.addNotification({
          type: alert.severity === 'critical' ? 'error' : 'warning',
          title: `New Alert: ${alert.title}`,
          message: alert.description,
          read: false,
        });
      });

      // Subscribe to flood reports
      const unsubscribeReports = realTimeService.subscribeToFloodReports((report) => {
        actions.addNotification({
          type: 'info',
          title: 'New Flood Report',
          message: `Flood reported in ${report.location_description}`,
          read: false,
        });
      });

      return () => {
        unsubscribeAlerts();
        unsubscribeReports();
      };
    }
  }, [user]);

  // Initialize notification service
  useEffect(() => {
    if (user && state.preferences.notifications.push) {
      notificationService.requestPermission().then((granted) => {
        if (!granted) {
          actions.addNotification({
            type: 'warning',
            title: 'Push Notifications',
            message: 'Enable push notifications to receive flood alerts',
            read: false,
          });
        }
      });
    }
  }, [user, state.preferences.notifications.push]);

  // Monitor connection status
  useEffect(() => {
    const handleOnline = () => dispatch({ type: 'SET_CONNECTION_STATUS', payload: 'online' });
    const handleOffline = () => dispatch({ type: 'SET_CONNECTION_STATUS', payload: 'offline' });

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-remove old notifications
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      state.notifications.forEach((notification) => {
        const age = now - notification.timestamp.getTime();
        const maxAge = notification.type === 'error' ? 300000 : 60000; // 5 mins for errors, 1 min for others
        
        if (age > maxAge && notification.read) {
          actions.removeNotification(notification.id);
        }
      });
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [state.notifications]);

  // Action creators
  const actions = {
    addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => {
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: {
          ...notification,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          timestamp: new Date(),
        },
      });
    },

    removeNotification: (id: string) => {
      dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
    },

    markNotificationRead: (id: string) => {
      dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id });
    },

    addAlert: (alert: Omit<Alert, 'id' | 'timestamp'>) => {
      dispatch({
        type: 'ADD_ALERT',
        payload: {
          ...alert,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          timestamp: new Date(),
        },
      });
    },

    removeAlert: (id: string) => {
      dispatch({ type: 'REMOVE_ALERT', payload: id });
    },

    updatePreferences: (preferences: Partial<UserPreferences>) => {
      dispatch({ type: 'UPDATE_PREFERENCES', payload: preferences });
    },

    addError: (error: Omit<AppError, 'id' | 'timestamp'>) => {
      dispatch({
        type: 'ADD_ERROR',
        payload: {
          ...error,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          timestamp: new Date(),
        },
      });
    },

    removeError: (id: string) => {
      dispatch({ type: 'REMOVE_ERROR', payload: id });
    },

    clearErrors: () => {
      dispatch({ type: 'CLEAR_ERRORS' });
    },
  };

  const value = {
    state,
    dispatch,
    actions,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// Custom hook to use the app context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

// Type exports
export type { AppState, Notification, Alert, UserPreferences, AppError };
