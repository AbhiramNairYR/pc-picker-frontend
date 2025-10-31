// src/api.js
import axios from 'axios';

// Set up the base URL for your server
// BEFORE
// const API = axios.create({ baseURL: 'http://localhost:5000/api' });

// AFTER
const API = axios.create({ 
  baseURL: 'https://pc-picker-server.onrender.com/api' 
});

// This is a powerful interceptor that automatically adds the
// "Authorization: Bearer <token>" header to every request
// if the user is logged in.
API.interceptors.request.use((req) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    req.headers.Authorization = `Bearer ${user.token}`;
  }
  return req;
});

// --- AUTH ---
export const login = (formData) => API.post('/auth/login', formData);
export const register = (formData) => API.post('/auth/register', formData);

// --- PARTS (Public) ---
// We pass params for category, search, sort
export const getParts = (params) => API.get('/parts', { params });
export const getPartById = (id) => API.get(`/parts/${id}`);

// --- USER BUILD (Protected) ---
export const getUserBuild = () => API.get('/users/build');
export const updateUserBuild = (partId, categoryKey) => 
  API.put('/users/build', { partId: partId, category: categoryKey });

// --- ADMIN (Protected & Admin) ---
export const adminGetUsers = () => API.get('/users');
export const adminUpdateUser = (id, data) => API.put(`/users/${id}`, data);
export const adminDeleteUser = (id) => API.delete(`/users/${id}`);

export const adminCreatePart = (partData) => API.post('/parts', partData);
export const adminUpdatePart = (id, partData) => API.put(`/parts/${id}`, partData);
export const adminDeletePart = (id) => API.delete(`/parts/${id}`);
