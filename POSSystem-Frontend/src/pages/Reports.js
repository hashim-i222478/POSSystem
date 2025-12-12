import React, { useState, useEffect } from 'react';
import { transactionService, itemService, employeeService } from '../services/api';
import { FiBarChart2, FiTrendingUp, FiDollarSign, FiAlertCircle, FiLoader, FiPackage, FiUsers, FiShoppingCart, FiClock } from 'react-icons/fi';

function Reports({ user }) {
  const [reportData, setReportData] = useState({
    totalTransactions: 0,
    completedTransactions: 0,
    totalRevenue: 0,
    overdueRentals: 0,
    totalItems: 0,
    lowStockItems: 0,
    totalEmployees: 0,
    activeEmployees: 0,
    recentTransactions: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [overdueRes, saleItemsRes, rentalItemsRes, lowStockRes, employeesRes] = await Promise.all([
        transactionService.getOverdueRentals(),
        itemService.getSaleItems(),
        itemService.getRentalItems(),
        itemService.getLowStockItems(),
        employeeService.getAllEmployees(),
      ]);

      const allItems = [...(saleItemsRes.data || []), ...(rentalItemsRes.data || [])];
      const employees = employeesRes.data || [];

      setReportData({
        totalTransactions: 0,
        completedTransactions: 0,
        totalRevenue: 0,
        overdueRentals: overdueRes.data?.length || 0,
        totalItems: allItems.length,
        lowStockItems: lowStockRes.data?.length || 0,
        totalEmployees: employees.length,
        activeEmployees: employees.filter(emp => emp.isActive).length,
        recentTransactions: [],
      });
    } catch (err) {
      setError('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, bgColor, subtext, trend }) => (
    <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 transition hover:shadow-xl" style={{ borderColor: color }}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${bgColor}`}>
          <Icon size={24} style={{ color }} />
        </div>
        {trend && (
          <span className="text-xs font-semibold px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full">
            {trend}
          </span>
        )}
      </div>
      <p className="text-slate-600 text-sm font-medium mb-2">{title}</p>
      <p className="text-4xl font-bold text-slate-900 mb-2">{value}</p>
      {subtext && <p className="text-xs text-slate-500">{subtext}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg">
            <FiBarChart2 size={28} className="text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Reports & Analytics</h1>
            <p className="text-slate-400 text-sm">Overview of your business metrics</p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3 animate-in fade-in">
            <FiAlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={20} />
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <FiLoader className="animate-spin text-indigo-500 mb-3" size={48} />
            <p className="text-slate-400 text-lg">Loading reports...</p>
          </div>
        ) : (
          <>
            {/* Main Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Total Items"
                value={reportData.totalItems}
                icon={FiPackage}
                color="#3B82F6"
                bgColor="bg-blue-100"
                subtext="Sale & rental items"
              />
              
              <StatCard
                title="Low Stock Alert"
                value={reportData.lowStockItems}
                icon={FiAlertCircle}
                color="#F59E0B"
                bgColor="bg-amber-100"
                subtext="Items need restocking"
              />
              
              <StatCard
                title="Overdue Rentals"
                value={reportData.overdueRentals}
                icon={FiClock}
                color="#EF4444"
                bgColor="bg-red-100"
                subtext="Items pending return"
              />
              
              <StatCard
                title="Total Employees"
                value={reportData.totalEmployees}
                icon={FiUsers}
                color="#8B5CF6"
                bgColor="bg-purple-100"
                subtext={`${reportData.activeEmployees} active`}
              />
            </div>

            {/* Secondary Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Inventory Summary */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FiPackage size={20} className="text-blue-600" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Inventory Overview</h2>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <span className="text-slate-700 font-medium">Total Items</span>
                    <span className="text-2xl font-bold text-slate-900">{reportData.totalItems}</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-amber-50 rounded-lg border border-amber-200">
                    <span className="text-amber-800 font-medium">Low Stock Items</span>
                    <span className="text-2xl font-bold text-amber-600">{reportData.lowStockItems}</span>
                  </div>
                  {reportData.lowStockItems > 0 && (
                    <p className="text-sm text-amber-600 flex items-center gap-2">
                      <FiAlertCircle size={16} />
                      Immediate attention required for restocking
                    </p>
                  )}
                </div>
              </div>

              {/* Employee Summary */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <FiUsers size={20} className="text-purple-600" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Employee Overview</h2>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <span className="text-slate-700 font-medium">Total Employees</span>
                    <span className="text-2xl font-bold text-slate-900">{reportData.totalEmployees}</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                    <span className="text-emerald-800 font-medium">Active Employees</span>
                    <span className="text-2xl font-bold text-emerald-600">{reportData.activeEmployees}</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <span className="text-slate-700 font-medium">Inactive</span>
                    <span className="text-lg font-semibold text-slate-600">
                      {reportData.totalEmployees - reportData.activeEmployees}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Alerts Section */}
            {(reportData.overdueRentals > 0 || reportData.lowStockItems > 0) && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <FiAlertCircle size={20} className="text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Alerts & Notifications</h2>
                </div>
                <div className="space-y-3">
                  {reportData.overdueRentals > 0 && (
                    <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <FiClock className="text-red-600 flex-shrink-0 mt-1" size={20} />
                      <div>
                        <p className="font-semibold text-red-900">
                          {reportData.overdueRentals} Overdue Rental{reportData.overdueRentals > 1 ? 's' : ''}
                        </p>
                        <p className="text-sm text-red-700">
                          Items are past their due date and need to be returned.
                        </p>
                      </div>
                    </div>
                  )}
                  {reportData.lowStockItems > 0 && (
                    <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <FiPackage className="text-amber-600 flex-shrink-0 mt-1" size={20} />
                      <div>
                        <p className="font-semibold text-amber-900">
                          {reportData.lowStockItems} Item{reportData.lowStockItems > 1 ? 's' : ''} Low in Stock
                        </p>
                        <p className="text-sm text-amber-700">
                          These items need to be restocked soon to avoid shortages.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Reports;
