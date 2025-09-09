import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import {
  CubeIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowsRightLeftIcon,
  BanknotesIcon,
  PlusIcon,
  MinusIcon,
  PencilIcon,
  XMarkIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import { productsAPI, transactionsAPI, expensesAPI, reportsAPI } from '../services/api';
import Card from '../components/Card';
import Badge from '../components/Badge';
import ProgressBar from '../components/ProgressBar';
import Chart from '../components/Chart';
import SearchBar from '../components/SearchBar';
import Calendar from '../components/Calendar';
import Timeline from '../components/Timeline';

function Dashboard() {
  const { isDarkMode } = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalStock: 0,
    totalValue: 0,
    todaySales: 0,
    todayExpenses: 0,
    lowStockProducts: 0,
  });
  const [products, setProducts] = useState([]);
  const [showLowStockModal, setShowLowStockModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalType, setModalType] = useState(''); // 'sell', 'purchase', 'edit'
  const [formData, setFormData] = useState({
    quantity: '',
    price: '',
    customerName: '',
    name: '',
    description: '',
    purchase_price: '',
    selling_price: '',
  });

  // Sample data for new components
  const chartData = [
    { name: 'Mon', value: 12 },
    { name: 'Tue', value: 19 },
    { name: 'Wed', value: 15 },
    { name: 'Thu', value: 25 },
    { name: 'Fri', value: 22 },
    { name: 'Sat', value: 18 },
    { name: 'Sun', value: 14 }
  ];

  const timelineEvents = [
    {
      type: 'success',
      title: 'New product added',
      description: 'Premium Widget has been added to inventory',
      time: '2 minutes ago',
      meta: { 'Product': 'Premium Widget', 'Stock': '50 units' }
    },
    {
      type: 'info',
      title: 'Sale recorded',
      description: '5 units of Basic Item sold to John Doe',
      time: '15 minutes ago',
      meta: { 'Customer': 'John Doe', 'Amount': '$75.00' }
    },
    {
      type: 'warning',
      title: 'Low stock alert',
      description: 'Popular Product is running low on stock',
      time: '1 hour ago',
      meta: { 'Current Stock': '8 units', 'Threshold': '10 units' }
    }
  ];

  const calendarEvents = [
    { date: new Date(), title: 'Inventory Review' },
    { date: new Date(Date.now() + 86400000), title: 'Supplier Meeting' },
    { date: new Date(Date.now() + 172800000), title: 'Monthly Report' }
  ];

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().split('T')[0];
      
      const [productsRes, transactions, expenses] = await Promise.all([
        productsAPI.getAll(),
        transactionsAPI.getSummary({ date_from: today, date_to: today }),
        expensesAPI.getDailyTotals({ date_from: today, date_to: today }),
      ]);

      const productsData = productsRes.data.results || [];
      setProducts(productsData);

      const totalStock = productsData.reduce((sum, product) => sum + Math.max(0, product.current_stock), 0);
      const totalValue = productsData.reduce((sum, product) => sum + (Math.max(0, product.current_stock) * product.purchase_price), 0);
      const lowStockProducts = productsData.filter(product => Math.max(0, product.current_stock) < 10).length;

      setStats({
        totalProducts: productsData.length,
        totalStock,
        totalValue,
        todaySales: transactions.data.sales?.total_value || 0,
        todayExpenses: expenses.data[0]?.total_amount || 0,
        lowStockProducts,
      });
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLowStockClick = () => {
    setShowLowStockModal(true);
  };

  const handleProductAction = (product, action) => {
    setSelectedProduct(product);
    setModalType(action);
    setFormData({
      quantity: '',
      price: action === 'sell' ? product.selling_price : action === 'purchase' ? product.purchase_price : '',
      customerName: '',
      name: product.name,
      description: product.description,
      purchase_price: product.purchase_price,
      selling_price: product.selling_price,
    });
    setShowProductModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Validate form data
      const quantity = parseInt(formData.quantity);
      const unitPrice = parseFloat(formData.price);
      
      if (!quantity || quantity <= 0) {
        setError('Quantity must be a positive number');
        return;
      }
      
      if (!unitPrice || unitPrice <= 0) {
        setError('Price must be a positive number');
        return;
      }
      
      // Check stock availability for sales
      if (modalType === 'sell' && quantity > Math.max(0, selectedProduct.current_stock)) {
        setError(`Insufficient stock! You only have ${Math.max(0, selectedProduct.current_stock)} units available.`);
        return;
      }
      
      if (modalType === 'sell') {
        const transactionData = {
          product: selectedProduct.id,
          transaction_type: 'sale',
          quantity: quantity,
          unit_price: unitPrice,
          ...(formData.customerName && { customer_name: formData.customerName }),
        };
        console.log('Sending sell transaction data:', transactionData);
        await transactionsAPI.create(transactionData);
      } else if (modalType === 'purchase') {
        const transactionData = {
          product: selectedProduct.id,
          transaction_type: 'purchase',
          quantity: quantity,
          unit_price: unitPrice,
        };
        console.log('Sending purchase transaction data:', transactionData);
        await transactionsAPI.create(transactionData);
      } else if (modalType === 'edit') {
        await productsAPI.update(selectedProduct.id, {
          name: formData.name,
          description: formData.description,
          purchase_price: parseFloat(formData.purchase_price),
          selling_price: parseFloat(formData.selling_price),
        });
      }
      
              setShowProductModal(false);
        setSelectedProduct(null);
        setModalType('');
        setError(''); // Clear any previous errors
        setSuccessMessage(`${modalType === 'sell' ? 'Product sold' : modalType === 'purchase' ? 'Product purchased' : 'Product updated'} successfully!`);
        fetchDashboardData();
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Action error details:', err.response?.data || err.message);
      const errorMessage = err.response?.data?.error || err.response?.data?.detail || 'Failed to process action';
      setError(errorMessage);
      console.error('Action error:', err);
    }
  };

  const getTodayStats = (productId) => {
    const today = new Date().toISOString().split('T')[0];
    // This would need to be implemented with actual transaction data
    return { purchases: 0, sales: 0 };
  };

  const lowStockProducts = products.filter(product => Math.max(0, product.current_stock) < 10);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: CubeIcon,
      color: 'primary',
      change: '+2 this week',
      changeType: 'positive',
    },
    {
      title: 'Total Stock',
      value: stats.totalStock,
      icon: ArrowTrendingUpIcon,
      color: 'success',
      change: '+15 today',
      changeType: 'positive',
    },
    {
      title: 'Stock Value',
      value: `$${stats.totalValue.toFixed(2)}`,
      icon: CurrencyDollarIcon,
      color: 'warning',
      change: '+$1,234',
      changeType: 'positive',
    },
    {
      title: "Today's Sales",
      value: `$${stats.todaySales.toFixed(2)}`,
      icon: ArrowTrendingUpIcon,
      color: 'success',
      change: '+12%',
      changeType: 'positive',
    },
    {
      title: "Today's Expenses",
      value: `$${stats.todayExpenses.toFixed(2)}`,
      icon: ArrowTrendingDownIcon,
      color: 'danger',
      change: '-8%',
      changeType: 'negative',
    },
    {
      title: 'Low Stock Items',
      value: stats.lowStockProducts,
      icon: ExclamationTriangleIcon,
      color: 'warning',
      change: 'Needs attention',
      changeType: 'warning',
      clickable: true,
      onClick: handleLowStockClick,
    },
  ];

  const getColorClasses = (color) => {
    const colors = {
      primary: 'bg-primary-50 text-primary-600 border-primary-200',
      success: 'bg-success-50 text-success-600 border-success-200',
      warning: 'bg-warning-50 text-warning-600 border-warning-200',
      danger: 'bg-danger-50 text-danger-600 border-danger-200',
    };
    return colors[color] || colors.primary;
  };

  const getChangeColor = (type) => {
    return type === 'positive' ? 'text-success-600' : type === 'negative' ? 'text-danger-600' : 'text-warning-600';
  };

  return (
    <div className="space-y-6">
      {/* Welcome Message */}
      <div className={`rounded-xl p-6 ${isDarkMode ? 'bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-800/30' : 'bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200'}`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Welcome back! 👋
            </h1>
            <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Here's what's happening with your inventory today
            </p>
          </div>
          <div className={`text-right ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            <div className="text-sm font-medium">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
            <div className="text-xs opacity-75">
              {new Date().toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Error and Success Messages */}
      {error && (
        <div className={`rounded-lg p-4 ${isDarkMode ? 'bg-red-900/20 border border-red-800' : 'bg-red-50 border border-red-200'}`}>
          <div className="flex items-center">
            <ExclamationTriangleIcon className={`w-5 h-5 mr-3 ${isDarkMode ? 'text-red-400' : 'text-red-500'}`} />
            <p className={`text-sm font-medium ${isDarkMode ? 'text-red-200' : 'text-red-800'}`}>{error}</p>
            <button
              onClick={() => setError('')}
              className={`ml-auto p-1 rounded-md ${isDarkMode ? 'text-red-400 hover:text-red-300' : 'text-red-500 hover:text-red-700'}`}
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {successMessage && (
        <div className={`rounded-lg p-4 ${isDarkMode ? 'bg-green-900/20 border border-green-800' : 'bg-green-50 border border-green-200'}`}>
          <div className="flex items-center">
            <CheckCircleIcon className={`w-5 h-5 mr-3 ${isDarkMode ? 'text-green-400' : 'text-green-500'}`} />
            <p className={`text-sm font-medium ${isDarkMode ? 'text-green-200' : 'text-green-800'}`}>{successMessage}</p>
            <button
              onClick={() => setSuccessMessage('')}
              className={`ml-auto p-1 rounded-md ${isDarkMode ? 'text-green-400 hover:text-green-300' : 'text-green-500 hover:text-green-700'}`}
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Dashboard</h1>
          <p className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Welcome back! Here's what's happening with your inventory today.</p>
        </div>
        <div className={`flex items-center space-x-2 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          <ClockIcon className="w-4 h-4" />
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div 
              key={index} 
              className="animate-fade-in-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <Card
                variant="default"
                hoverable={true}
                onClick={card.onClick}
                className={card.clickable ? 'cursor-pointer' : ''}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="stat-label">{card.title}</p>
                    <p className="stat-value mt-2">{card.value}</p>
                    <div className="flex items-center mt-2">
                      <Badge 
                        variant={card.changeType === 'positive' ? 'success' : card.changeType === 'negative' ? 'danger' : 'warning'}
                        size="sm"
                        rounded={true}
                      >
                        {card.change}
                      </Badge>
                    </div>
                  </div>
                  <div className={`p-3 rounded-full border ${getColorClasses(card.color)} ml-4 group-hover:scale-110 transition-transform duration-200`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
              </Card>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          title="Quick Actions"
          variant="primary"
          className="animate-slide-in-left"
        >
          <div className="space-y-3">
            <button className="w-full btn-primary flex items-center justify-center">
              <CubeIcon className="w-5 h-5 mr-2" />
              Add New Product
            </button>
            <button className="w-full btn-secondary flex items-center justify-center">
              <ArrowsRightLeftIcon className="w-5 h-5 mr-2" />
              Record Transaction
            </button>
            <button className="w-full btn-secondary flex items-center justify-center">
              <BanknotesIcon className="w-5 h-5 mr-2" />
              Add Expense
            </button>
          </div>
        </Card>

        <Card
          title="System Status"
          variant="success"
          className="animate-slide-in-right"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Backend API</span>
              <div className="flex items-center">
                <CheckCircleIcon className="w-5 h-5 text-success-500 mr-2" />
                <Badge variant="success" size="sm">Online</Badge>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Database</span>
              <div className="flex items-center">
                <CheckCircleIcon className="w-5 h-5 text-success-500 mr-2" />
                <Badge variant="success" size="sm">Connected</Badge>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Real-time Updates</span>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-success-400 rounded-full animate-pulse mr-2"></div>
                <Badge variant="success" size="sm">Active</Badge>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          title="Weekly Sales Trend"
          variant="default"
          className="animate-fade-in-up"
          style={{ animationDelay: '600ms' }}
        >
          <Chart 
            data={chartData} 
            height={200} 
            animate={true}
            className="mt-4"
          />
        </Card>

        <Card
          title="Activity Timeline"
          variant="default"
          className="animate-fade-in-up"
          style={{ animationDelay: '700ms' }}
        >
          <Timeline 
            events={timelineEvents} 
            variant="compact"
            className="mt-4"
          />
        </Card>
      </div>

      {/* Calendar and Search Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card
            title="Recent Activity"
            variant="default"
            className="animate-fade-in-up"
            style={{ animationDelay: '800ms' }}
          >
            <div className="space-y-3">
              <div className={`flex items-center p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className="w-2 h-2 bg-success-400 rounded-full mr-3"></div>
                <div className="flex-1">
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>New product added: "Premium Widget"</p>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>2 minutes ago</p>
                </div>
              </div>
              <div className={`flex items-center p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className="w-2 h-2 bg-primary-400 rounded-full mr-3"></div>
                <div className="flex-1">
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Sale recorded: 5 units of "Basic Item"</p>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>15 minutes ago</p>
                </div>
              </div>
              <div className={`flex items-center p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className="w-2 h-2 bg-warning-400 rounded-full mr-3"></div>
                <div className="flex-1">
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Low stock alert: "Popular Product"</p>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>1 hour ago</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div>
          <Calendar
            selectedDate={new Date()}
            onDateSelect={(date) => console.log('Selected date:', date)}
            events={calendarEvents}
            className="animate-fade-in-up"
            style={{ animationDelay: '900ms' }}
          />
        </div>
      </div>

      {/* Low Stock Items Modal */}
      {showLowStockModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" onClick={() => {
              setShowLowStockModal(false);
              setError(''); // Clear any previous errors
            }}>
              <div className={`absolute inset-0 opacity-75 ${isDarkMode ? 'bg-black' : 'bg-gray-500'}`}></div>
            </div>

            <div className={`inline-block align-bottom rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            }`}>
              <div className={`px-4 pt-5 pb-4 sm:p-6 sm:pb-4 ${
                isDarkMode ? 'bg-gray-800' : 'bg-white'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Low Stock Items</h3>
                  <button
                    onClick={() => {
                      setShowLowStockModal(false);
                      setError(''); // Clear any previous errors
                    }}
                    className={`${isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="table-header">Product Name</th>
                        <th className="table-header">Current Stock</th>
                        <th className="table-header text-right">Purchase Price</th>
                        <th className="table-header text-right">Selling Price</th>
                        <th className="table-header text-center">Today's Activity</th>
                        <th className="table-header">Actions</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${isDarkMode ? 'bg-gray-800 divide-gray-700' : 'bg-white divide-gray-200'}`}>
                      {lowStockProducts.map((product) => {
                        const todayStats = getTodayStats(product.id);
                        return (
                          <tr key={product.id} className={isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                            <td className="table-cell">
                              <div className="flex items-center">
                                <button
                                  onClick={() => handleProductAction(product, 'view')}
                                  className="font-medium text-primary-600 hover:text-primary-800"
                                >
                                  {product.name}
                                </button>
                              </div>
                              <p className="text-sm text-gray-500">{product.description}</p>
                            </td>
                            <td className="table-cell">
                                                          <span className={`font-semibold ${product.current_stock < 5 ? 'text-danger-600' : 'text-warning-600'}`}>
                              {Math.max(0, product.current_stock)}
                            </span>
                            </td>
                            <td className="table-cell text-right">${product.purchase_price}</td>
                            <td className="table-cell text-right">${product.selling_price}</td>
                            <td className="table-cell text-center">
                              <div className="text-xs">
                                <div className="text-success-600">+{todayStats.purchases} purchased</div>
                                <div className="text-danger-600">-{todayStats.sales} sold</div>
                              </div>
                            </td>
                            <td className="table-cell">
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => handleProductAction(product, 'sell')}
                                  disabled={product.current_stock <= 0}
                                  className={`p-1 ${
                                    product.current_stock <= 0
                                      ? 'text-gray-500 cursor-not-allowed'
                                      : 'text-gray-400 hover:text-success-600'
                                  }`}
                                  title={product.current_stock <= 0 ? 'Out of stock' : 'Sell product'}
                                >
                                  <MinusIcon className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleProductAction(product, 'purchase')}
                                  className="p-1 text-gray-400 hover:text-primary-600"
                                  title="Purchase"
                                >
                                  <PlusIcon className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleProductAction(product, 'edit')}
                                  className="p-1 text-gray-400 hover:text-warning-600"
                                  title="Edit"
                                >
                                  <PencilIcon className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Action Modal */}
      {showProductModal && selectedProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" onClick={() => {
              setShowProductModal(false);
              setError(''); // Clear any previous errors
            }}>
              <div className={`absolute inset-0 opacity-75 ${isDarkMode ? 'bg-black' : 'bg-gray-500'}`}></div>
            </div>

            <div className={`inline-block align-bottom rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            }`}>
              <form onSubmit={handleSubmit}>
                <div className={`px-4 pt-5 pb-4 sm:p-6 sm:pb-4 ${
                  isDarkMode ? 'bg-gray-800' : 'bg-white'
                }`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {modalType === 'sell' ? 'Sell Product' : 
                       modalType === 'purchase' ? 'Purchase Product' : 'Edit Product'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProductModal(false);
                        setError(''); // Clear any previous errors
                      }}
                      className={`${isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      <XMarkIcon className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {modalType === 'edit' ? (
                      <>
                        <div>
                          <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Product Name *</label>
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            required
                            className="input-field"
                          />
                        </div>
                        <div>
                          <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Description</label>
                          <textarea
                            name="description"
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            rows="3"
                            className="input-field"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Purchase Price *</label>
                            <input
                              type="number"
                              name="purchase_price"
                              value={formData.purchase_price}
                              onChange={(e) => setFormData({...formData, purchase_price: e.target.value})}
                              required
                              min="0"
                              step="0.01"
                              className="input-field"
                            />
                          </div>
                          <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Selling Price *</label>
                            <input
                              type="number"
                              name="selling_price"
                              value={formData.selling_price}
                              onChange={(e) => setFormData({...formData, selling_price: e.target.value})}
                              required
                              min="0"
                              step="0.01"
                              className="input-field"
                            />
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                                                  <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                            <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{selectedProduct.name}</h4>
                            <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{selectedProduct.description}</p>
                            <div className="mt-2 text-sm">
                              <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>Current Stock: </span>
                              <span className={`font-semibold ${selectedProduct.current_stock <= 0 ? 'text-danger-600' : selectedProduct.current_stock < 10 ? 'text-warning-600' : 'text-success-600'}`}>
                                {Math.max(0, selectedProduct.current_stock)}
                              </span>
                              {modalType === 'sell' && selectedProduct.current_stock <= 0 && (
                                <span className="ml-2 text-danger-600 text-xs">(Out of Stock)</span>
                              )}
                              {modalType === 'sell' && selectedProduct.current_stock > 0 && selectedProduct.current_stock < 10 && (
                                <span className="ml-2 text-warning-600 text-xs">(Low Stock)</span>
                              )}
                            </div>
                          </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Quantity *</label>
                            <input
                              type="number"
                              name="quantity"
                              value={formData.quantity}
                              onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                              required
                              min="1"
                              max={modalType === 'sell' ? Math.max(0, selectedProduct.current_stock) : undefined}
                              className="input-field"
                            />
                          </div>
                          <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Price per Unit *</label>
                            <input
                              type="number"
                              name="price"
                              value={formData.price}
                              onChange={(e) => setFormData({...formData, price: e.target.value})}
                              required
                              min="0"
                              step="0.01"
                              className="input-field"
                            />
                          </div>
                        </div>

                        {modalType === 'sell' && (
                          <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Customer Name</label>
                            <input
                              type="text"
                              name="customerName"
                              value={formData.customerName}
                              onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                              placeholder="Enter customer name (optional)"
                              className="input-field"
                            />
                          </div>
                        )}

                        {formData.quantity && formData.price && (
                          <div className="bg-primary-50 p-3 rounded-lg">
                            <p className="text-sm text-primary-800">
                              Total: ${(parseFloat(formData.quantity) * parseFloat(formData.price)).toFixed(2)}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="btn-primary w-full sm:w-auto sm:ml-3"
                  >
                    {modalType === 'sell' ? 'Sell Product' : 
                     modalType === 'purchase' ? 'Purchase Product' : 'Update Product'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProductModal(false);
                      setError(''); // Clear any previous errors
                    }}
                    className="btn-secondary w-full sm:w-auto mt-3 sm:mt-0"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard; 