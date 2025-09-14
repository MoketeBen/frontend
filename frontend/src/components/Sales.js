// Sales.js
import React, { useState, useEffect } from 'react';

const Sales = ({ products, setProducts }) => {
  const [saleItems, setSaleItems] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch sales history on component mount
  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/sales');
      if (response.ok) {
        const salesData = await response.json();
        setSales(salesData);
      } else {
        console.error('Failed to fetch sales');
      }
    } catch (error) {
      console.error('Error fetching sales:', error);
    } finally {
      setLoading(false);
    }
  };

  const addItemToSale = () => {
    if (!selectedProduct || quantity < 1) return;
    
    const product = products.find(p => p.id === selectedProduct);
    if (!product) return;
    
    const existingItemIndex = saleItems.findIndex(item => item.productId === selectedProduct);
    
    if (existingItemIndex >= 0) {
      // Update quantity if product already in sale
      const updatedItems = [...saleItems];
      updatedItems[existingItemIndex].quantity += parseInt(quantity);
      setSaleItems(updatedItems);
    } else {
      // Add new item to sale
      setSaleItems(prev => [
        ...prev,
        {
          productId: selectedProduct,
          name: product.name,
          price: parseFloat(product.price),
          quantity: parseInt(quantity)
        }
      ]);
    }
    
    // Reset selection
    setSelectedProduct('');
    setQuantity(1);
  };

  const removeItem = (productId) => {
    setSaleItems(prev => prev.filter(item => item.productId !== productId));
  };

  const completeSale = async () => {
    if (saleItems.length === 0) return;
    
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/sales', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items: saleItems }),
      });
      
      if (response.ok) {
        const newSale = await response.json();
        
        // Update local state with the new sale
        setSales(prev => [newSale, ...prev]);
        
        // Refresh products to get updated quantities
        const productsResponse = await fetch('http://localhost:5000/api/products');
        if (productsResponse.ok) {
          const updatedProducts = await productsResponse.json();
          setProducts(updatedProducts);
        }
        
        // Reset sale items
        setSaleItems([]);
        alert('Sale completed successfully!');
      } else {
        console.error('Failed to complete sale');
        alert('Error completing sale. Please try again.');
      }
    } catch (error) {
      console.error('Error completing sale:', error);
      alert('Error completing sale. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = saleItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div>
      <div className="form-container">
        <h2>Process Sale</h2>
        <div className="form-group">
          <label>Select Product</label>
          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
          >
            <option value="">Select a product</option>
            {products.filter(p => parseInt(p.quantity) > 0).map(p => (
              <option key={p.id} value={p.id}>
                {p.name} - M{p.price} (Stock: {p.quantity})
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Quantity</label>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            min="1"
            max={selectedProduct ? products.find(p => p.id === selectedProduct)?.quantity || 1 : 1}
          />
        </div>
        <button 
          type="button" 
          onClick={addItemToSale}
          disabled={!selectedProduct || quantity < 1}
        >
          Add to Sale
        </button>
      </div>

      {saleItems.length > 0 && (
        <div className="form-container">
          <h2>Current Sale</h2>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {saleItems.map(item => (
                <tr key={item.productId}>
                  <td>{item.name}</td>
                  <td>M{item.price.toFixed(2)}</td>
                  <td>{item.quantity}</td>
                  <td>M{(item.price * item.quantity).toFixed(2)}</td>
                  <td>
                    <button className="delete" onClick={() => removeItem(item.productId)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="3"><strong>Total</strong></td>
                <td><strong>M{totalAmount.toFixed(2)}</strong></td>
                <td></td>
              </tr>
            </tfoot>
          </table>
          <button 
            onClick={completeSale} 
            style={{ marginTop: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Complete Sale'}
          </button>
        </div>
      )}

      <div className="form-container">
        <h2>Sales History</h2>
        {loading ? (
          <p>Loading sales history...</p>
        ) : sales.length === 0 ? (
          <p>No sales recorded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Items</th>
                <th>Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {sales.map(sale => (
                <tr key={sale.id}>
                  <td>{new Date(sale.date).toLocaleDateString()}</td>
                  <td>
                    {sale.items && sale.items.map(item => (
                      <div key={item.product_id || item.id}>
                        {item.product_name} (x{item.quantity})
                      </div>
                    ))}
                  </td>
                  <td>M{sale.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Sales;