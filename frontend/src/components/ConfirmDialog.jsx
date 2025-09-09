import React from 'react';
import { ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../context/ThemeContext';

function ConfirmDialog({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = 'Confirm Action', 
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning' // 'warning', 'danger', 'info'
}) {
  const { isDarkMode } = useTheme();

  if (!isOpen) return null;

  const typeStyles = {
    warning: {
      icon: ExclamationTriangleIcon,
      iconColor: isDarkMode ? 'text-yellow-400' : 'text-yellow-500',
      bgColor: isDarkMode ? 'bg-yellow-900/20' : 'bg-yellow-50',
      borderColor: isDarkMode ? 'border-yellow-800' : 'border-yellow-200',
      buttonColor: 'bg-yellow-600 hover:bg-yellow-700'
    },
    danger: {
      icon: ExclamationTriangleIcon,
      iconColor: isDarkMode ? 'text-red-400' : 'text-red-500',
      bgColor: isDarkMode ? 'bg-red-900/20' : 'bg-red-50',
      borderColor: isDarkMode ? 'border-red-800' : 'border-red-200',
      buttonColor: 'bg-red-600 hover:bg-red-700'
    },
    info: {
      icon: ExclamationTriangleIcon,
      iconColor: isDarkMode ? 'text-blue-400' : 'text-blue-500',
      bgColor: isDarkMode ? 'bg-blue-900/20' : 'bg-blue-50',
      borderColor: isDarkMode ? 'border-blue-800' : 'border-blue-200',
      buttonColor: 'bg-blue-600 hover:bg-blue-700'
    }
  };

  const styles = typeStyles[type];
  const IconComponent = styles.icon;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>
        
        <div className={`relative transform overflow-hidden rounded-lg text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg ${styles.bgColor} ${styles.borderColor} border`}>
          <div className={`px-4 pb-4 pt-5 sm:p-6 sm:pb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            <div className="sm:flex sm:items-start">
              <div className={`mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} sm:mx-0 sm:h-10 sm:w-10`}>
                <IconComponent className={`h-6 w-6 ${styles.iconColor}`} />
              </div>
              <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                <h3 className="text-base font-semibold leading-6">
                  {title}
                </h3>
                <div className="mt-2">
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                    {message}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className={`px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <button
              type="button"
              className={`inline-flex w-full justify-center rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm sm:ml-3 sm:w-auto ${styles.buttonColor}`}
              onClick={onConfirm}
            >
              {confirmText}
            </button>
            <button
              type="button"
              className={`mt-3 inline-flex w-full justify-center rounded-md px-3 py-2 text-sm font-semibold shadow-sm sm:mt-0 sm:w-auto ${
                isDarkMode 
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                  : 'bg-white text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50'
              }`}
              onClick={onClose}
            >
              {cancelText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog; 