// src/App.js
import React, { useState, useEffect, createContext, useContext } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import * as api from './api';

// --- Import Components (We will create these next) ---
import Login from './components/Login';
import Home from './components/Home';
import PartSearch from './components/PartSearch';
import AdminPanel from './components/AdminPanel';
import Header from './components/Header';

// 1. --- Auth Context ---
// This lets us share user data and login/logout functions with all components
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

// 2. --- Protected Route Components ---
// Protects routes for "normal" logged-in users
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

// Protects routes for "admin" users only
function AdminRoute({ children }) {
  const { user } = useAuth();
  return user && user.role === 'admin' ? children : <Navigate to="/" replace />;
}

// 3. --- Main App Component ---
function App() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // On app load, check localStorage for existing user data
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Login function
  const handleLogin = async (formData) => {
    try {
      const { data } = await api.login(formData);
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
      // Redirect to Admin Panel or Home based on role
      if (data.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (error) {
      console.error('Login failed', error);
      alert('Login Failed: ' + error.response?.data?.message || 'Server error');
    }
  };

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const authContextValue = { user, handleLogin, handleLogout };

  return (
    <AuthContext.Provider value={authContextValue}>
      <Header />
      <div className="container mt-4">
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<Login />} />

          {/* Normal User Routes */}
          <Route 
            path="/" 
            element={<ProtectedRoute><Home /></ProtectedRoute>} 
          />
          <Route 
            path="/search" 
            element={<ProtectedRoute><PartSearch /></ProtectedRoute>} 
          />

          {/* Admin Route */}
          <Route 
            path="/admin" 
            element={<AdminRoute><AdminPanel /></AdminRoute>} 
          />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
        </Routes>
      </div>
    </AuthContext.Provider>
  );
}

export default App;