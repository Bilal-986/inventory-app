import React from 'react';
import { useTheme } from '../context/ThemeContext';

const EmptyState = ({ 
  icon: Icon,
  title = 'No data found',
  description = 'There are no items to display at the moment.',
  action,
  className = '' 
}) => {
  const { isDarkMode } = useTheme();

  return (
    <div className={`flex flex-col items-center justify-center py-12 ${className}`}>
      {/* Icon */}
      <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
        isDarkMode ? 'bg-gray-800' : 'bg-gray-100'
      }`}>
        <Icon className={`w-8 h-8 ${
          isDarkMode ? 'text-gray-400' : 'text-gray-500'
        }`} />
      </div>
      
      {/* Title */}
      <h3 className={`text-lg font-medium mb-2 ${
        isDarkMode ? 'text-white' : 'text-gray-900'
      }`}>
        {title}
      </h3>
      
      {/* Description */}
      <p className={`text-sm text-center max-w-md mb-6 ${
        isDarkMode ? 'text-gray-400' : 'text-gray-600'
      }`}>
        {description}
      </p>
      
      {/* Action Button */}
      {action && (
        <button
          onClick={action.onClick}
          className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
            action.variant === 'primary'
              ? 'bg-primary-600 text-white hover:bg-primary-700 hover:shadow-lg hover:-translate-y-0.5'
              : isDarkMode
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {action.label}
        </button>
      )}
      
      {/* Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className={`absolute -top-4 -right-4 w-24 h-24 rounded-full opacity-10 ${
          isDarkMode ? 'bg-primary-600' : 'bg-primary-400'
        }`}></div>
        <div className={`absolute -bottom-4 -left-4 w-16 h-16 rounded-full opacity-10 ${
          isDarkMode ? 'bg-primary-600' : 'bg-primary-400'
        }`}></div>
      </div>
    </div>
  );
};

export default EmptyState; 