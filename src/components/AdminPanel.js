// src/components/AdminPanel.js
import React, { useState, useEffect } from 'react';
import * as api from '../api';
import { Modal, Button, Form } from 'react-bootstrap'; // We'll use react-bootstrap for modals

// Re-install react-bootstrap
// npm install react-bootstrap bootstrap

function AdminPanel() {
  const [view, setView] = useState('parts'); // 'parts' or 'users'
  const [parts, setParts] = useState([]);
  const [users, setUsers] = useState([]);
  
  // State for the Part Modal (Create/Edit)
  const [showPartModal, setShowPartModal] = useState(false);
  const [currentPart, setCurrentPart] = useState(null); // null for 'Create', part-object for 'Edit'
  const [partFormData, setPartFormData] = useState({
    name: '',
    category: 'CPU', // Default category
    price: 0,
    imageUrl: '',
    specs: '{}', // Specs as a JSON string for simplicity
  });

  // --- Data Fetching ---
  const fetchParts = async () => {
    try {
      const { data } = await api.getParts({}); // Get all parts
      setParts(data);
    } catch (error) {
      console.error('Failed to fetch parts', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await api.adminGetUsers();
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users', error);
    }
  };

  useEffect(() => {
    if (view === 'parts') {
      fetchParts();
    } else {
      fetchUsers();
    }
  }, [view]); // Refetch when view changes

  // --- Modal Controls ---
  const handleShowPartModal = (part) => {
    if (part) {
      // Edit Mode
      setCurrentPart(part);
      setPartFormData({
        name: part.name,
        category: part.category,
        price: part.price,
        imageUrl: part.imageUrl,
        specs: JSON.stringify(part.specs || {}), // Convert specs object to string
      });
    } else {
      // Create Mode
      setCurrentPart(null);
      setPartFormData({ name: '', category: 'CPU', price: 0, imageUrl: '', specs: '{}' });
    }
    setShowPartModal(true);
  };
  const handleClosePartModal = () => setShowPartModal(false);

  const handleFormChange = (e) => {
    setPartFormData({ ...partFormData, [e.target.name]: e.target.value });
  };

  // --- CRUD Operations ---
  const handlePartSubmit = async (e) => {
    e.preventDefault();
    try {
      // Convert specs string back to object
      const specsObject = JSON.parse(partFormData.specs);
      const dataToSubmit = { ...partFormData, specs: specsObject };

      if (currentPart) {
        // Update
        await api.adminUpdatePart(currentPart._id, dataToSubmit);
      } else {
        // Create
        await api.adminCreatePart(dataToSubmit);
      }
      fetchParts(); // Refresh list
      handleClosePartModal();
    } catch (error) {
      console.error('Failed to save part', error);
      alert('Error: ' + error.response?.data?.message);
    }
  };

  const handleDeletePart = async (id) => {
    if (window.confirm('Are you sure you want to delete this part?')) {
      try {
        await api.adminDeletePart(id);
        fetchParts(); // Refresh list
      } catch (error) {
        console.error('Failed to delete part', error);
      }
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.adminDeleteUser(id);
        fetchUsers(); // Refresh list
      } catch (error) {
        console.error('Failed to delete user', error);
      }
    }
  };
  
  const handleMakeAdmin = async (user) => {
    if (window.confirm(`Make ${user.username} an admin?`)) {
      try {
        await api.adminUpdateUser(user._id, { role: 'admin' });
        fetchUsers(); // Refresh list
      } catch (error) {
        console.error('Failed to make admin', error);
      }
    }
  };

  // --- Part Categories (from your server model) ---
  const categories = [
    'CPU', 'CPU Cooler', 'Motherboard', 'Memory', 'Storage', 'Video Card', 
    'Case', 'Power Supply', 'Operating System', 'Monitor', 'Sound Card', 
    'Wired Network Adapter', 'Wireless Network Adapter', 'Headphones', 
    'Keyboard', 'Mouse', 'Speakers', 'Webcam', 'Case Accessory', 'Case Fan', 
    'Fan Controller', 'Thermal Compound', 'External Storage', 'Optical Drive', 'UPS System'
  ];

  return (
    <div>
      <h1 className="mb-4">Admin Panel</h1>
      
      {/* View Toggler */}
      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button 
            className={`nav-link ${view === 'parts' ? 'active' : ''}`} 
            onClick={() => setView('parts')}
          >
            Manage Parts
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${view === 'users' ? 'active' : ''}`} 
            onClick={() => setView('users')}
          >
            Manage Users
          </button>
        </li>
      </ul>

      {/* === MANAGE PARTS VIEW === */}
      {view === 'parts' && (
        <div>
          <button className="btn btn-primary mb-3" onClick={() => handleShowPartModal(null)}>
            + Create New Part
          </button>
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {parts.map(part => (
                  <tr key={part._id}>
                    <td>{part.name}</td>
                    <td>{part.category}</td>
                    <td>${part.price.toFixed(2)}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-secondary me-2" onClick={() => handleShowPartModal(part)}>Edit</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeletePart(part._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* === MANAGE USERS VIEW === */}
      {view === 'users' && (
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id}>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>
                    {user.role !== 'admin' && (
                      <button className="btn btn-sm btn-outline-success me-2" onClick={() => handleMakeAdmin(user)}>Make Admin</button>
                    )}
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteUser(user._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* === PART CREATE/EDIT MODAL === */}
      <Modal show={showPartModal} onHide={handleClosePartModal}>
        <Modal.Header closeButton>
          <Modal.Title>{currentPart ? 'Edit Part' : 'Create Part'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handlePartSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Part Name</Form.Label>
              <Form.Control type="text" name="name" value={partFormData.name} onChange={handleFormChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Select name="category" value={partFormData.category} onChange={handleFormChange} required>
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Price</Form.Label>
              <Form.Control type="number" step="0.01" name="price" value={partFormData.price} onChange={handleFormChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Image URL</Form.Label>
              <Form.Control type="text" name="imageUrl" value={partFormData.imageUrl} onChange={handleFormChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Specs (as JSON)</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={5} 
                name="specs" 
                value={partFormData.specs} 
                onChange={handleFormChange} 
                placeholder='Example: {"Core Count": 8, "Clock": "4.7 GHz"}'
              />
              <Form.Text>Must be valid JSON. Use {} for no specs.</Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleClosePartModal}>Close</Button>
            <Button variant="primary" type="submit">Save Changes</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

export default AdminPanel;