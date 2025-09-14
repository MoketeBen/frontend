// StockManagement.js
import React, { useState, useEffect } from 'react';

const StockManagement = ({ products, setProducts }) => {
  const [selectedProduct, setSelectedProduct] = useState('');
  const [adjustment, setAdjustment] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [stockAdjustments, setStockAdjustments] = useState([]);

  // Fetch low stock products and adjustments on component mount
  useEffect(() => {
    fetchLowStockProducts();
    fetchStockAdjustments();
  }, [products]);

  const fetchLowStockProducts = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/products-low-stock');
      if (response.ok) {
        const lowStockData = await response.json();
        setLowStockProducts(lowStockData);
      } else {
        console.error('Failed to fetch low stock products');
      }
    } catch (error) {
      console.error('Error fetching low stock products:', error);
    }
  };

  const fetchStockAdjustments = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/stock-adjustments');
      if (response.ok) {
        const adjustments = await response.json();
        setStockAdjustments(adjustments);
      } else {
        console.error('Failed to fetch stock adjustments');
      }
    } catch (error) {
      console.error('Error fetching stock adjustments:', error);
    }
  };

  const handleStockAdjustment = async (e) => {
    e.preventDefault();
    
    if (!selectedProduct || !adjustment) return;
    
    const adjustmentValue = parseInt(adjustment);
    if (isNaN(adjustmentValue)) {
      setError('Please enter a valid number for adjustment');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch('http://localhost:5000/api/stock-adjustments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId: selectedProduct,
          adjustment: adjustmentValue,
          reason: reason
        }),
      });
      
      if (response.ok) {
        const updatedProduct = await response.json();
        
        // Update the products list with the new quantity
        setProducts(prev => prev.map(p => 
          p.id === updatedProduct.id ? updatedProduct : p
        ));
        
        // Refresh low stock products and adjustments
        fetchLowStockProducts();
        fetchStockAdjustments();
        
        // Reset form
        setSelectedProduct('');
        setAdjustment('');
        setReason('');
        
        alert('Stock adjustment applied successfully!');
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to apply stock adjustment');
      }
    } catch (error) {
      setError('Error applying stock adjustment: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {error && (
        <div className="error-banner">
          {error}
          <button onClick={() => setError('')}>Dismiss</button>
        </div>
      )}
      
      {lowStockProducts.length > 0 && (
        <div className="alert-banner">
          Warning: {lowStockProducts.length} product(s) are low in stock!
          <ul>
            {lowStockProducts.map(product => (
              <li key={product.id}>
                {product.name} - Only {product.quantity} left
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="form-container">
        <h2>Adjust Stock Levels</h2>
        <form onSubmit={handleStockAdjustment}>
          <div className="form-group">
            <label>Select Product</label>
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              required
              disabled={loading}
            >
              <option value="">Select a product</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} (Current: {p.quantity})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Adjustment Quantity</label>
            <input
              type="number"
              value={adjustment}
              onChange={(e) => setAdjustment(e.target.value)}
              required
              disabled={loading}
            />
            <small>Positive number to add stock, negative to remove</small>
          </div>
          <div className="form-group">
            <label>Reason for Adjustment</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., New shipment, damaged goods, etc."
              disabled={loading}
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? 'Processing...' : 'Apply Adjustment'}
          </button>
        </form>
      </div>

      <div className="form-container">
        <h2>Recent Stock Adjustments</h2>
        {stockAdjustments.length === 0 ? (
          <p>No stock adjustments recorded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Product</th>
                <th>Adjustment</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {stockAdjustments.slice(0, 10).map(adjustment => (
                <tr key={adjustment.id}>
                  <td>{new Date(adjustment.created_at).toLocaleDateString()}</td>
                  <td>{adjustment.product_name}</td>
                  <td className={adjustment.adjustment > 0 ? 'positive-adjustment' : 'negative-adjustment'}>
                    {adjustment.adjustment > 0 ? '+' : ''}{adjustment.adjustment}
                  </td>
                  <td>{adjustment.reason || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="form-container">
        <h2>Current Stock Levels</h2>
        {products.length === 0 ? (
          <p>No products in inventory.</p>
        ) : (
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
              {products.map(p => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td className={parseInt(p.quantity) < 10 ? 'low-stock' : ''}>
                    {p.quantity}
                  </td>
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
        )}
      </div>
    </div>
  );
};

export default StockManagement;