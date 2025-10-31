// src/components/Login.js
import React, { useState } from 'react';
import { useAuth } from '../App';
import * as api from '../api';

function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const { handleLogin } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLogin) {
      // Pass only email and password to the login handler
      handleLogin({ email: formData.email, password: formData.password });
    } else {
      // Register
      try {
        const { data } = await api.register(formData);
        // After successful registration, log them in
        handleLogin({ email: data.email, password: formData.password });
      } catch (error) {
        console.error('Registration failed', error);
        alert('Registration Failed: ' + error.response?.data?.message || 'Server error');
      }
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="card">
          <div className="card-body">
            <h2 className="card-title text-center mb-4">{isLogin ? 'Login' : 'Register'}</h2>
            <form onSubmit={handleSubmit}>
              {!isLogin && (
                <div className="mb-3">
                  <label className="form-label">Username</label>
                  <input
                    type="text"
                    className="form-control"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}
              <div className="mb-3">
                <label className="form-label">Email address</label>
                <input
                  type="email"
                  className="form-control"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-100">
                {isLogin ? 'Login' : 'Register'}
              </button>
            </form>
            <button 
              onClick={() => setIsLogin(!isLogin)} 
              className="btn btn-link w-100 mt-3"
            >
              {isLogin ? 'Need an account? Register' : 'Have an account? Login'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;