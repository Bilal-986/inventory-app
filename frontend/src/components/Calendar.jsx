import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { 
  ChevronLeftIcon, 
  ChevronRightIcon,
  CalendarIcon 
} from '@heroicons/react/24/outline';
import Card from './Card';

const Calendar = ({ 
  selectedDate,
  onDateSelect,
  events = [],
  showToday = true,
  className = '' 
}) => {
  const { isDarkMode } = useTheme();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [view, setView] = useState('month'); // month, year

  useEffect(() => {
    if (selectedDate) {
      setCurrentMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth()));
    }
  }, [selectedDate]);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  };

  const isToday = (date) => {
    const today = new Date();
    return date && date.toDateString() === today.toDateString();
  };

  const isSelected = (date) => {
    return selectedDate && date && date.toDateString() === selectedDate.toDateString();
  };

  const hasEvent = (date) => {
    return events.some(event => {
      const eventDate = new Date(event.date);
      return date && date.toDateString() === eventDate.toDateString();
    });
  };

  const getEventCount = (date) => {
    return events.filter(event => {
      const eventDate = new Date(event.date);
      return date && date.toDateString() === eventDate.toDateString();
    }).length;
  };

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth()));
    onDateSelect(today);
  };

  const formatMonth = (date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const days = getDaysInMonth(currentMonth);

  return (
    <div className={`${className}`}>
      <Card variant="default" className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <CalendarIcon className={`w-5 h-5 ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`} />
            <h3 className={`text-lg font-semibold ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              {formatMonth(currentMonth)}
            </h3>
          </div>
          
          <div className="flex items-center space-x-2">
            {showToday && (
              <button
                onClick={goToToday}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-200 ${
                  isDarkMode 
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Today
              </button>
            )}
            
            <button
              onClick={previousMonth}
              className={`p-1 rounded-md transition-colors duration-200 ${
                isDarkMode 
                  ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </button>
            
            <button
              onClick={nextMonth}
              className={`p-1 rounded-md transition-colors duration-200 ${
                isDarkMode 
                  ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {daysOfWeek.map((day) => (
            <div
              key={day}
              className={`text-center text-xs font-medium py-2 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day, index) => (
            <button
              key={index}
              onClick={() => day && onDateSelect(day)}
              disabled={!day}
              className={`relative p-2 text-sm rounded-md transition-all duration-200 ${
                !day 
                  ? 'invisible' 
                  : isSelected(day)
                    ? 'bg-primary-600 text-white font-medium'
                    : isToday(day)
                      ? isDarkMode 
                        ? 'bg-blue-900 text-blue-200 font-medium' 
                        : 'bg-blue-100 text-blue-800 font-medium'
                      : isDarkMode 
                        ? 'text-gray-300 hover:bg-gray-700' 
                        : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {day && day.getDate()}
              
              {/* Event Indicator */}
              {hasEvent(day) && (
                <div className={`absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 rounded-full ${
                  isSelected(day) 
                    ? 'bg-white' 
                    : isDarkMode 
                      ? 'bg-primary-400' 
                      : 'bg-primary-600'
                }`} />
              )}
              
              {/* Event Count Badge */}
              {getEventCount(day) > 1 && (
                <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full text-xs flex items-center justify-center ${
                  isSelected(day)
                    ? 'bg-white text-primary-600'
                    : isDarkMode
                      ? 'bg-primary-600 text-white'
                      : 'bg-primary-600 text-white'
                }`}>
                  {getEventCount(day)}
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Events Legend */}
        {events.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <h4 className={`text-sm font-medium mb-2 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Events
            </h4>
            <div className="space-y-1">
              {events.slice(0, 3).map((event, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    isDarkMode ? 'bg-primary-400' : 'bg-primary-600'
                  }`} />
                  <span className={`text-xs ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    {event.title}
                  </span>
                </div>
              ))}
              {events.length > 3 && (
                <span className={`text-xs ${
                  isDarkMode ? 'text-gray-500' : 'text-gray-500'
                }`}>
                  +{events.length - 3} more events
                </span>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Calendar; 