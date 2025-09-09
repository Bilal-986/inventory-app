import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

const Timeline = ({ 
  events = [], 
  variant = 'default',
  showIcons = true,
  className = '' 
}) => {
  const { isDarkMode } = useTheme();

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircleIcon className="w-4 h-4 text-green-500" />;
      case 'warning':
        return <ExclamationTriangleIcon className="w-4 h-4 text-yellow-500" />;
      case 'error':
        return <ExclamationTriangleIcon className="w-4 h-4 text-red-500" />;
      default:
        return <InformationCircleIcon className="w-4 h-4 text-blue-500" />;
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'compact':
        return {
          container: 'space-y-2',
          item: 'flex items-start space-x-3',
          line: 'w-0.5 bg-gray-300 dark:bg-gray-600 ml-2',
          content: 'flex-1 pb-2'
        };
      case 'detailed':
        return {
          container: 'space-y-6',
          item: 'flex items-start space-x-4',
          line: 'w-1 bg-gray-300 dark:bg-gray-600 ml-2',
          content: 'flex-1 pb-6'
        };
      default:
        return {
          container: 'space-y-4',
          item: 'flex items-start space-x-3',
          line: 'w-0.5 bg-gray-300 dark:bg-gray-600 ml-2',
          content: 'flex-1 pb-4'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className={`${styles.container} ${className}`}>
      {events.map((event, index) => (
        <div key={index} className={styles.item}>
          {/* Icon */}
          {showIcons && (
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
              isDarkMode ? 'bg-gray-800' : 'bg-gray-100'
            }`}>
              {getIcon(event.type)}
            </div>
          )}
          
          {/* Timeline Line */}
          {index < events.length - 1 && (
            <div className={styles.line} />
          )}
          
          {/* Content */}
          <div className={styles.content}>
            <div className={`flex items-center justify-between ${
              variant === 'detailed' ? 'mb-2' : 'mb-1'
            }`}>
              <h4 className={`font-medium ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                {event.title}
              </h4>
              {event.time && (
                <span className={`text-xs ${
                  isDarkMode ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  {event.time}
                </span>
              )}
            </div>
            
            {event.description && (
              <p className={`text-sm ${
                isDarkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>
                {event.description}
              </p>
            )}
            
            {event.meta && (
              <div className={`mt-2 flex flex-wrap gap-2 ${
                variant === 'detailed' ? 'mt-3' : 'mt-2'
              }`}>
                {Object.entries(event.meta).map(([key, value]) => (
                  <span
                    key={key}
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      isDarkMode 
                        ? 'bg-gray-700 text-gray-300' 
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {key}: {value}
                  </span>
                ))}
              </div>
            )}
            
            {event.actions && (
              <div className={`flex space-x-2 ${
                variant === 'detailed' ? 'mt-3' : 'mt-2'
              }`}>
                {event.actions.map((action, actionIndex) => (
                  <button
                    key={actionIndex}
                    onClick={action.onClick}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-200 ${
                      action.variant === 'primary'
                        ? 'bg-primary-600 text-white hover:bg-primary-700'
                        : action.variant === 'secondary'
                        ? isDarkMode
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        : isDarkMode
                          ? 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Timeline; 