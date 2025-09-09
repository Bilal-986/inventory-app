import React from 'react';
import { useTheme } from '../context/ThemeContext';

const ProgressBar = ({ 
  progress, 
  total = 100, 
  size = 'md',
  showLabel = true,
  showPercentage = true,
  color = 'primary',
  animated = true,
  className = '' 
}) => {
  const { isDarkMode } = useTheme();
  
  const percentage = Math.min(Math.max((progress / total) * 100, 0), 100);
  
  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
    xl: 'h-4'
  };
  
  const colorClasses = {
    primary: isDarkMode ? 'bg-primary-500' : 'bg-primary-600',
    success: isDarkMode ? 'bg-green-500' : 'bg-green-600',
    warning: isDarkMode ? 'bg-yellow-500' : 'bg-yellow-600',
    danger: isDarkMode ? 'bg-red-500' : 'bg-red-600',
    info: isDarkMode ? 'bg-blue-500' : 'bg-blue-600'
  };
  
  const bgColorClasses = {
    primary: isDarkMode ? 'bg-gray-700' : 'bg-gray-200',
    success: isDarkMode ? 'bg-gray-700' : 'bg-gray-200',
    warning: isDarkMode ? 'bg-gray-700' : 'bg-gray-200',
    danger: isDarkMode ? 'bg-gray-700' : 'bg-gray-200',
    info: isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
  };

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center mb-2">
          <span className={`text-sm font-medium ${
            isDarkMode ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Progress
          </span>
          {showPercentage && (
            <span className={`text-sm font-medium ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      
      <div className={`w-full ${sizeClasses[size]} rounded-full ${bgColorClasses[color]} overflow-hidden`}>
        <div 
          className={`${sizeClasses[size]} ${colorClasses[color]} rounded-full transition-all duration-500 ease-out ${
            animated ? 'animate-pulse-slow' : ''
          }`}
          style={{ 
            width: `${percentage}%`,
            transition: 'width 0.5s ease-out'
          }}
        />
      </div>
      
      {!showLabel && showPercentage && (
        <div className="text-right mt-1">
          <span className={`text-xs font-medium ${
            isDarkMode ? 'text-gray-400' : 'text-gray-500'
          }`}>
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  );
};

export default ProgressBar; 