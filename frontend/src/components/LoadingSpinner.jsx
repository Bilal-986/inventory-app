import React from 'react';
import { useTheme } from '../context/ThemeContext';

const LoadingSpinner = ({ 
  size = 'md', 
  text = 'Loading...', 
  showText = true,
  className = '' 
}) => {
  const { isDarkMode } = useTheme();

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-lg'
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="relative">
        {/* Outer ring */}
        <div className={`${sizeClasses[size]} rounded-full border-2 ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}></div>
        
        {/* Spinning ring */}
        <div className={`absolute top-0 left-0 ${sizeClasses[size]} rounded-full border-2 border-transparent border-t-primary-600 animate-spin`}></div>
        
        {/* Inner dot for larger sizes */}
        {(size === 'lg' || size === 'xl') && (
          <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-primary-600 rounded-full animate-pulse`}></div>
        )}
        
        {/* Glow effect for larger sizes */}
        {(size === 'lg' || size === 'xl') && (
          <div className={`absolute top-0 left-0 ${sizeClasses[size]} rounded-full bg-primary-600/20 animate-pulse`}></div>
        )}
      </div>
      
      {showText && text && (
        <div className="mt-3 text-center">
          <p className={`${textSizes[size]} font-medium ${
            isDarkMode ? 'text-gray-300' : 'text-gray-600'
          }`}>
            {text}
          </p>
          <div className="flex space-x-1 mt-2 justify-center">
            <div className="w-1 h-1 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-1 h-1 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-1 h-1 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoadingSpinner; 