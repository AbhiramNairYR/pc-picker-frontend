// src/components/Home.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../api';

// This maps the keys from your schema to the display names
const partCategories = [
  { key: 'cpu', name: 'CPU' },
  { key: 'cpuCooler', name: 'CPU Cooler' },
  { key: 'motherboard', name: 'Motherboard' },
  { key: 'memory', name: 'Memory' },
  { key: 'storage', name: 'Storage' },
  { key: 'videoCard', name: 'Video Card' },
  { key: 'case', name: 'Case' },
  { key: 'powerSupply', name: 'Power Supply' },
  { key: 'operatingSystem', name: 'Operating System' },
  { key: 'monitor', name: 'Monitor' },
];

function Home() {
  const [build, setBuild] = useState({});
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();

  // Fetch build on component load
  useEffect(() => {
    const fetchBuild = async () => {
      try {
        const { data } = await api.getUserBuild();
        setBuild(data);
        calculateTotal(data); // Make sure calculateTotal is defined outside this component or also moved in/added as dependency
      } catch (error) {
        console.error('Failed to fetch build', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBuild();
  }, []); // <-- You may need to add calculateTotal to this array if it's defined in the component

  const calculateTotal = (currentBuild) => {
    let sum = 0;
    for (const key in currentBuild) {
      if (currentBuild[key] && typeof currentBuild[key] === 'object') {
        sum += currentBuild[key].price || 0;
      }
    }
    setTotal(sum.toFixed(2));
  };

  // This is the function for the "+ Choose a CPU" button
  const handleChoosePart = (categoryKey, categoryName) => {
    navigate(`/search?category=${categoryName}&key=${categoryKey}`);
  };

  // Remove a part from the build
  const handleRemovePart = async (categoryKey) => {
    try {
      // Pass 'null' as the partId to remove it
      const { data } = await api.updateUserBuild(null, categoryKey);
      setBuild(data);
      calculateTotal(data);
    } catch (error) {
      console.error('Failed to remove part', error);
    }
  };
  
  if (loading) return <p>Loading your build...</p>;

  return (
    <div>
      <h1 className="mb-4">Your PC Build</h1>
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Component</th>
              <th scope="col">Selection</th>
              <th scope="col">Price</th>
              <th scope="col"></th>
            </tr>
          </thead>
          <tbody>
            {partCategories.map((category) => {
              const part = build[category.key];
              return (
                <tr key={category.key}>
                  {/* 1. Component Name (e.g., "CPU") */}
                  <td className="fw-bold">{category.name}</td>
                  
                  {/* 2. Selection (Button or Part Name) */}
                  <td>
                    {part ? (
                      <div className="d-flex align-items-center">
                        <img src={part.imageUrl || 'https://via.placeholder.com/40'} alt={part.name} style={{width: '40px', height: '40px', objectFit: 'cover', marginRight: '10px'}} />
                        <span>{part.name}</span>
                      </div>
                    ) : (
                      <button 
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleChoosePart(category.key, category.name)}
                      >
                        + Choose {category.name}
                      </button>
                    )}
                  </td>
                  
                  {/* 3. Price */}
                  <td>
                    {part ? `$${part.price.toFixed(2)}` : '—'}
                  </td>
                  
                  {/* 4. Remove Button */}
                  <td>
                    {part && (
                      <button 
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleRemovePart(category.key)}
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
          {/* Total Price Row */}
          <tfoot>
            <tr className="table-light">
              <td colSpan="2" className="text-end fw-bold">Total Price:</td>
              <td className="fw-bold">${total}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

export default Home;