import React from 'react';
import { CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../context/ThemeContext';

function SuccessMessage({ message, onClose, className = '' }) {
  const { isDarkMode } = useTheme();

  if (!message) return null;

  return (
    <div className={`rounded-lg p-4 mb-4 ${className} ${
      isDarkMode 
        ? 'bg-green-900/20 border border-green-800 text-green-200' 
        : 'bg-green-50 border border-green-200 text-green-800'
    }`}>
      <div className="flex items-start">
        <CheckCircleIcon className={`w-5 h-5 mr-3 mt-0.5 ${
          isDarkMode ? 'text-green-400' : 'text-green-500'
        }`} />
        <div className="flex-1">
          <p className="text-sm font-medium">{message}</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className={`ml-3 p-1 rounded-md transition-colors ${
              isDarkMode 
                ? 'text-green-400 hover:text-green-300 hover:bg-green-800/30' 
                : 'text-green-500 hover:text-green-700 hover:bg-green-100'
            }`}
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export default SuccessMessage; 