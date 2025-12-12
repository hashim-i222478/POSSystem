import React, { useState, useEffect, useMemo } from 'react';
import { employeeService } from '../services/api';
import { FiUsers, FiPlus, FiX, FiLoader, FiUser, FiMail, FiLock, FiShield, FiFilter, FiArrowUp, FiArrowDown, FiAlertCircle, FiEdit2, FiTrash2, FiCheckCircle } from 'react-icons/fi';

function Employees({ user }) {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [filterRole, setFilterRole] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    firstName: '',
    lastName: '',
    password: '',
    roleId: 2,
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await employeeService.getAllEmployees();
      setEmployees(res.data || []);
    } catch (err) {
      setError('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort employees
  const filteredEmployees = useMemo(() => {
    let result = [...employees];

    // Apply role filter
    if (filterRole !== 'ALL') {
      result = result.filter(emp => emp.roleName === filterRole);
    }

    // Apply status filter
    if (filterStatus !== 'ALL') {
      result = result.filter(emp => 
        filterStatus === 'ACTIVE' ? emp.isActive : !emp.isActive
      );
    }

    // Apply search filter
    if (searchTerm.trim()) {
      result = result.filter(emp =>
        emp.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employeeId.toString().includes(searchTerm)
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      let aVal, bVal;

      switch (sortBy) {
        case 'name':
          aVal = (a.firstName + ' ' + a.lastName).toLowerCase();
          bVal = (b.firstName + ' ' + b.lastName).toLowerCase();
          break;
        case 'username':
          aVal = a.username.toLowerCase();
          bVal = b.username.toLowerCase();
          break;
        case 'role':
          aVal = a.roleName.toLowerCase();
          bVal = b.roleName.toLowerCase();
          break;
        case 'id':
          aVal = a.employeeId;
          bVal = b.employeeId;
          break;
        default:
          aVal = (a.firstName + ' ' + a.lastName).toLowerCase();
          bVal = (b.firstName + ' ' + b.lastName).toLowerCase();
      }

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [employees, filterRole, filterStatus, sortBy, sortOrder, searchTerm]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');
      setLoading(true);

      if (isEditMode) {
        // Update existing employee
        const updateData = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          roleId: parseInt(formData.roleId),
          isActive: true
        };
        // Only include password if it was changed
        if (formData.password) {
          updateData.password = formData.password;
        }
        await employeeService.updateEmployee(editingEmployeeId, updateData);
        setSuccess('Employee updated successfully!');
      } else {
        // Create new employee
        await employeeService.createEmployee(formData);
        setSuccess('Employee created successfully!');
      }

      setFormData({ username: '', firstName: '', lastName: '', password: '', roleId: 2 });
      setShowModal(false);
      setIsEditMode(false);
      setEditingEmployeeId(null);
      fetchEmployees();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} employee`);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (employee) => {
    setFormData({
      username: employee.username,
      firstName: employee.firstName,
      lastName: employee.lastName,
      password: '', // Don't pre-fill password
      roleId: employee.roleName === 'Admin' ? 1 : 2,
    });
    setEditingEmployeeId(employee.employeeId);
    setIsEditMode(true);
    setShowModal(true);
    setError('');
  };

  const handleDelete = async (employeeId) => {
    if (!window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
      return;
    }

    try {
      setError('');
      setSuccess('');
      setLoading(true);
      await employeeService.deleteEmployee(employeeId);
      
      // Show success popup
      setShowDeletePopup(true);
      
      // Refresh employees list
      await fetchEmployees();
      
      // Hide popup after 3 seconds
      setTimeout(() => setShowDeletePopup(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete employee');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setIsEditMode(false);
    setEditingEmployeeId(null);
    setFormData({ username: '', firstName: '', lastName: '', password: '', roleId: 2 });
    setError('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const InputField = ({ label, icon: Icon, ...props }) => (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-3 text-slate-400" size={18} />
        <input
          {...props}
          className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
        />
      </div>
    </div>
  );

  const adminCount = employees.filter(emp => emp.roleName === 'Admin').length;
  const cashierCount = employees.filter(emp => emp.roleName === 'Cashier').length;
  const activeCount = employees.filter(emp => emp.isActive).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
              <FiUsers size={28} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white">Employee Management</h1>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-semibold rounded-lg transition transform hover:scale-105 shadow-lg"
          >
            <FiPlus size={20} />
            Add Employee
          </button>
        </div>

        {/* Summary Stats */}
        {employees.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-purple-500">
              <p className="text-slate-600 text-sm font-medium mb-2">Total Employees</p>
              <p className="text-3xl font-bold text-slate-800">{employees.length}</p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-red-500">
              <p className="text-slate-600 text-sm font-medium mb-2">Admin Users</p>
              <p className="text-3xl font-bold text-slate-800">{adminCount}</p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-blue-500">
              <p className="text-slate-600 text-sm font-medium mb-2">Cashiers</p>
              <p className="text-3xl font-bold text-slate-800">{cashierCount}</p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-emerald-500">
              <p className="text-slate-600 text-sm font-medium mb-2">Active Employees</p>
              <p className="text-3xl font-bold text-slate-800">{activeCount}</p>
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
                  {isEditMode ? 'Edit Employee' : 'Add New Employee'}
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
                  label="Username"
                  icon={FiUser}
                  type="text"
                  name="username"
                  placeholder="e.g., john_doe"
                  value={formData.username}
                  onChange={handleInputChange}
                  disabled={isEditMode}
                  required={!isEditMode}
                />

                <InputField
                  label="First Name"
                  icon={FiUser}
                  type="text"
                  name="firstName"
                  placeholder="First name"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required
                />

                <InputField
                  label="Last Name"
                  icon={FiUser}
                  type="text"
                  name="lastName"
                  placeholder="Last name"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required
                />

                <div>
                  <InputField
                    label="Password"
                    icon={FiLock}
                    type="password"
                    name="password"
                    placeholder={isEditMode ? "Leave blank to keep current password" : "Secure password"}
                    value={formData.password}
                    onChange={handleInputChange}
                    required={!isEditMode}
                  />
                  {isEditMode && (
                    <p className="text-xs text-slate-500 mt-1">Leave blank to keep current password</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Role</label>
                  <div className="relative">
                    <FiShield className="absolute left-3 top-3 text-slate-400 pointer-events-none" size={18} />
                    <select
                      name="roleId"
                      value={formData.roleId}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition appearance-none"
                    >
                      <option value="1">Admin</option>
                      <option value="2">Cashier</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-6 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <FiLoader className="animate-spin" size={18} />
                      {isEditMode ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      <FiPlus size={18} />
                      {isEditMode ? 'Update Employee' : 'Create Employee'}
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
              <label className="block text-sm font-semibold text-slate-700 mb-2">Search Employees</label>
              <input
                type="text"
                placeholder="Search by name, username, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
              />
            </div>

            {/* Filter Role */}
            <div className="flex-1 min-w-0">
              <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                <FiFilter size={16} />
                Filter by Role
              </label>
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition appearance-none"
              >
                <option value="ALL">All Roles</option>
                <option value="Admin">Admin</option>
                <option value="Cashier">Cashier</option>
              </select>
            </div>

            {/* Filter Status */}
            <div className="flex-1 min-w-0">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Filter by Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition appearance-none"
              >
                <option value="ALL">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>

            {/* Sort By */}
            <div className="flex-1 min-w-0">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition appearance-none"
              >
                <option value="name">Full Name</option>
                <option value="username">Username</option>
                <option value="role">Role</option>
                <option value="id">Employee ID</option>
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
                      ? 'bg-purple-500 text-white shadow-lg'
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
                      ? 'bg-purple-500 text-white shadow-lg'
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

        {/* Employees Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {loading && !employees.length ? (
            <div className="flex flex-col items-center justify-center py-16">
              <FiLoader className="animate-spin text-purple-500 mb-3" size={32} />
              <p className="text-slate-600">Loading employees...</p>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <FiUsers className="text-slate-300 mb-3" size={48} />
              <p className="text-slate-500 font-medium">No employees found</p>
              <p className="text-slate-400 text-sm mt-1">
                {searchTerm || filterRole !== 'ALL' || filterStatus !== 'ALL' ? 'Try adjusting your filters or search term' : 'Add your first employee to get started'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Username</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">First Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Last Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Role</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Status</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp, index) => (
                    <tr
                      key={emp.employeeId}
                      className={`border-b border-slate-200 hover:bg-slate-50 transition ${
                        index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span className="font-medium text-slate-800">#{emp.employeeId}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-700">{emp.username}</td>
                      <td className="px-6 py-4 text-slate-700">{emp.firstName}</td>
                      <td className="px-6 py-4 text-slate-700">{emp.lastName}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                            emp.roleName === 'Admin'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {emp.roleName}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                            emp.isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {emp.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(emp)}
                            disabled={loading}
                            className="p-2 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Edit employee"
                          >
                            <FiEdit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(emp.employeeId)}
                            disabled={loading}
                            className="p-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete employee"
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
        {filteredEmployees.length > 0 && (
          <div className="mt-4 text-sm text-slate-400">
            Showing <span className="font-semibold text-slate-300">{filteredEmployees.length}</span> of{' '}
            <span className="font-semibold text-slate-300">{employees.length}</span> employees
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
                <h3 className="text-xl font-bold text-slate-900 mb-2">Employee Deleted!</h3>
                <p className="text-slate-600 text-center">The employee has been successfully removed from the system.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Employees;
