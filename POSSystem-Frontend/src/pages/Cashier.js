import React, { useState, useEffect } from 'react';
import { itemService, transactionService } from '../services/api';
import { FiShoppingCart, FiLoader, FiAlertCircle, FiCheckCircle, FiTrash2, FiX, FiPlay, FiCheck, FiDollarSign, FiPercent } from 'react-icons/fi';

function Cashier({ user }) {
  const [saleItems, setSaleItems] = useState([]);
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingLineId, setEditingLineId] = useState(null);
  const [editQuantity, setEditQuantity] = useState('');
  const [completedTransaction, setCompletedTransaction] = useState(null);

  useEffect(() => {
    fetchSaleItems();
  }, []);

  const fetchSaleItems = async () => {
    try {
      setLoading(true);
      const res = await itemService.getSaleItems();
      const itemsWithOriginalStock = (res.data || []).map(item => ({
        ...item,
        originalStock: item.quantityOnHand
      }));
      setSaleItems(itemsWithOriginalStock);
    } catch (err) {
      setError('Failed to load sale items');
    } finally {
      setLoading(false);
    }
  };

  const startTransaction = async () => {
    try {
      setError('');
      setSuccess('');
      setLoading(true);
      const res = await transactionService.startSale(user.employeeId, customerId || null);
      setTransaction(res.data);
      setSuccess('Transaction started successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start transaction');
    } finally {
      setLoading(false);
    }
  };

  const addItem = async (item) => {
    if (!transaction) {
      setError('Please start a transaction first');
      return;
    }

    try {
      setError('');
      setLoading(true);
      const res = await transactionService.addLineItem(
        transaction.transactionId,
        item.itemId,
        item.itemType,
        1
      );
      setTransaction(res.data);
      updateStockDisplay(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add item');
    } finally {
      setLoading(false);
    }
  };

  const removeLineItem = async (lineId) => {
    try {
      setError('');
      setLoading(true);
      const res = await transactionService.removeLineItem(transaction.transactionId, lineId);
      setTransaction(res.data);
      updateStockDisplay(res.data);
      setEditingLineId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove item');
    } finally {
      setLoading(false);
    }
  };

  const updateLineQuantity = async (line, newQuantity) => {
    if (newQuantity <= 0) {
      await removeLineItem(line.transactionLineId);
      return;
    }

    try {
      setError('');
      setLoading(true);
      
      // Remove the old line
      let updatedTransaction = await transactionService.removeLineItem(
        transaction.transactionId,
        line.transactionLineId
      );
      setTransaction(updatedTransaction.data);
      updateStockDisplay(updatedTransaction.data);
      
      // Add the item again with the new quantity
      const res = await transactionService.addLineItem(
        transaction.transactionId,
        line.itemId,
        line.itemType,
        newQuantity
      );
      setTransaction(res.data);
      updateStockDisplay(res.data);
      setEditingLineId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update quantity');
    } finally {
      setLoading(false);
    }
  };

  const completeTransaction = async () => {
    try {
      setError('');
      setSuccess('');
      setLoading(true);
      const res = await transactionService.completeTransaction(transaction.transactionId);
      setCompletedTransaction(res.data);
      setTransaction(null);
      setCustomerId('');
      await fetchSaleItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete transaction');
    } finally {
      setLoading(false);
    }
  };

  const updateStockDisplay = (updatedTransaction) => {
    if (!updatedTransaction) return;
    
    const updatedItems = saleItems.map(item => {
      const lineInTransaction = updatedTransaction.lines?.find(
        line => line.itemId === item.itemId && line.itemType === item.itemType
      );
      
      const quantityInSale = lineInTransaction ? lineInTransaction.quantity : 0;
      return {
        ...item,
        quantityOnHand: item.originalStock - quantityInSale
      };
    });
    
    setSaleItems(updatedItems);
  };

  const filteredItems = saleItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.itemId.toString().includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-lg">
              <FiShoppingCart size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">POS Cashier Terminal</h1>
              <p className="text-slate-400 text-sm">Cashier: {user?.firstName} {user?.lastName}</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3 animate-in fade-in">
            <FiAlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={20} />
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-start gap-3 animate-in fade-in">
            <FiCheckCircle className="text-emerald-400 flex-shrink-0 mt-0.5" size={20} />
            <p className="text-emerald-300">{success}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Available Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              {/* Search Bar */}
              <div className="p-6 border-b border-slate-200">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Available Items</h2>
                <input
                  type="text"
                  placeholder="Search items by name or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                />
              </div>

              {/* Items Grid */}
              <div className="p-6">
                {loading && !saleItems.length ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <FiLoader className="animate-spin text-green-500 mb-3" size={32} />
                    <p className="text-slate-600">Loading items...</p>
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <FiShoppingCart className="text-slate-300 mb-3" size={48} />
                    <p className="text-slate-500 font-medium">No items found</p>
                    {searchTerm && <p className="text-slate-400 text-sm mt-1">Try adjusting your search</p>}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {filteredItems.map((item) => (
                      <button
                        key={`${item.itemId}-${item.itemType}`}
                        onClick={() => addItem(item)}
                        disabled={loading || !transaction || item.quantityOnHand === 0}
                        className={`p-4 rounded-lg border-2 transition transform hover:scale-105 ${
                          item.quantityOnHand === 0
                            ? 'border-slate-200 bg-slate-50 opacity-50 cursor-not-allowed'
                            : transaction
                            ? 'border-green-300 bg-white hover:border-green-500 hover:bg-green-50'
                            : 'border-slate-300 bg-white hover:border-slate-400'
                        } ${loading ? 'cursor-not-allowed opacity-50' : ''}`}
                      >
                        <p className="font-bold text-slate-900 text-lg">{item.name}</p>
                        <p className="text-green-600 font-semibold text-lg">${item.unitPrice?.toFixed(2)}</p>
                        <p className={`text-sm mt-2 ${
                          item.quantityOnHand < 5
                            ? 'text-red-600 font-semibold'
                            : 'text-slate-600'
                        }`}>
                          Stock: {item.quantityOnHand}
                        </p>
                        {!transaction && (
                          <p className="text-slate-500 text-xs mt-2">Start transaction first</p>
                        )}
                        {item.quantityOnHand === 0 && (
                          <p className="text-red-600 text-xs mt-2 font-semibold">Out of Stock</p>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Transaction Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden sticky top-8">
              {!transaction ? (
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">New Sale</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Customer ID (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="Enter customer ID..."
                        value={customerId}
                        onChange={(e) => setCustomerId(e.target.value)}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                      />
                    </div>

                    <button
                      onClick={startTransaction}
                      disabled={loading}
                      className="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition flex items-center justify-center gap-2 shadow-lg"
                    >
                      {loading ? (
                        <>
                          <FiLoader className="animate-spin" size={18} />
                          Starting...
                        </>
                      ) : (
                        <>
                          <FiPlay size={18} />
                          Start Transaction
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Transaction</h2>
                    <span className="text-xs font-semibold bg-green-100 text-green-800 px-3 py-1 rounded-full">
                      ID: {transaction.transactionId}
                    </span>
                  </div>

                  {/* Items List */}
                  <div className="mb-6 max-h-64 overflow-y-auto border border-slate-200 rounded-lg bg-slate-50">
                    {transaction.lines && transaction.lines.length > 0 ? (
                      <div className="divide-y divide-slate-200">
                        {transaction.lines.map((line) => (
                          <div key={line.transactionLineId} className="p-3 flex items-center justify-between hover:bg-slate-100 transition">
                            {editingLineId === line.transactionLineId ? (
                              <div className="flex-1 flex items-center gap-2">
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-slate-900 text-sm">{line.itemName || `Item #${line.itemId}`}</p>
                                  <p className="text-xs text-slate-600">${line.unitPrice?.toFixed(2)} each</p>
                                </div>
                                <div className="flex items-center gap-1">
                                  <input
                                    type="number"
                                    min="1"
                                    value={editQuantity}
                                    onChange={(e) => setEditQuantity(e.target.value)}
                                    className="w-12 px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                                    autoFocus
                                  />
                                </div>
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => updateLineQuantity(line, parseInt(editQuantity))}
                                    disabled={loading}
                                    className="p-1 text-green-600 hover:bg-green-50 rounded transition disabled:opacity-50"
                                  >
                                    <FiCheck size={16} />
                                  </button>
                                  <button
                                    onClick={() => setEditingLineId(null)}
                                    disabled={loading}
                                    className="p-1 text-slate-400 hover:bg-slate-200 rounded transition disabled:opacity-50"
                                  >
                                    <FiX size={16} />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-slate-900 text-sm">{line.itemName || `Item #${line.itemId}`}</p>
                                  <p className="text-xs text-slate-600">
                                    {line.quantity} × ${line.unitPrice?.toFixed(2)}
                                  </p>
                                </div>
                                <div className="flex gap-2 ml-2">
                                  <button
                                    onClick={() => {
                                      setEditingLineId(line.transactionLineId);
                                      setEditQuantity(line.quantity.toString());
                                    }}
                                    disabled={loading}
                                    className="px-2 py-1 text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 rounded transition disabled:opacity-50 font-medium"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => removeLineItem(line.transactionLineId)}
                                    disabled={loading}
                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50"
                                  >
                                    <FiTrash2 size={16} />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 text-center text-slate-500">
                        No items added yet
                      </div>
                    )}
                  </div>

                  {/* Totals */}
                  <div className="space-y-3 mb-6 p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg border border-slate-200">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-700">Subtotal</span>
                      <span className="font-semibold text-slate-900">
                        ${transaction.subtotal?.toFixed(2) || '0.00'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1 text-slate-700">
                        <FiPercent size={14} />
                        Tax
                      </span>
                      <span className="font-semibold text-slate-900">
                        ${transaction.taxAmount?.toFixed(2) || '0.00'}
                      </span>
                    </div>

                    <div className="border-t border-slate-300 pt-3 flex items-center justify-between">
                      <span className="flex items-center gap-1 font-bold text-slate-900">
                        <FiDollarSign size={16} />
                        Total
                      </span>
                      <span className="text-2xl font-bold text-green-600">
                        ${transaction.totalAmount?.toFixed(2) || '0.00'}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <button
                      onClick={completeTransaction}
                      disabled={loading || !transaction.lines?.length}
                      className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition flex items-center justify-center gap-2 shadow-lg"
                    >
                      {loading ? (
                        <>
                          <FiLoader className="animate-spin" size={18} />
                          Processing...
                        </>
                      ) : (
                        <>
                          <FiCheck size={18} />
                          Complete Sale
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        setTransaction(null);
                        setCustomerId('');
                        setError('');
                      }}
                      disabled={loading}
                      className="w-full px-4 py-3 bg-slate-400 hover:bg-slate-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition flex items-center justify-center gap-2"
                    >
                      <FiX size={18} />
                      Cancel Sale
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Transaction Completed Modal */}
          {completedTransaction && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
                {/* Success Icon */}
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                    <FiCheckCircle size={32} className="text-emerald-600" />
                  </div>
                </div>

                {/* Title */}
                <h2 className="text-2xl font-bold text-center text-slate-900 mb-4">Transaction Complete!</h2>

                {/* Transaction Details */}
                <div className="bg-slate-50 rounded-lg p-4 mb-4">
                  <p className="text-sm text-slate-600 mb-1">Transaction ID:</p>
                  <p className="text-lg font-semibold text-slate-900 mb-4">{completedTransaction.transactionId}</p>

                  <p className="text-sm text-slate-600 mb-1">Customer ID:</p>
                  <p className="text-lg font-semibold text-slate-900 mb-4">{completedTransaction.customerId || 'Walk-in'}</p>

                  <p className="text-sm text-slate-600 mb-1">Items Purchased:</p>
                  <p className="text-lg font-semibold text-slate-900">{completedTransaction.lines?.length || 0} item(s)</p>
                </div>

                {/* Items List */}
                {completedTransaction.lines && completedTransaction.lines.length > 0 && (
                  <div className="bg-slate-50 rounded-lg p-4 mb-4">
                    <h3 className="font-semibold text-slate-900 mb-3">Items:</h3>
                    <div className="space-y-2">
                      {completedTransaction.lines.map((line, idx) => (
                        <div key={idx} className="flex justify-between text-sm text-slate-700">
                          <span>{line.itemName || `Item #${line.itemId}`} x{line.quantity}</span>
                          <span className="font-semibold">${(line.unitPrice * line.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Totals */}
                <div className="bg-blue-50 rounded-lg p-4 mb-6 space-y-2">
                  <div className="flex justify-between text-slate-700">
                    <span>Subtotal:</span>
                    <span>${completedTransaction.subtotal?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>Tax:</span>
                    <span>${completedTransaction.taxAmount?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="border-t border-blue-200 pt-2 flex justify-between font-bold text-lg text-slate-900">
                    <span>Total:</span>
                    <span>${completedTransaction.totalAmount?.toFixed(2) || '0.00'}</span>
                  </div>
                </div>

                {/* Close Button */}
                <button
                  onClick={() => {
                    setCompletedTransaction(null);
                    setTransaction(null);
                    setCustomerId('');
                  }}
                  className="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold rounded-lg transition flex items-center justify-center gap-2"
                >
                  <FiCheckCircle size={18} />
                  Start New Sale
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Cashier;
