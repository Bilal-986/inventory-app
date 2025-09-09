import React, { useEffect, useState } from 'react';
import { 
  CheckCircleIcon, 
  ExclamationTriangleIcon, 
  InformationCircleIcon,
  XMarkIcon 
} from '@heroicons/react/24/outline';
import { useTheme } from '../context/ThemeContext';

const Notification = ({ 
  type = 'info', 
  title, 
  message, 
  duration = 5000, 
  onClose, 
  show = true 
}) => {
  const { isDarkMode } = useTheme();
  const [isVisible, setIsVisible] = useState(show);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setIsVisible(show);
    if (show) {
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 300);
    }
  }, [show]);

  useEffect(() => {
    if (duration && duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration]);

  const handleClose = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose && onClose();
    }, 300);
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'error':
        return <ExclamationTriangleIcon className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />;
      default:
        return <InformationCircleIcon className="w-5 h-5 text-blue-500" />;
    }
  };

  const getStyles = () => {
    const baseStyles = `fixed top-4 right-4 z-50 max-w-sm w-full transform transition-all duration-300 ease-in-out ${
      isAnimating ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
    }`;

    const typeStyles = {
      success: isDarkMode 
        ? 'bg-green-900/90 border border-green-700 shadow-lg shadow-green-900/20' 
        : 'bg-green-50 border border-green-200 shadow-lg',
      error: isDarkMode 
        ? 'bg-red-900/90 border border-red-700 shadow-lg shadow-red-900/20' 
        : 'bg-red-50 border border-red-200 shadow-lg',
      warning: isDarkMode 
        ? 'bg-yellow-900/90 border border-yellow-700 shadow-lg shadow-yellow-900/20' 
        : 'bg-yellow-50 border border-yellow-200 shadow-lg',
      info: isDarkMode 
        ? 'bg-blue-900/90 border border-blue-700 shadow-lg shadow-blue-900/20' 
        : 'bg-blue-50 border border-blue-200 shadow-lg'
    };

    return `${baseStyles} ${typeStyles[type]} rounded-lg p-4`;
  };

  if (!isVisible) return null;

  return (
    <div className={getStyles()}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          {getIcon()}
        </div>
        <div className="ml-3 flex-1">
          {title && (
            <h4 className={`text-sm font-medium ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              {title}
            </h4>
          )}
          {message && (
            <p className={`text-sm mt-1 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-600'
            }`}>
              {message}
            </p>
          )}
        </div>
        <div className="ml-4 flex-shrink-0">
          <button
            onClick={handleClose}
            className={`inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
              isDarkMode 
                ? 'text-gray-400 hover:text-gray-300 focus:ring-gray-500' 
                : 'text-gray-400 hover:text-gray-600 focus:ring-gray-500'
            }`}
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Notification; 