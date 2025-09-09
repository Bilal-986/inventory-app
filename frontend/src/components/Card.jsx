import React from 'react';
import { useTheme } from '../context/ThemeContext';

const Card = ({ 
  children, 
  title,
  subtitle,
  header,
  footer,
  variant = 'default',
  size = 'md',
  hoverable = true,
  className = '',
  onClick 
}) => {
  const { isDarkMode } = useTheme();
  
  const sizeClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };
  
  const variantClasses = {
    default: isDarkMode 
      ? 'bg-gray-800 border-gray-700' 
      : 'bg-white border-gray-200',
    primary: isDarkMode 
      ? 'bg-primary-900 border-primary-700' 
      : 'bg-primary-50 border-primary-200',
    success: isDarkMode 
      ? 'bg-green-900 border-green-700' 
      : 'bg-green-50 border-green-200',
    warning: isDarkMode 
      ? 'bg-yellow-900 border-yellow-700' 
      : 'bg-yellow-50 border-yellow-200',
    danger: isDarkMode 
      ? 'bg-red-900 border-red-700' 
      : 'bg-red-50 border-red-200',
    glass: 'glass'
  };
  
  const hoverClasses = hoverable ? 'hover:shadow-lg hover:-translate-y-1' : '';
  const clickableClasses = onClick ? 'cursor-pointer' : '';

  return (
    <div 
      className={`rounded-xl border shadow-sm transition-all duration-300 ${sizeClasses[size]} ${variantClasses[variant]} ${hoverClasses} ${clickableClasses} ${className}`}
      onClick={onClick}
    >
      {/* Header */}
      {(header || title || subtitle) && (
        <div className="mb-4">
          {header && (
            <div className="mb-2">
              {header}
            </div>
          )}
          {title && (
            <h3 className={`text-lg font-semibold ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              {title}
            </h3>
          )}
          {subtitle && (
            <p className={`text-sm mt-1 ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              {subtitle}
            </p>
          )}
        </div>
      )}
      
      {/* Content */}
      <div className={title || subtitle ? '' : 'mb-4'}>
        {children}
      </div>
      
      {/* Footer */}
      {footer && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card; 