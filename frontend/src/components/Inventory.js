// Inventory.js
import React, { useState, useEffect } from 'react';

const Inventory = ({ products, setProducts }) => {
  const [categories, setCategories] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [outOfStockProducts, setOutOfStockProducts] = useState([]);
  const [totalInventoryValue, setTotalInventoryValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch inventory data on component mount
  useEffect(() => {
    fetchInventoryData();
  }, []);

  const fetchInventoryData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch low stock products
      const lowStockResponse = await fetch('http://localhost:5000/api/products-low-stock');
      if (!lowStockResponse.ok) throw new Error('Failed to fetch low stock products');
      const lowStockData = await lowStockResponse.json();
      setLowStockProducts(lowStockData);

      // Calculate out of stock products
      const outOfStock = products.filter(p => parseInt(p.quantity) === 0);
      setOutOfStockProducts(outOfStock);

      // Calculate categories
      const uniqueCategories = [...new Set(products.map(p => p.category))];
      setCategories(uniqueCategories);

      // Calculate total inventory value
      const totalValue = products.reduce((sum, p) => sum + (parseFloat(p.price) * parseInt(p.quantity)), 0);
      setTotalInventoryValue(totalValue);

    } catch (error) {
      setError('Error fetching inventory data: ' + error.message);
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Refresh inventory data when products change
  useEffect(() => {
    if (products.length > 0) {
      const outOfStock = products.filter(p => parseInt(p.quantity) === 0);
      setOutOfStockProducts(outOfStock);
      
      const uniqueCategories = [...new Set(products.map(p => p.category))];
      setCategories(uniqueCategories);
      
      const totalValue = products.reduce((sum, p) => sum + (parseFloat(p.price) * parseInt(p.quantity)), 0);
      setTotalInventoryValue(totalValue);
    }
  }, [products]);

  if (loading) {
    return <div className="form-container">Loading inventory data...</div>;
  }

  return (
    <div>
      {error && (
        <div className="error-banner">
          {error}
          <button onClick={() => setError('')}>Dismiss</button>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Products</h3>
          <p>{products.length}</p>
        </div>
        <div className="stat-card">
          <h3>Low Stock Items</h3>
          <p>{lowStockProducts.length}</p>
        </div>
        <div className="stat-card">
          <h3>Out of Stock</h3>
          <p>{outOfStockProducts.length}</p>
        </div>
        <div className="stat-card">
          <h3>Total Inventory Value</h3>
          <p>M{totalInventoryValue.toFixed(2)}</p>
        </div>
      </div>

      <div className="form-container">
        <button onClick={fetchInventoryData} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh Inventory Data'}
        </button>
      </div>

      {lowStockProducts.length > 0 && (
        <div className="form-container">
          <h2>Low Stock Alert</h2>
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {lowStockProducts.map(p => (
                <tr key={p.id} className="low-stock">
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>{p.quantity}</td>
                  <td>
                    {parseInt(p.quantity) === 0 
                      ? 'Out of Stock' 
                      : 'Low Stock'
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {outOfStockProducts.length > 0 && (
        <div className="form-container">
          <h2>Out of Stock Items</h2>
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {outOfStockProducts.map(p => (
                <tr key={p.id} className="out-of-stock">
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>M{p.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="form-container">
        <h2>Inventory by Category</h2>
        {categories.map(category => {
          const categoryProducts = products.filter(p => p.category === category);
          const categoryValue = categoryProducts.reduce(
            (sum, p) => sum + (parseFloat(p.price) * parseInt(p.quantity)), 0
          );
          const categoryCount = categoryProducts.length;
          
          return (
            <div key={category} style={{ marginBottom: '2rem' }}>
              <h3>{category} ({categoryCount} items, Total Value: M{categoryValue.toFixed(2)})</h3>
              <table>
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Value</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryProducts.map(p => (
                    <tr key={p.id} className={parseInt(p.quantity) < 10 ? 'low-stock' : ''}>
                      <td>{p.name}</td>
                      <td>M{p.price}</td>
                      <td>{p.quantity}</td>
                      <td>M{(parseFloat(p.price) * parseInt(p.quantity)).toFixed(2)}</td>
                      <td>
                        {parseInt(p.quantity) === 0 
                          ? 'Out of Stock' 
                          : parseInt(p.quantity) < 10 
                            ? 'Low Stock' 
                            : 'In Stock'
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>

      <div className="form-container">
        <h2>Inventory Summary</h2>
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Number of Products</th>
              <th>Total Quantity</th>
              <th>Total Value</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(category => {
              const categoryProducts = products.filter(p => p.category === category);
              const totalQuantity = categoryProducts.reduce((sum, p) => sum + parseInt(p.quantity), 0);
              const totalValue = categoryProducts.reduce(
                (sum, p) => sum + (parseFloat(p.price) * parseInt(p.quantity)), 0
              );
              
              return (
                <tr key={category}>
                  <td>{category}</td>
                  <td>{categoryProducts.length}</td>
                  <td>{totalQuantity}</td>
                  <td>M{totalValue.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td><strong>Total</strong></td>
              <td><strong>{products.length}</strong></td>
              <td><strong>{products.reduce((sum, p) => sum + parseInt(p.quantity), 0)}</strong></td>
              <td><strong>M{totalInventoryValue.toFixed(2)}</strong></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

export default Inventory;