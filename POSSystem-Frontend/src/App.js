import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Cashier from './pages/Cashier';
import Inventory from './pages/Inventory';
import Employees from './pages/Employees';
import Reports from './pages/Reports';
import Navbar from './components/Navbar';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (user && user !== 'undefined') {
      try {
        setCurrentUser(JSON.parse(user));
        setIsAuthenticated(true);
      } catch (e) {
        localStorage.removeItem('currentUser');
      }
    }
    setLoading(false);
  }, []);

  // Role-based access control helper
  const hasAccess = (allowedRoles) => {
    if (!currentUser || !currentUser.roleName) return false;
    return allowedRoles.includes(currentUser.roleName);
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    localStorage.setItem('currentUser', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('currentUser');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-xl font-semibold text-gray-700">Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      {isAuthenticated && <Navbar user={currentUser} onLogout={handleLogout} />}
      <Routes>
        <Route
          path="/login"
          element={!isAuthenticated ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" />}
        />
        <Route
          path="/dashboard"
          element={isAuthenticated ? <Dashboard user={currentUser} /> : <Navigate to="/login" />}
        />
        <Route
          path="/cashier"
          element={isAuthenticated ? <Cashier user={currentUser} /> : <Navigate to="/login" />}
        />
        <Route
          path="/inventory"
          element={
            isAuthenticated && hasAccess(['Admin']) 
              ? <Inventory user={currentUser} /> 
              : isAuthenticated 
                ? <Navigate to="/dashboard" /> 
                : <Navigate to="/login" />
          }
        />
        <Route
          path="/employees"
          element={
            isAuthenticated && hasAccess(['Admin']) 
              ? <Employees user={currentUser} /> 
              : isAuthenticated 
                ? <Navigate to="/dashboard" /> 
                : <Navigate to="/login" />
          }
        />
        <Route
          path="/reports"
          element={
            isAuthenticated && hasAccess(['Admin']) 
              ? <Reports user={currentUser} /> 
              : isAuthenticated 
                ? <Navigate to="/dashboard" /> 
                : <Navigate to="/login" />
          }
        />
        <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
