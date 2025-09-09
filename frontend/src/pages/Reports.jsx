import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import {
  ChartBarIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { reportsAPI } from '../services/api';

function Reports() {
  const { isDarkMode } = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [dailyReport, setDailyReport] = useState(null);
  const [weeklyReport, setWeeklyReport] = useState(null);

  useEffect(() => {
    fetchReports();
    const interval = setInterval(fetchReports, 30000);
    return () => clearInterval(interval);
  }, [selectedDate, activeTab]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const dateString = selectedDate;
      
      if (activeTab === 0) {
        const response = await reportsAPI.getDaily({ date: dateString });
        setDailyReport(response.data);
      } else {
        const response = await reportsAPI.getWeekly({ end_date: dateString });
        setWeeklyReport(response.data);
      }
    } catch (err) {
      setError('Failed to load reports');
      console.error('Reports error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (newValue) => {
    setActiveTab(newValue);
  };

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className={`mt-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Loading reports...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`rounded-lg p-4 ${isDarkMode ? 'bg-red-900/20 border border-red-800' : 'bg-red-50 border border-red-200'}`}>
        <div className="flex">
          <ExclamationTriangleIcon className={`w-5 h-5 mr-2 ${isDarkMode ? 'text-red-400' : 'text-red-500'}`} />
          <p className={`text-sm font-medium ${isDarkMode ? 'text-red-200' : 'text-red-800'}`}>{error}</p>
        </div>
      </div>
    );
  }

  const renderDailyReport = () => {
    if (!dailyReport) return null;

    const netProfit = dailyReport.transactions.sales.total_value - dailyReport.expenses.total_amount;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Daily Report - {new Date(dailyReport.date).toLocaleDateString()}
          </h2>
          <div className={`flex items-center space-x-2 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            <CalendarIcon className="w-4 h-4" />
            <span>Last updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Purchases</p>
                <p className="stat-value">{dailyReport.transactions.purchases.total_quantity}</p>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  ${dailyReport.transactions.purchases.total_value.toFixed(2)}
                </p>
              </div>
              <div className="p-3 bg-success-50 rounded-full">
                <ArrowTrendingUpIcon className="w-6 h-6 text-success-600" />
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Sales</p>
                <p className="stat-value">{dailyReport.transactions.sales.total_quantity}</p>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  ${dailyReport.transactions.sales.total_value.toFixed(2)}
                </p>
              </div>
              <div className="p-3 bg-primary-50 rounded-full">
                <CurrencyDollarIcon className="w-6 h-6 text-primary-600" />
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Expenses</p>
                <p className="stat-value text-danger-600">
                  ${dailyReport.expenses.total_amount.toFixed(2)}
                </p>
              </div>
              <div className="p-3 bg-danger-50 rounded-full">
                <ArrowTrendingDownIcon className="w-6 h-6 text-danger-600" />
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Net Profit</p>
                <p className={`stat-value ${netProfit >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
                  ${netProfit.toFixed(2)}
                </p>
              </div>
              <div className={`p-3 rounded-full ${netProfit >= 0 ? 'bg-success-50' : 'bg-danger-50'}`}>
                {netProfit >= 0 ? (
                  <ArrowTrendingUpIcon className="w-6 h-6 text-success-600" />
                ) : (
                  <ArrowTrendingDownIcon className="w-6 h-6 text-danger-600" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stock Summary */}
        <div className="card">
          <h3 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Current Stock Levels</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className={isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}>
                <tr>
                  <th className="table-header">Product</th>
                  <th className="table-header text-right">Current Stock</th>
                  <th className="table-header text-right">Stock Value</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDarkMode ? 'bg-gray-900 divide-gray-700' : 'bg-white divide-gray-200'}`}>
                {dailyReport.stock_summary.map((item) => (
                  <tr key={item.id} className={isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}>
                    <td className="table-cell font-medium">{item.name}</td>
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end">
                        {item.current_stock > 0 ? (
                          <CheckCircleIcon className="w-4 h-4 text-success-500 mr-2" />
                        ) : (
                          <ExclamationTriangleIcon className="w-4 h-4 text-danger-500 mr-2" />
                        )}
                        <span className={item.current_stock > 0 ? 'text-success-600' : 'text-danger-600'}>
                          {item.current_stock}
                        </span>
                      </div>
                    </td>
                    <td className="table-cell text-right font-semibold">
                      ${item.value.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderWeeklyReport = () => {
    if (!weeklyReport) return null;

    const netProfit = weeklyReport.summary.sales.total_value - weeklyReport.summary.expenses.total_amount;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Weekly Report - {new Date(weeklyReport.period.start_date).toLocaleDateString()} to {new Date(weeklyReport.period.end_date).toLocaleDateString()}
          </h2>
          <div className={`flex items-center space-x-2 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            <ChartBarIcon className="w-4 h-4" />
            <span>7-day period</span>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Total Purchases</p>
                <p className="stat-value">{weeklyReport.summary.purchases.total_quantity}</p>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  ${weeklyReport.summary.purchases.total_value.toFixed(2)}
                </p>
              </div>
              <div className="p-3 bg-success-50 rounded-full">
                <ArrowTrendingUpIcon className="w-6 h-6 text-success-600" />
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Total Sales</p>
                <p className="stat-value">{weeklyReport.summary.sales.total_quantity}</p>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  ${weeklyReport.summary.sales.total_value.toFixed(2)}
                </p>
              </div>
              <div className="p-3 bg-primary-50 rounded-full">
                <CurrencyDollarIcon className="w-6 h-6 text-primary-600" />
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Total Expenses</p>
                <p className="stat-value text-danger-600">
                  ${weeklyReport.summary.expenses.total_amount.toFixed(2)}
                </p>
              </div>
              <div className="p-3 bg-danger-50 rounded-full">
                <ArrowTrendingDownIcon className="w-6 h-6 text-danger-600" />
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Net Profit</p>
                <p className={`stat-value ${netProfit >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
                  ${netProfit.toFixed(2)}
                </p>
              </div>
              <div className={`p-3 rounded-full ${netProfit >= 0 ? 'bg-success-50' : 'bg-danger-50'}`}>
                {netProfit >= 0 ? (
                  <ArrowTrendingUpIcon className="w-6 h-6 text-success-600" />
                ) : (
                  <ArrowTrendingDownIcon className="w-6 h-6 text-danger-600" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Daily Breakdown */}
        <div className="card">
          <h3 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Daily Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className={isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}>
                <tr>
                  <th className="table-header">Date</th>
                  <th className="table-header text-right">Purchases</th>
                  <th className="table-header text-right">Sales</th>
                  <th className="table-header text-right">Expenses</th>
                  <th className="table-header text-right">Net</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDarkMode ? 'bg-gray-900 divide-gray-700' : 'bg-white divide-gray-200'}`}>
                {weeklyReport.daily_breakdown.map((day) => {
                  const dayNet = day.sales - day.expenses;
                  return (
                    <tr key={day.date} className={isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}>
                      <td className="table-cell">
                        {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                      </td>
                      <td className="table-cell text-right">${day.purchases.toFixed(2)}</td>
                      <td className="table-cell text-right">${day.sales.toFixed(2)}</td>
                      <td className="table-cell text-right text-danger-600">${day.expenses.toFixed(2)}</td>
                      <td className="table-cell text-right">
                        <span className={dayNet >= 0 ? 'text-success-600' : 'text-danger-600'}>
                          ${dayNet.toFixed(2)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Reports</h1>
          <p className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Analyze your inventory performance and financial data</p>
        </div>
        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
          <input
            type="date"
            value={selectedDate}
            onChange={handleDateChange}
            className="input-field"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className={`border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => handleTabChange(0)}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 0
                ? 'border-primary-500 text-primary-600'
                : `border-transparent ${isDarkMode ? 'text-gray-400 hover:text-gray-200 hover:border-gray-600' : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'}`
            }`}
          >
            Daily Report
          </button>
          <button
            onClick={() => handleTabChange(1)}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 1
                ? 'border-primary-500 text-primary-600'
                : `border-transparent ${isDarkMode ? 'text-gray-400 hover:text-gray-200 hover:border-gray-600' : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'}`
            }`}
          >
            Weekly Report
          </button>
        </nav>
      </div>

      {/* Report Content */}
      {activeTab === 0 ? renderDailyReport() : renderWeeklyReport()}
    </div>
  );
}

export default Reports; 