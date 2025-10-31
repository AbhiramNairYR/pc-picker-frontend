// src/components/PartSearch.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import * as api from '../api';

function PartSearch() {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Get query params from URL
  const categoryName = searchParams.get('category');
  const categoryKey = searchParams.get('key');
  
  // State for search and sort
  const [searchTerm, setSearchTerm] = useState('');
  const [sort, setSort] = useState('popular'); // 'popular' is a default

  useEffect(() => {
    const fetchParts = async () => {
      setLoading(true);
      try {
        const params = {
          category: categoryName,
          search: searchTerm || undefined, 
          sort: sort || undefined,       
        };
        const { data } = await api.getParts(params);
        setParts(data);
      } catch (error) {
        console.error('Failed to fetch parts', error);
      } finally {
        setLoading(false);
      }
    };

    if (categoryName) {
      fetchParts();
    }
  }, [categoryName, searchTerm, sort]); // These dependencies are correct

  // This is the function for the "Add" button
  const handleAddPart = async (partId) => {
    try {
      await api.updateUserBuild(partId, categoryKey);
      // After adding, redirect back to the build page
      navigate('/');
    } catch (error) {
      console.error('Failed to add part', error);
    }
  };

  return (
    <div>
      <h1 className="mb-4">Choose {categoryName}</h1>
      
      {/* Search and Sort Bar */}
      <div className="row g-3 mb-3">
        <div className="col-md-6">
          <input 
            type="text" 
            className="form-control" 
            placeholder={`Search for ${categoryName}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <select 
            className="form-select" 
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="popular">Most Popular</option>
            <option value="name">Name (A-Z)</option>
            <option value="-name">Name (Z-A)</option>
            <option value="price">Price (Low-High)</option>
            <option value="-price">Price (High-Low)</option>
            <option value="-rating">Rating (High-Low)</option>
          </select>
        </div>
      </div>

      {/* Parts List Table */}
      <div className="table-responsive">
        <table className="table table-hover">
          <thead className="table-light">
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Specs</th>
              <th scope="col">Price</th>
              <th scope="col"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="4">Loading parts...</td></tr>
            ) : parts.length === 0 ? (
              <tr><td colSpan="4">No parts found.</td></tr>
            ) : (
              parts.map((part) => (
                <tr key={part._id} style={{ verticalAlign: 'middle' }}>
                  <td>
                    <div className="d-flex align-items-center">
                      <img 
                        src={part.imageUrl || 'https://via.placeholder.com/50'} 
                        alt={part.name} 
                        style={{width: '50px', height: '50px', objectFit: 'cover', marginRight: '15px'}} 
                      />
                      <div>
                        <strong>{part.name}</strong>
                        <div className="text-muted small">
                          Rating: {part.rating} ({part.ratingCount} reviews)
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    {/* Render dynamic specs. This is a simple version. */}
                    <ul className="list-unstyled mb-0 small">
                      {part.specs && Object.entries(part.specs).map(([key, value]) => (
                        <li key={key}><strong>{key}:</strong> {value.toString()}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="fw-bold">${part.price.toFixed(2)}</td>
                  <td>
                    <button 
                      className="btn btn-primary"
                      onClick={() => handleAddPart(part._id)}
                    >
                      Add
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PartSearch;