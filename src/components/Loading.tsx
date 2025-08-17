import React from 'react';
import { Loader2, Activity, MapPin } from 'lucide-react';

interface LoadingProps {
  type?: 'default' | 'map' | 'data' | 'page';
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Loading: React.FC<LoadingProps> = ({ 
  type = 'default', 
  message, 
  size = 'md',
  className = ''
}) => {
  const getIcon = () => {
    switch (type) {
      case 'map':
        return <MapPin className={`animate-pulse ${getSizeClass()}`} />;
      case 'data':
        return <Activity className={`animate-pulse ${getSizeClass()}`} />;
      default:
        return <Loader2 className={`animate-spin ${getSizeClass()}`} />;
    }
  };

  const getSizeClass = () => {
    switch (size) {
      case 'sm':
        return 'w-4 h-4';
      case 'lg':
        return 'w-8 h-8';
      default:
        return 'w-6 h-6';
    }
  };

  const getContainerClass = () => {
    if (type === 'page') {
      return 'min-h-screen flex items-center justify-center';
    }
    return 'flex items-center justify-center p-4';
  };

  const getMessage = () => {
    if (message) return message;
    
    switch (type) {
      case 'map':
        return 'Loading map data...';
      case 'data':
        return 'Loading flood data...';
      case 'page':
        return 'Loading application...';
      default:
        return 'Loading...';
    }
  };

  return (
    <div className={`${getContainerClass()} ${className}`}>
      <div className="text-center">
        <div className="flex justify-center mb-2">
          {getIcon()}
        </div>
        <p className="text-sm text-muted-foreground">{getMessage()}</p>
      </div>
    </div>
  );
};

// Skeleton loader for more complex layouts
export const SkeletonLoader: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse ${className}`}>
    <div className="space-y-3">
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
    </div>
  </div>
);

// Card skeleton for list items
export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="animate-pulse">
        <div className="border rounded-lg p-4">
          <div className="flex items-center space-x-4">
            <div className="rounded-full bg-gray-200 h-10 w-10"></div>
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Map loading overlay
export const MapLoading: React.FC = () => (
  <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-50">
    <div className="text-center">
      <MapPin className="w-8 h-8 animate-pulse text-blue-600 mx-auto mb-2" />
      <p className="text-sm font-medium">Loading map...</p>
      <p className="text-xs text-muted-foreground">Fetching flood risk data</p>
    </div>
  </div>
);

export default Loading;
