import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import {
  PlusIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  CubeIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { productsAPI, transactionsAPI } from '../services/api';

function Transactions() {
  const { isDarkMode } = useTheme();
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    product: '',
    transaction_type: 'purchase',
    quantity: '',
    unit_price: '',
    customer_name: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [transactionsResponse, productsResponse] = await Promise.all([
        transactionsAPI.getAll(),
        productsAPI.getAll(),
      ]);
      setTransactions(transactionsResponse.data.results || []);
      setProducts(productsResponse.data.results || []);
    } catch (err) {
      setError('Failed to load data');
      console.error('Transactions error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = () => {
    setFormData({
      product: '',
      transaction_type: 'purchase',
      quantity: '',
      unit_price: '',
      customer_name: '',
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form data
    const quantity = parseInt(formData.quantity);
    const unitPrice = parseFloat(formData.unit_price);
    
    if (!quantity || quantity <= 0) {
      setError('Quantity must be a positive number');
      return;
    }
    
    if (!unitPrice || unitPrice <= 0) {
      setError('Price must be a positive number');
      return;
    }
    
    // Check stock availability for sales
    if (formData.transaction_type === 'sale') {
      const selectedProduct = products.find(p => p.id === parseInt(formData.product));
      if (selectedProduct && quantity > Math.max(0, selectedProduct.current_stock)) {
        setError(`Insufficient stock! You only have ${Math.max(0, selectedProduct.current_stock)} units available.`);
        return;
      }
    }
    
    try {
      await transactionsAPI.create({
        ...formData,
        date: formData.date + 'T00:00:00Z',
      });
      handleCloseDialog();
      fetchData();
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.response?.data?.detail || 'Failed to create transaction';
      setError(errorMessage);
      console.error('Create transaction error:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: value,
      };
      
      // Update unit price when transaction type changes
      if (name === 'transaction_type' && prev.product) {
        const product = products.find(p => p.id === prev.product);
        if (product) {
          newData.unit_price = value === 'sale' ? product.selling_price : product.purchase_price;
        }
      }
      
      return newData;
    });
  };

  const handleProductChange = (productId) => {
    const product = products.find(p => p.id === productId);
    setFormData(prev => ({
      ...prev,
      product: productId,
      unit_price: product ? (prev.transaction_type === 'sale' ? product.selling_price : product.purchase_price) : '',
    }));
  };

  const filteredTransactions = transactions.filter(transaction =>
    transaction.product_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.notes?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTransactionTypeColor = (type) => {
    return type === 'purchase' ? 'success' : 'danger';
  };

  const getTransactionTypeIcon = (type) => {
    return type === 'purchase' ? ArrowUpIcon : ArrowDownIcon;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className={`mt-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Loading transactions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Stock Transactions</h1>
          <p className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Record purchases and sales to track inventory movement</p>
        </div>
        <button
          onClick={handleOpenDialog}
          className="btn-primary flex items-center mt-4 sm:mt-0"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Transaction
        </button>
      </div>

      {error && (
        <div className={`rounded-lg p-4 ${isDarkMode ? 'bg-red-900/20 border border-red-800' : 'bg-red-50 border border-red-200'}`}>
          <div className="flex">
            <ArrowDownIcon className={`w-5 h-5 mr-2 ${isDarkMode ? 'text-red-400' : 'text-red-500'}`} />
            <p className={`text-sm font-medium ${isDarkMode ? 'text-red-200' : 'text-red-800'}`}>{error}</p>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <button className="btn-secondary flex items-center justify-center">
          <FunnelIcon className="w-5 h-5 mr-2" />
          Filters
        </button>
      </div>

      {/* Transactions List */}
      <div className="space-y-4">
        {filteredTransactions.map((transaction) => {
          const TypeIcon = getTransactionTypeIcon(transaction.transaction_type);
          const typeColor = getTransactionTypeColor(transaction.transaction_type);
          
          return (
            <div key={transaction.id} className="card hover:shadow-md transition-shadow duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-full bg-${typeColor}-50 border border-${typeColor}-200`}>
                    <TypeIcon className={`w-6 h-6 text-${typeColor}-600`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {transaction.product_name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {transaction.transaction_type === 'purchase' ? 'Purchase' : 'Sale'} • {transaction.quantity} units
                      {transaction.customer_name && transaction.transaction_type === 'sale' && (
                        <span className="ml-2 text-primary-600">• Customer: {transaction.customer_name}</span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(transaction.date).toLocaleDateString()} • {transaction.notes || 'No notes'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">
                    ${(transaction.quantity * transaction.unit_price).toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-600">
                    ${transaction.unit_price} per unit
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredTransactions.length === 0 && !loading && (
        <div className="text-center py-12">
          <ArrowUpIcon className={`w-12 h-12 mx-auto mb-4 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
          <h3 className={`text-lg font-medium mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>No transactions found</h3>
          <p className={`mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {searchTerm ? 'Try adjusting your search terms.' : 'Get started by recording your first transaction.'}
          </p>
          {!searchTerm && (
            <button
              onClick={handleOpenDialog}
              className="btn-primary"
            >
              <PlusIcon className="w-5 h-5 mr-2" />
              Record First Transaction
            </button>
          )}
        </div>
      )}

      {/* Add Transaction Modal */}
      {dialogOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={handleCloseDialog}></div>
            
            <div className={`inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle transition-all transform shadow-xl rounded-2xl ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            }`}>
              <div className="flex items-center justify-between mb-6">
                <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Add New Transaction</h3>
                <button
                  onClick={handleCloseDialog}
                  className={`${isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Product
                  </label>
                  <select
                    name="product"
                    value={formData.product}
                    onChange={(e) => handleProductChange(e.target.value)}
                    required
                    className="input-field"
                  >
                    <option value="">Select a product</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} (Stock: {product.current_stock})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Transaction Type
                    </label>
                    <select
                      name="transaction_type"
                      value={formData.transaction_type}
                      onChange={handleInputChange}
                      required
                      className="input-field"
                    >
                      <option value="purchase">Purchase</option>
                      <option value="sale">Sale</option>
                    </select>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Quantity
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleInputChange}
                      required
                      min="1"
                      className="input-field"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Unit Price
                    </label>
                    <input
                      type="number"
                      name="unit_price"
                      value={formData.unit_price}
                      onChange={handleInputChange}
                      required
                      step="0.01"
                      min="0"
                      className="input-field"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Date
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      required
                      className="input-field"
                    />
                  </div>
                </div>

                {formData.transaction_type === 'sale' && (
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Customer Name
                    </label>
                    <input
                      type="text"
                      name="customer_name"
                      value={formData.customer_name}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="Enter customer name (optional)"
                    />
                  </div>
                )}

                <div>
                  <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Notes
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    className="input-field"
                    placeholder="Optional notes about this transaction"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseDialog}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                  >
                    Create Transaction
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

export default Transactions; 