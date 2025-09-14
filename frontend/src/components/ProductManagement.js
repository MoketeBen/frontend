// ProductManagement.js
import React, { useState, useEffect } from 'react';

const ProductManagement = ({ products, setProducts }) => {
  const [product, setProduct] = useState({
    id: '',
    name: '',
    description: '',
    category: '',
    price: '',
    quantity: ''
  });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const categories = ['Coffee', 'Tea', 'Pastry', 'Sandwich', 'Salad', 'Smoothie', 'Other'];

  // Fetch products on component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/products');
      if (response.ok) {
        const productsData = await response.json();
        setProducts(productsData);
      } else {
        setError('Failed to fetch products');
      }
    } catch (error) {
      setError('Error fetching products: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      setLoading(true);
      
      if (editing) {
        // Update existing product
        const response = await fetch(`http://localhost:5000/api/products/${product.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(product),
        });
        
        if (response.ok) {
          const updatedProduct = await response.json();
          setProducts(prev => prev.map(p => p.id === product.id ? updatedProduct : p));
          alert('Product updated successfully!');
        } else {
          setError('Failed to update product');
          return;
        }
      } else {
        // Add new product
        const response = await fetch('http://localhost:5000/api/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(product),
        });
        
        if (response.ok) {
          const newProduct = await response.json();
          setProducts(prev => [...prev, newProduct]);
          alert('Product added successfully!');
        } else {
          setError('Failed to add product');
          return;
        }
      }
      
      // Reset form
      setProduct({
        id: '',
        name: '',
        description: '',
        category: '',
        price: '',
        quantity: ''
      });
      setEditing(false);
      
    } catch (error) {
      setError('Error saving product: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setProduct(product);
    setEditing(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }
    
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setProducts(prev => prev.filter(p => p.id !== id));
        alert('Product deleted successfully!');
      } else {
        setError('Failed to delete product');
      }
    } catch (error) {
      setError('Error deleting product: ' + error.message);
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
      
      <div className="form-container">
        <h2>{editing ? 'Edit Product' : 'Add New Product'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Product Name</label>
            <input
              type="text"
              name="name"
              value={product.name}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={product.description}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select
              name="category"
              value={product.category}
              onChange={handleChange}
              required
              disabled={loading}
            >
              <option value="">Select Category</option>
              {categories.map((cat, index) => (
                <option key={index} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Price (M)</label>
            <input
              type="number"
              name="price"
              value={product.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label>Initial Quantity</label>
            <input
              type="number"
              name="quantity"
              value={product.quantity}
              onChange={handleChange}
              min="0"
              required
              disabled={loading}
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? 'Processing...' : (editing ? 'Update Product' : 'Add Product')}
          </button>
          {editing && (
            <button 
              type="button" 
              onClick={() => {
                setProduct({
                  id: '',
                  name: '',
                  description: '',
                  category: '',
                  price: '',
                  quantity: ''
                });
                setEditing(false);
              }}
              disabled={loading}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="form-container">
        <h2>Product List</h2>
        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products added yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>M{p.price}</td>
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
                  <td>
                    <button 
                      onClick={() => handleEdit(p)}
                      disabled={loading}
                    >
                      Edit
                    </button>
                    <button 
                      className="delete" 
                      onClick={() => handleDelete(p.id)}
                      disabled={loading}
                    >
                      Delete
                    </button>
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

export default ProductManagement;