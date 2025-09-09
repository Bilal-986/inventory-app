import React from 'react';
import { ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../context/ThemeContext';

function ErrorMessage({ error, onClose, className = '' }) {
  const { isDarkMode } = useTheme();

  if (!error) return null;

  return (
    <div className={`rounded-lg p-4 mb-4 ${className} ${
      isDarkMode 
        ? 'bg-red-900/20 border border-red-800 text-red-200' 
        : 'bg-red-50 border border-red-200 text-red-800'
    }`}>
      <div className="flex items-start">
        <ExclamationTriangleIcon className={`w-5 h-5 mr-3 mt-0.5 ${
          isDarkMode ? 'text-red-400' : 'text-red-500'
        }`} />
        <div className="flex-1">
          <p className="text-sm font-medium">{error}</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className={`ml-3 p-1 rounded-md transition-colors ${
              isDarkMode 
                ? 'text-red-400 hover:text-red-300 hover:bg-red-800/30' 
                : 'text-red-500 hover:text-red-700 hover:bg-red-100'
            }`}
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export default ErrorMessage; 