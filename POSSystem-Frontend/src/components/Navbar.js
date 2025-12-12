import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiLogOut, FiHome, FiShoppingCart, FiBox, FiUsers, FiBarChart2, FiMenu, FiX } from 'react-icons/fi';
import { useState } from 'react';

function Navbar({ user, onLogout }) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  // Define all possible navigation links with role permissions
  const allNavLinks = [
    { to: '/dashboard', icon: FiHome, label: 'Dashboard', roles: ['Admin', 'Cashier'] },
    { to: '/cashier', icon: FiShoppingCart, label: 'Cashier', roles: ['Admin', 'Cashier'] },
    { to: '/inventory', icon: FiBox, label: 'Inventory', roles: ['Admin'] },
    { to: '/employees', icon: FiUsers, label: 'Employees', roles: ['Admin'] },
    { to: '/reports', icon: FiBarChart2, label: 'Reports', roles: ['Admin'] },
  ];

  // Filter navigation links based on user role
  const navLinks = allNavLinks.filter(link => 
    link.roles.includes(user?.roleName)
  );

  return (
    <nav className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white shadow-2xl border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/dashboard" className="flex items-center gap-3 hover:opacity-80 transition">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">PS</span>
              </div>
              <span className="text-xl font-bold hidden sm:block">POS System</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-700 transition duration-200"
                >
                  <Icon size={18} />
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* User Info & Logout */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-slate-700 rounded-lg">
              <div className="flex flex-col items-end">
                <span className="text-sm font-semibold text-white">{user?.firstName}</span>
                <span className="text-xs text-slate-300 bg-blue-600 px-2 py-0.5 rounded mt-1">
                  {user?.roleName}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium transition duration-200"
            >
              <FiLogOut size={18} />
              Logout
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-slate-700 rounded-lg transition"
            >
              {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-slate-700 transition"
                >
                  <Icon size={18} />
                  {link.label}
                </Link>
              );
            })}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition mt-2"
            >
              <FiLogOut size={18} />
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
