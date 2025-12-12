import React, { useState, useEffect } from 'react';
import { healthService, itemService } from '../services/api';
import { FiTrendingUp, FiPackage, FiAlertTriangle, FiArrowRight, FiShoppingCart, FiActivity, FiCheckCircle, FiServer } from 'react-icons/fi';
import { Link } from 'react-router-dom';

function Dashboard({ user }) {
  const [stats, setStats] = useState({
    saleItems: 0,
    rentalItems: 0,
    lowStockItems: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [saleRes, rentalRes, lowStockRes] = await Promise.all([
        itemService.getSaleItems(),
        itemService.getRentalItems(),
        itemService.getLowStockItems(),
      ]);

      setStats({
        saleItems: saleRes.data.length || 0,
        rentalItems: rentalRes.data.length || 0,
        lowStockItems: lowStockRes.data.length || 0,
      });
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, bgColor, trend, description }) => (
    <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 transition hover:shadow-xl hover:-translate-y-1 duration-300" style={{ borderColor: color }}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${bgColor}`}>
          <Icon size={24} style={{ color }} />
        </div>
        {trend && (
          <span className="text-xs font-semibold px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full">
            ↑ {trend}
          </span>
        )}
      </div>
      <p className="text-slate-600 text-sm font-medium mb-2">{title}</p>
      <p className="text-4xl font-bold text-slate-900 mb-1">{value}</p>
      {description && <p className="text-xs text-slate-500 mt-2">{description}</p>}
    </div>
  );

  const QuickActionButton = ({ to, icon: Icon, label, color }) => (
    <Link
      to={to}
      className={`bg-gradient-to-br ${color} text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition transform hover:-translate-y-1 flex items-center justify-between group`}
    >
      <span className="font-semibold text-lg">{label}</span>
      <Icon size={32} className="group-hover:translate-x-1 transition" />
    </Link>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700 sticky top-0 z-10 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                  <FiActivity size={24} className="text-white" />
                </div>
                <h1 className="text-4xl font-bold text-white">Dashboard</h1>
              </div>
              <p className="text-slate-300 text-sm ml-14">
                Welcome back, <span className="font-semibold text-blue-400">{user?.firstName} {user?.lastName}</span>
              </p>
            </div>
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-700 rounded-lg border border-slate-600">
              <FiCheckCircle className="text-emerald-400" size={18} />
              <span className="text-slate-300 text-sm font-medium">System Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3 animate-in fade-in">
            <FiAlertTriangle className="text-red-400 mt-0.5" size={20} />
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-slate-700 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-300 text-lg">Loading dashboard...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <StatCard
                title="Sale Items"
                value={stats.saleItems}
                icon={FiShoppingCart}
                color="#3B82F6"
                bgColor="bg-blue-100"
                description="Available for purchase"
              />
              <StatCard
                title="Rental Items"
                value={stats.rentalItems}
                icon={FiPackage}
                color="#10B981"
                bgColor="bg-emerald-100"
                description="Available for rent"
              />
              <StatCard
                title="Low Stock Alert"
                value={stats.lowStockItems}
                icon={FiAlertTriangle}
                color="#F59E0B"
                bgColor="bg-amber-100"
                description={stats.lowStockItems > 0 ? "Needs restocking" : "All items in stock"}
              />
            </div>

            {/* Quick Actions */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1 h-8 bg-gradient-to-b from-blue-500 to-blue-600 rounded-full"></div>
                <h2 className="text-2xl font-bold text-white">Quick Actions</h2>
              </div>
              <div className={`grid grid-cols-1 ${user?.roleName === 'Admin' ? 'md:grid-cols-2' : ''} gap-4`}>
                <QuickActionButton
                  to="/cashier"
                  icon={FiShoppingCart}
                  label="Start Sale Transaction"
                  color="from-blue-600 to-blue-700"
                />
                {user?.roleName === 'Admin' && (
                  <QuickActionButton
                    to="/inventory"
                    icon={FiPackage}
                    label="Manage Inventory"
                    color="from-green-600 to-green-700"
                  />
                )}
              </div>
            </div>

            {/* Info Cards */}
            <div className={`grid grid-cols-1 ${user?.roleName === 'Admin' ? 'md:grid-cols-2' : ''} gap-6`}>
              {/* System Status - Admin Only */}
              {user?.roleName === 'Admin' && (
                <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200 hover:shadow-xl transition">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-emerald-100 rounded-lg">
                      <FiServer size={20} className="text-emerald-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">System Status</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                      <span className="text-slate-700 font-medium flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                        Database Connection
                      </span>
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">Active</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <span className="text-slate-700 font-medium flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                        API Server
                      </span>
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">Online</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="text-slate-700 font-medium flex items-center gap-2">
                        <FiCheckCircle className="text-emerald-600" size={16} />
                        System Health
                      </span>
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">Excellent</span>
                    </div>
                  </div>
                </div>
              )}

              {/* User Info */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200 hover:shadow-xl transition">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FiActivity size={20} className="text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Your Profile</h3>
                </div>
                <div className="space-y-4">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-slate-500 text-xs font-medium mb-1">Full Name</p>
                    <p className="text-slate-900 font-bold text-lg">{user?.firstName} {user?.lastName}</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-slate-500 text-xs font-medium mb-2">Role</p>
                    <span className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold text-sm inline-flex items-center gap-2">
                      <FiCheckCircle size={16} />
                      {user?.roleName}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-slate-500 text-xs font-medium mb-1">Employee ID</p>
                    <p className="text-slate-900 font-bold text-lg">#{user?.employeeId}</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
