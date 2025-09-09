import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  CubeIcon,
  XMarkIcon,
  MinusIcon,
  CurrencyDollarIcon,
} from '@heroicons/react/24/outline';
import { productsAPI, transactionsAPI } from '../services/api';
import SearchBar from '../components/SearchBar';

function Products() {
  const { isDarkMode } = useTheme();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    purchase_price: '',
    selling_price: '',
  });
  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [actionType, setActionType] = useState(''); // 'sell', 'purchase'
  const [actionFormData, setActionFormData] = useState({
    quantity: '',
    price: '',
    customerName: '',
  });

  useEffect(() => {
    fetchProducts();
    const interval = setInterval(fetchProducts, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await productsAPI.getAll();
      setProducts(response.data.results || []);
    } catch (err) {
      setError('Failed to load products');
      console.error('Products error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description,
        purchase_price: product.purchase_price,
        selling_price: product.selling_price,
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        purchase_price: '',
        selling_price: '',
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingProduct(null);
    setError(''); // Clear any previous errors
    setFormData({
      name: '',
      description: '',
      purchase_price: '',
      selling_price: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await productsAPI.update(editingProduct.id, formData);
      } else {
        await productsAPI.create(formData);
      }
      handleCloseDialog();
      fetchProducts();
    } catch (err) {
      setError('Failed to save product');
      console.error('Save product error:', err);
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productsAPI.delete(productId);
        fetchProducts();
      } catch (err) {
        setError('Failed to delete product');
        console.error('Delete product error:', err);
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProductAction = (product, action) => {
    setSelectedProduct(product);
    setActionType(action);
    setActionFormData({
      quantity: '',
      price: action === 'sell' ? parseFloat(product.selling_price) : parseFloat(product.purchase_price),
      customerName: '',
    });
    setShowActionModal(true);
  };

  const handleActionSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form data
    const quantity = parseInt(actionFormData.quantity);
    const unitPrice = parseFloat(actionFormData.price);
    
    if (!quantity || quantity <= 0) {
      setError('Quantity must be a positive number');
      return;
    }
    
    if (!unitPrice || unitPrice <= 0) {
      setError('Price must be a positive number');
      return;
    }
    
    // Check stock availability for sales
    if (actionType === 'sell' && quantity > Math.max(0, selectedProduct.current_stock)) {
      setError(`Insufficient stock! You only have ${Math.max(0, selectedProduct.current_stock)} units available.`);
      return;
    }
    
    try {
      const transactionData = {
        product: selectedProduct.id,
        transaction_type: actionType === 'sell' ? 'sale' : 'purchase',
        quantity: quantity,
        unit_price: unitPrice,
        ...(actionType === 'sell' && actionFormData.customerName && { customer_name: actionFormData.customerName }),
      };
      
      console.log('Sending transaction data:', transactionData);
      
      const response = await transactionsAPI.create(transactionData);
      console.log('Transaction response:', response);
      
      setShowActionModal(false);
      setSelectedProduct(null);
      setActionType('');
      setError(''); // Clear any previous errors
      fetchProducts();
    } catch (err) {
      console.error('Transaction error details:', err.response?.data || err.message);
      const errorMessage = err.response?.data?.error || err.response?.data?.detail || 'Failed to process transaction';
      setError(errorMessage);
      console.error('Transaction error:', err);
    }
  };

  const getTodayStats = (productId) => {
    // This would need to be implemented with actual transaction data
    // For now, returning mock data
    return { purchases: Math.floor(Math.random() * 10), sales: Math.floor(Math.random() * 15) };
  };

  const getStockStatus = (stock) => {
    const actualStock = Math.max(0, stock);
    if (actualStock <= 0) return { color: 'text-danger-600', bg: 'bg-danger-50', text: 'Out of Stock' };
    if (actualStock < 10) return { color: 'text-warning-600', bg: 'bg-warning-50', text: 'Low Stock' };
    return { color: 'text-success-600', bg: 'bg-success-50', text: 'In Stock' };
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStockFilter = !activeFilters.stock || 
      (activeFilters.stock === 'low' && Math.max(0, product.current_stock) < 10) ||
      (activeFilters.stock === 'out' && Math.max(0, product.current_stock) === 0) ||
      (activeFilters.stock === 'available' && Math.max(0, product.current_stock) >= 10);
    
    const matchesPriceFilter = !activeFilters.price || 
      (activeFilters.price === 'low' && parseFloat(product.selling_price) < 50) ||
      (activeFilters.price === 'medium' && parseFloat(product.selling_price) >= 50 && parseFloat(product.selling_price) < 100) ||
      (activeFilters.price === 'high' && parseFloat(product.selling_price) >= 100);
    
    return matchesSearch && matchesStockFilter && matchesPriceFilter;
  });

  const handleSearch = (query, filters) => {
    setSearchTerm(query);
    setActiveFilters(filters);
  };

  const searchFilters = [
    {
      key: 'stock',
      label: 'Stock Level',
      options: [
        { value: 'low', label: 'Low Stock (< 10)' },
        { value: 'out', label: 'Out of Stock' },
        { value: 'available', label: 'Available (≥ 10)' }
      ]
    },
    {
      key: 'price',
      label: 'Price Range',
      options: [
        { value: 'low', label: 'Low (< $50)' },
        { value: 'medium', label: 'Medium ($50-$100)' },
        { value: 'high', label: 'High (≥ $100)' }
      ]
    }
  ];

  const searchSuggestions = products
    .map(product => product.name)
    .filter(name => name.toLowerCase().includes(searchTerm.toLowerCase()))
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className={`mt-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Loading products...</p>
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Products</h1>
          <p className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Manage your inventory products and track stock levels</p>
        </div>
        <button
          onClick={() => handleOpenDialog()}
          className="btn-primary flex items-center mt-4 sm:mt-0"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Product
        </button>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <SearchBar
          onSearch={handleSearch}
          placeholder="Search products..."
          filters={searchFilters}
          suggestions={searchSuggestions}
          showFilters={true}
          className="w-full"
        />
      </div>

      {/* Products Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className={isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}>
              <tr>
                <th className="table-header">Product Name</th>
                <th className="table-header">Description</th>
                <th className="table-header text-right">Purchase Price</th>
                <th className="table-header text-right">Selling Price</th>
                <th className="table-header text-center">Current Stock</th>
                <th className="table-header text-center">Today's Activity</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'bg-gray-900 divide-gray-700' : 'bg-white divide-gray-200'}`}>
              {filteredProducts.map((product) => {
                const stockStatus = getStockStatus(product.current_stock);
                const todayStats = getTodayStats(product.id);
                return (
                  <tr key={product.id} className={isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}>
                    <td className="table-cell">
                      <div className="flex items-center">
                        <button
                          onClick={() => handleProductAction(product, 'view')}
                          className="font-medium text-primary-600 hover:text-primary-800"
                        >
                          {product.name}
                        </button>
                      </div>
                    </td>
                    <td className="table-cell">
                      <p className="text-sm text-gray-600 truncate max-w-xs">{product.description}</p>
                    </td>
                    <td className="table-cell text-right">${product.purchase_price}</td>
                    <td className="table-cell text-right">${product.selling_price}</td>
                    <td className="table-cell text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${stockStatus.bg} ${stockStatus.color}`}>
                        {Math.max(0, product.current_stock)} - {stockStatus.text}
                      </span>
                    </td>
                    <td className="table-cell text-center">
                      <div className="text-xs space-y-1">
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
                          onClick={() => handleOpenDialog(product)}
                          className="p-1 text-gray-400 hover:text-warning-600"
                          title="Edit"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-1 text-gray-400 hover:text-danger-600"
                          title="Delete"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
                          <CubeIcon className={`w-12 h-12 mx-auto mb-4 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
            <p className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>No products found</p>
            <button
              onClick={() => handleOpenDialog()}
              className="btn-primary mt-4"
            >
              Add Your First Product
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Product Dialog */}
      {dialogOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" onClick={handleCloseDialog}>
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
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
                      {editingProduct ? 'Edit Product' : 'Add New Product'}
                    </h3>
                    <button
                      type="button"
                      onClick={handleCloseDialog}
                      className={`${isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      <XMarkIcon className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Product Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="input-field"
                        placeholder="Enter product name"
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Description
                      </label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows="3"
                        className="input-field"
                        placeholder="Enter product description"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          Purchase Price *
                        </label>
                        <input
                          type="number"
                          name="purchase_price"
                          value={formData.purchase_price}
                          onChange={handleInputChange}
                          required
                          min="0"
                          step="0.01"
                          className="input-field"
                          placeholder="0.00"
                        />
                      </div>

                      <div>
                        <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          Selling Price *
                        </label>
                        <input
                          type="number"
                          name="selling_price"
                          value={formData.selling_price}
                          onChange={handleInputChange}
                          required
                          min="0"
                          step="0.01"
                          className="input-field"
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse ${
                  isDarkMode ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <button
                    type="submit"
                    className="btn-primary w-full sm:w-auto sm:ml-3"
                  >
                    {editingProduct ? 'Update Product' : 'Add Product'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseDialog}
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

      {/* Sell/Purchase Action Modal */}
      {showActionModal && selectedProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" onClick={() => {
              setShowActionModal(false);
              setError(''); // Clear any previous errors
            }}>
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className={`inline-block align-bottom rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            }`}>
              <form onSubmit={handleActionSubmit}>
                <div className={`px-4 pt-5 pb-4 sm:p-6 sm:pb-4 ${
                  isDarkMode ? 'bg-gray-800' : 'bg-white'
                }`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {actionType === 'sell' ? 'Sell Product' : 'Purchase Product'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setShowActionModal(false);
                        setError(''); // Clear any previous errors
                      }}
                      className={`${isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      <XMarkIcon className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{selectedProduct.name}</h4>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{selectedProduct.description}</p>
                      <div className="mt-2 text-sm">
                        <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>Current Stock: </span>
                        <span className={`font-semibold ${selectedProduct.current_stock <= 0 ? 'text-danger-600' : selectedProduct.current_stock < 10 ? 'text-warning-600' : 'text-success-600'}`}>
                          {Math.max(0, selectedProduct.current_stock)}
                        </span>
                        {actionType === 'sell' && selectedProduct.current_stock <= 0 && (
                          <span className="ml-2 text-danger-600 text-xs">(Out of Stock)</span>
                        )}
                        {actionType === 'sell' && selectedProduct.current_stock > 0 && selectedProduct.current_stock < 10 && (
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
                          value={actionFormData.quantity}
                          onChange={(e) => setActionFormData({...actionFormData, quantity: e.target.value})}
                          required
                          min="1"
                          max={actionType === 'sell' ? Math.max(0, selectedProduct.current_stock) : undefined}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Price per Unit *</label>
                        <input
                          type="number"
                          name="price"
                          value={actionFormData.price}
                          onChange={(e) => setActionFormData({...actionFormData, price: e.target.value})}
                          required
                          min="0"
                          step="0.01"
                          className="input-field"
                        />
                      </div>
                    </div>

                    {actionType === 'sell' && (
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Customer Name</label>
                        <input
                          type="text"
                          name="customerName"
                          value={actionFormData.customerName}
                          onChange={(e) => setActionFormData({...actionFormData, customerName: e.target.value})}
                          placeholder="Enter customer name (optional)"
                          className="input-field"
                        />
                      </div>
                    )}

                    {actionFormData.quantity && actionFormData.price && (
                      <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-blue-900/30' : 'bg-primary-50'}`}>
                        <p className={`text-sm ${isDarkMode ? 'text-blue-300' : 'text-primary-800'}`}>
                          Total: ${(parseFloat(actionFormData.quantity) * parseFloat(actionFormData.price)).toFixed(2)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className={`px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse ${
                  isDarkMode ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <button
                    type="submit"
                    className="btn-primary w-full sm:w-auto sm:ml-3"
                  >
                    {actionType === 'sell' ? 'Sell Product' : 'Purchase Product'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowActionModal(false);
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

export default Products; 