import React from 'react';
import { useTheme } from '../context/ThemeContext';

const Badge = ({ 
  children, 
  variant = 'default',
  size = 'md',
  rounded = false,
  className = '' 
}) => {
  const { isDarkMode } = useTheme();
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base'
  };
  
  const variantClasses = {
    default: isDarkMode 
      ? 'bg-gray-700 text-gray-200 border border-gray-600' 
      : 'bg-gray-100 text-gray-800 border border-gray-300',
    primary: isDarkMode 
      ? 'bg-primary-900 text-primary-200 border border-primary-700' 
      : 'bg-primary-100 text-primary-800 border border-primary-300',
    success: isDarkMode 
      ? 'bg-green-900 text-green-200 border border-green-700' 
      : 'bg-green-100 text-green-800 border border-green-300',
    warning: isDarkMode 
      ? 'bg-yellow-900 text-yellow-200 border border-yellow-700' 
      : 'bg-yellow-100 text-yellow-800 border border-yellow-300',
    danger: isDarkMode 
      ? 'bg-red-900 text-red-200 border border-red-700' 
      : 'bg-red-100 text-red-800 border border-red-300',
    info: isDarkMode 
      ? 'bg-blue-900 text-blue-200 border border-blue-700' 
      : 'bg-blue-100 text-blue-800 border border-blue-300',
    outline: isDarkMode 
      ? 'bg-transparent text-gray-300 border border-gray-600' 
      : 'bg-transparent text-gray-700 border border-gray-400'
  };
  
  const roundedClass = rounded ? 'rounded-full' : 'rounded-md';

  return (
    <span 
      className={`inline-flex items-center font-medium ${sizeClasses[size]} ${variantClasses[variant]} ${roundedClass} transition-all duration-200 hover:scale-105 ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge; 