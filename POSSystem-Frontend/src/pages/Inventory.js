import React, { useState, useEffect, useMemo } from 'react';
import { itemService } from '../services/api';
import { FiBox, FiPlus, FiX, FiAlertCircle, FiLoader, FiPackage, FiFilter, FiArrowUp, FiArrowDown, FiEdit2, FiTrash2, FiCheckCircle } from 'react-icons/fi';

function Inventory({ user }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [filterType, setFilterType] = useState('ALL');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    itemId: '',
    itemType: 'SALE',
    name: '',
    unitPrice: '',
    quantityOnHand: '',
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const [saleRes, rentalRes] = await Promise.all([
        itemService.getSaleItems(),
        itemService.getRentalItems(),
      ]);
      setItems([...saleRes.data, ...rentalRes.data]);
    } catch (err) {
      setError('Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort items
  const filteredItems = useMemo(() => {
    let result = [...items];

    // Apply type filter
    if (filterType !== 'ALL') {
      result = result.filter(item => item.itemType === filterType);
    }

    // Apply stock filter
    if (filterType === 'LOW_STOCK') {
      result = items.filter(item => item.quantityOnHand < 10);
    }

    // Apply search filter
    if (searchTerm.trim()) {
      result = result.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.itemId.toString().includes(searchTerm)
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      let aVal, bVal;

      switch (sortBy) {
        case 'name':
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case 'price':
          aVal = parseFloat(a.unitPrice);
          bVal = parseFloat(b.unitPrice);
          break;
        case 'stock':
          aVal = a.quantityOnHand;
          bVal = b.quantityOnHand;
          break;
        case 'id':
          aVal = a.itemId;
          bVal = b.itemId;
          break;
        default:
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
      }

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [items, filterType, sortBy, sortOrder, searchTerm]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');
      setLoading(true);
      
      if (isEditMode) {
        // Update existing item (name and price)
        await itemService.updateItem(
          parseInt(formData.itemId),
          formData.itemType,
          {
            name: formData.name,
            unitPrice: parseFloat(formData.unitPrice),
            isActive: true
          }
        );
        
        // If quantity changed, adjust it separately
        const originalItem = items.find(
          item => item.itemId === parseInt(formData.itemId) && item.itemType === formData.itemType
        );
        if (originalItem && originalItem.quantityOnHand !== parseInt(formData.quantityOnHand)) {
          const quantityAdjustment = parseInt(formData.quantityOnHand) - originalItem.quantityOnHand;
          await itemService.adjustQuantity(
            parseInt(formData.itemId),
            formData.itemType,
            quantityAdjustment
          );
        }
        
        setSuccess('Item updated successfully!');
      } else {
        // Create new item
        await itemService.createItem(
          parseInt(formData.itemId),
          formData.itemType,
          formData.name,
          parseFloat(formData.unitPrice),
          parseInt(formData.quantityOnHand)
        );
        setSuccess('Item created successfully!');
      }
      
      setFormData({ itemId: '', itemType: 'SALE', name: '', unitPrice: '', quantityOnHand: '' });
      setShowModal(false);
      setIsEditMode(false);
      fetchItems();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} item`);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      itemId: item.itemId,
      itemType: item.itemType,
      name: item.name,
      unitPrice: item.unitPrice,
      quantityOnHand: item.quantityOnHand,
    });
    setIsEditMode(true);
    setShowModal(true);
    setError('');
  };

  const handleDelete = async (itemId, itemType) => {
    if (!window.confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
      return;
    }

    try {
      setError('');
      setSuccess('');
      setLoading(true);
      await itemService.deleteItem(itemId, itemType);
      
      // Show success popup
      setShowDeletePopup(true);
      
      // Refresh items list
      await fetchItems();
      
      // Hide popup after 3 seconds
      setTimeout(() => setShowDeletePopup(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete item');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setIsEditMode(false);
    setFormData({ itemId: '', itemType: 'SALE', name: '', unitPrice: '', quantityOnHand: '' });
    setError('');
  };

  const InputField = ({ label, icon: Icon, error: fieldError, ...props }) => (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-3 text-slate-400" size={18} />}
        <input
          {...props}
          className={`w-full ${Icon ? 'pl-10' : 'pl-4'} pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
            fieldError ? 'border-red-500' : 'border-slate-300'
          } disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed`}
        />
      </div>
      {fieldError && <p className="text-red-500 text-sm mt-1">{fieldError}</p>}
    </div>
  );

  const SelectField = ({ label, icon: Icon, error: fieldError, ...props }) => (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-3 text-slate-400 pointer-events-none" size={18} />}
        <select
          {...props}
          className={`w-full ${Icon ? 'pl-10' : 'pl-4'} pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition appearance-none ${
            fieldError ? 'border-red-500' : 'border-slate-300'
          } disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed`}
        />
      </div>
      {fieldError && <p className="text-red-500 text-sm mt-1">{fieldError}</p>}
    </div>
  );

  const getItemTypeBadge = (type) => {
    if (type === 'SALE') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
          <FiBox size={14} className="mr-1" />
          Sale
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800">
          <FiPackage size={14} className="mr-1" />
          Rental
        </span>
      );
    }
  };

  const getStockColor = (quantity) => {
    if (quantity < 5) return 'text-red-600 font-bold bg-red-50 px-3 py-1 rounded-lg';
    if (quantity < 10) return 'text-amber-600 font-semibold bg-amber-50 px-3 py-1 rounded-lg';
    return 'text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg';
  };

  const lowStockCount = items.filter(item => item.quantityOnHand < 10).length;
  const totalStock = items.reduce((sum, item) => sum + item.quantityOnHand, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
              <FiBox size={28} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white">Inventory Management</h1>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-lg transition transform hover:scale-105 shadow-lg"
          >
            <FiPlus size={20} />
            Add Item
          </button>
        </div>

        {/* Summary Stats */}
        {items.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-blue-500">
              <p className="text-slate-600 text-sm font-medium mb-2">Total Items</p>
              <p className="text-3xl font-bold text-slate-800">{items.length}</p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-emerald-500">
              <p className="text-slate-600 text-sm font-medium mb-2">Total Stock</p>
              <p className="text-3xl font-bold text-slate-800">{totalStock}</p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-amber-500">
              <p className="text-slate-600 text-sm font-medium mb-2">Low Stock Items</p>
              <p className="text-3xl font-bold text-slate-800">{lowStockCount}</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3 animate-in fade-in">
            <FiAlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={20} />
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-start gap-3 animate-in fade-in">
            <FiCheckCircle className="text-emerald-400 flex-shrink-0 mt-0.5" size={20} />
            <p className="text-emerald-300">{success}</p>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full animate-in fade-in slide-in-from-center">
              <div className="flex justify-between items-center p-6 border-b border-slate-200">
                <h2 className="text-xl font-bold text-slate-800">
                  {isEditMode ? 'Edit Inventory Item' : 'Add New Inventory Item'}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="p-1 hover:bg-slate-100 rounded-lg transition"
                >
                  <FiX size={24} className="text-slate-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <InputField
                  label="Item ID"
                  icon={FiBox}
                  type="number"
                  name="itemId"
                  placeholder="Enter item ID"
                  value={formData.itemId}
                  onChange={handleInputChange}
                  disabled={isEditMode}
                  required
                />

                <SelectField
                  label="Item Type"
                  icon={FiPackage}
                  name="itemType"
                  value={formData.itemType}
                  onChange={handleInputChange}
                  disabled={isEditMode}
                >
                  <option value="SALE">Sale Item</option>
                  <option value="RENTAL">Rental Item</option>
                </SelectField>

                <InputField
                  label="Item Name"
                  type="text"
                  name="name"
                  placeholder="Enter item name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />

                <InputField
                  label="Unit Price"
                  type="number"
                  name="unitPrice"
                  placeholder="Enter unit price"
                  step="0.01"
                  value={formData.unitPrice}
                  onChange={handleInputChange}
                  required
                />

                <InputField
                  label="Initial Quantity"
                  type="number"
                  name="quantityOnHand"
                  placeholder="Enter quantity on hand"
                  value={formData.quantityOnHand}
                  onChange={handleInputChange}
                  required
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-6 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <FiLoader className="animate-spin" size={18} />
                      {isEditMode ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      <FiPlus size={18} />
                      {isEditMode ? 'Update Item' : 'Create Item'}
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Filters and Sort Controls */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end">
            {/* Search */}
            <div className="flex-1 min-w-0">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Search Items</label>
              <input
                type="text"
                placeholder="Search by name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>

            {/* Filter Type */}
            <div className="flex-1 min-w-0">
              <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                <FiFilter size={16} />
                Filter by Type
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition appearance-none"
              >
                <option value="ALL">All Items</option>
                <option value="SALE">Sale Items</option>
                <option value="RENTAL">Rental Items</option>
              </select>
            </div>

            {/* Sort By */}
            <div className="flex-1 min-w-0">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition appearance-none"
              >
                <option value="name">Name</option>
                <option value="price">Price</option>
                <option value="stock">Stock Level</option>
                <option value="id">Item ID</option>
              </select>
            </div>

            {/* Sort Order */}
            <div className="flex-1 min-w-0">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Order</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setSortOrder('asc')}
                  className={`flex-1 px-4 py-2.5 rounded-lg font-medium transition flex items-center justify-center gap-2 ${
                    sortOrder === 'asc'
                      ? 'bg-blue-500 text-white shadow-lg'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <FiArrowUp size={16} />
                  Asc
                </button>
                <button
                  onClick={() => setSortOrder('desc')}
                  className={`flex-1 px-4 py-2.5 rounded-lg font-medium transition flex items-center justify-center gap-2 ${
                    sortOrder === 'desc'
                      ? 'bg-blue-500 text-white shadow-lg'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <FiArrowDown size={16} />
                  Desc
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {loading && !items.length ? (
            <div className="flex flex-col items-center justify-center py-16">
              <FiLoader className="animate-spin text-blue-500 mb-3" size={32} />
              <p className="text-slate-600">Loading inventory items...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <FiBox className="text-slate-300 mb-3" size={48} />
              <p className="text-slate-500 font-medium">No inventory items found</p>
              <p className="text-slate-400 text-sm mt-1">
                {searchTerm || filterType !== 'ALL' ? 'Try adjusting your filters or search term' : 'Add your first item to get started'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Item ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Type</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Unit Price</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Stock Level</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item, index) => (
                    <tr
                      key={`${item.itemId}-${item.itemType}`}
                      className={`border-b border-slate-200 hover:bg-slate-50 transition ${
                        index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span className="font-medium text-slate-800">#{item.itemId}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-700">{item.name}</td>
                      <td className="px-6 py-4">{getItemTypeBadge(item.itemType)}</td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-slate-800">
                          ${item.unitPrice?.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={getStockColor(item.quantityOnHand)}>
                          {item.quantityOnHand} units
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            disabled={loading}
                            className="p-2 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Edit item"
                          >
                            <FiEdit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(item.itemId, item.itemType)}
                            disabled={loading}
                            className="p-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete item"
                          >
                            <FiTrash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Results Count */}
        {filteredItems.length > 0 && (
          <div className="mt-4 text-sm text-slate-400">
            Showing <span className="font-semibold text-slate-300">{filteredItems.length}</span> of{' '}
            <span className="font-semibold text-slate-300">{items.length}</span> items
          </div>
        )}

        {/* Delete Success Popup */}
        {showDeletePopup && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in">
            <div className="bg-white rounded-xl shadow-2xl p-8 max-w-sm w-full mx-4 animate-in zoom-in">
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
                  <FiCheckCircle size={32} className="text-emerald-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Item Deleted!</h3>
                <p className="text-slate-600 text-center">The item has been successfully deleted from your inventory.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Inventory;
