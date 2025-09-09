import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { MagnifyingGlassIcon, FunnelIcon, XMarkIcon } from '@heroicons/react/24/outline';

const SearchBar = ({ 
  onSearch, 
  placeholder = 'Search...',
  filters = [],
  suggestions = [],
  showFilters = true,
  className = '' 
}) => {
  const { isDarkMode } = useTheme();
  const [query, setQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState({});
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const searchRef = useRef(null);
  const filterRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setShowFilterDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onSearch(query, activeFilters);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, activeFilters, onSearch]);

  const handleFilterChange = (filterKey, value) => {
    setActiveFilters(prev => ({
      ...prev,
      [filterKey]: value
    }));
  };

  const clearFilters = () => {
    setActiveFilters({});
  };

  const hasActiveFilters = Object.values(activeFilters).some(value => value && value !== '');

  return (
    <div className={`relative ${className}`}>
      {/* Search Input */}
      <div ref={searchRef} className="relative">
        <div className={`relative flex items-center rounded-lg border transition-all duration-200 ${
          isDarkMode 
            ? 'bg-gray-800 border-gray-600 focus-within:border-primary-500' 
            : 'bg-white border-gray-300 focus-within:border-primary-500'
        } ${showSuggestions ? 'ring-2 ring-primary-500' : ''}`}>
          
          <MagnifyingGlassIcon className={`w-5 h-5 ml-3 ${
            isDarkMode ? 'text-gray-400' : 'text-gray-500'
          }`} />
          
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            placeholder={placeholder}
            className={`flex-1 px-3 py-2 bg-transparent border-none outline-none text-sm ${
              isDarkMode ? 'text-white placeholder-gray-400' : 'text-gray-900 placeholder-gray-500'
            }`}
          />
          
          {query && (
            <button
              onClick={() => setQuery('')}
              className={`p-1 mr-2 rounded-full hover:bg-gray-200 ${
                isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'
              }`}
            >
              <XMarkIcon className="w-4 h-4 text-gray-500" />
            </button>
          )}
          
          {showFilters && (
            <div ref={filterRef} className="relative">
              <button
                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                className={`p-2 mr-1 rounded-md transition-colors duration-200 ${
                  hasActiveFilters 
                    ? 'bg-primary-100 text-primary-600' 
                    : isDarkMode 
                      ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700' 
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <FunnelIcon className="w-4 h-4" />
              </button>
              
              {/* Filter Dropdown */}
              {showFilterDropdown && (
                <div className={`absolute right-0 top-full mt-1 w-64 rounded-lg shadow-lg border z-50 ${
                  isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}>
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className={`text-sm font-medium ${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                      }`}>
                        Filters
                      </h3>
                      {hasActiveFilters && (
                        <button
                          onClick={clearFilters}
                          className="text-xs text-primary-600 hover:text-primary-700"
                        >
                          Clear all
                        </button>
                      )}
                    </div>
                    
                    {filters.map((filter) => (
                      <div key={filter.key} className="mb-3">
                        <label className={`block text-xs font-medium mb-1 ${
                          isDarkMode ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {filter.label}
                        </label>
                        <select
                          value={activeFilters[filter.key] || ''}
                          onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                          className={`w-full px-2 py-1 text-sm rounded border ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        >
                          <option value="">All</option>
                          {filter.options.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Suggestions Dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className={`absolute top-full left-0 right-0 mt-1 rounded-lg shadow-lg border z-40 ${
            isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => {
                  setQuery(suggestion);
                  setShowSuggestions(false);
                }}
                className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-100 ${
                  isDarkMode 
                    ? 'text-gray-300 hover:bg-gray-700' 
                    : 'text-gray-700 hover:bg-gray-100'
                } ${index === 0 ? 'rounded-t-lg' : ''} ${index === suggestions.length - 1 ? 'rounded-b-lg' : ''}`}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>
      
      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 mt-2">
          {Object.entries(activeFilters).map(([key, value]) => {
            if (!value) return null;
            const filter = filters.find(f => f.key === key);
            const option = filter?.options.find(o => o.value === value);
            return (
              <span
                key={key}
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  isDarkMode 
                    ? 'bg-primary-900 text-primary-200' 
                    : 'bg-primary-100 text-primary-800'
                }`}
              >
                {filter?.label}: {option?.label || value}
                <button
                  onClick={() => handleFilterChange(key, '')}
                  className="ml-1 hover:text-red-500"
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SearchBar; 