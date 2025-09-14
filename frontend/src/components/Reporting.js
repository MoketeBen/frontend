// Reporting.js
import React, { useState, useEffect } from 'react';

const Reporting = () => {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState('all'); // 'today', 'week', 'month', 'all'

  // Fetch data on component mount
  useEffect(() => {
    fetchData();
  }, [timeRange]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch products
      const productsResponse = await fetch('http://localhost:5000/api/products');
      if (!productsResponse.ok) throw new Error('Failed to fetch products');
      const productsData = await productsResponse.json();
      setProducts(productsData);

      // Fetch sales with time filter
      let salesUrl = 'http://localhost:5000/api/sales';
      if (timeRange !== 'all') {
        salesUrl += `?timeRange=${timeRange}`;
      }
      
      const salesResponse = await fetch(salesUrl);
      if (!salesResponse.ok) throw new Error('Failed to fetch sales');
      const salesData = await salesResponse.json();
      setSales(salesData);

    } catch (error) {
      setError('Error fetching data: ' + error.message);
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate various statistics
  const totalProducts = products.length;
  const totalInventoryValue = products.reduce(
    (sum, p) => sum + (parseFloat(p.price) * parseInt(p.quantity)), 0
  );
  const totalSalesValue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const totalItemsSold = sales.reduce(
    (sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
  );

  // Calculate sales by category
  const categorySales = {};
  sales.forEach(sale => {
    sale.items.forEach(item => {
      const product = products.find(p => p.id === item.product_id);
      const category = product ? product.category : 'Unknown';
      
      if (!categorySales[category]) {
        categorySales[category] = {
          quantity: 0,
          revenue: 0
        };
      }
      categorySales[category].quantity += item.quantity;
      categorySales[category].revenue += item.price * item.quantity;
    });
  });

  // Find best selling products
  const productSales = {};
  sales.forEach(sale => {
    sale.items.forEach(item => {
      if (!productSales[item.product_id]) {
        productSales[item.product_id] = {
          name: item.product_name || `Product ${item.product_id}`,
          quantity: 0,
          revenue: 0
        };
      }
      productSales[item.product_id].quantity += item.quantity;
      productSales[item.product_id].revenue += item.price * item.quantity;
    });
  });

  const bestSellingProducts = Object.values(productSales)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);

  const topRevenueProducts = Object.values(productSales)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  // Calculate daily sales trends
  const dailySales = {};
  sales.forEach(sale => {
    const date = new Date(sale.date).toLocaleDateString();
    if (!dailySales[date]) {
      dailySales[date] = {
        total: 0,
        count: 0
      };
    }
    dailySales[date].total += sale.total;
    dailySales[date].count += 1;
  });

  const dailySalesData = Object.entries(dailySales)
    .sort(([dateA], [dateB]) => new Date(dateA) - new Date(dateB))
    .slice(-30); // Last 30 days

  if (loading) {
    return <div className="form-container">Loading reports...</div>;
  }

  return (
    <div>
      {error && (
        <div className="error-banner">
          {error}
          <button onClick={() => setError('')}>Dismiss</button>
        </div>
      )}

      <div className="form-container">
        <h2>Sales and Inventory Reports</h2>
        
        <div className="form-group">
          <label>Time Range:</label>
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            style={{ marginLeft: '10px' }}
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="all">All Time</option>
          </select>
          
          <button 
            onClick={fetchData} 
            disabled={loading}
            style={{ marginLeft: '20px' }}
          >
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>
      </div>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Products</h3>
          <p>{totalProducts}</p>
        </div>
        <div className="stat-card">
          <h3>Inventory Value</h3>
          <p>M{totalInventoryValue.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <h3>Total Sales</h3>
          <p>M{totalSalesValue.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <h3>Items Sold</h3>
          <p>{totalItemsSold}</p>
        </div>
        <div className="stat-card">
          <h3>Total Transactions</h3>
          <p>{sales.length}</p>
        </div>
        <div className="stat-card">
          <h3>Average Sale</h3>
          <p>M{sales.length ? (totalSalesValue / sales.length).toFixed(2) : '0.00'}</p>
        </div>
      </div>

      <div className="form-container">
        <h3>Best Selling Products (by quantity)</h3>
        {bestSellingProducts.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Product</th>
                <th>Quantity Sold</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {bestSellingProducts.map((product, index) => (
                <tr key={index}>
                  <td>#{index + 1}</td>
                  <td>{product.name}</td>
                  <td>{product.quantity}</td>
                  <td>M{product.revenue.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No sales data available.</p>
        )}
      </div>

      <div className="form-container">
        <h3>Top Revenue Products</h3>
        {topRevenueProducts.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Product</th>
                <th>Revenue</th>
                <th>Quantity Sold</th>
              </tr>
            </thead>
            <tbody>
              {topRevenueProducts.map((product, index) => (
                <tr key={index}>
                  <td>#{index + 1}</td>
                  <td>{product.name}</td>
                  <td>M{product.revenue.toFixed(2)}</td>
                  <td>{product.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No sales data available.</p>
        )}
      </div>

      <div className="form-container">
        <h3>Sales by Category</h3>
        {Object.keys(categorySales).length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>Quantity Sold</th>
                <th>Revenue</th>
                <th>% of Total</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(categorySales)
                .sort(([, a], [, b]) => b.revenue - a.revenue)
                .map(([category, data], index) => (
                  <tr key={category}>
                    <td>{category}</td>
                    <td>{data.quantity}</td>
                    <td>M{data.revenue.toFixed(2)}</td>
                    <td>{totalSalesValue ? ((data.revenue / totalSalesValue) * 100).toFixed(1) + '%' : '0%'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          <p>No category sales data available.</p>
        )}
      </div>

      <div className="form-container">
        <h3>Recent Sales ({sales.length} transactions)</h3>
        {sales.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Items</th>
                <th>Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {sales.slice(0, 20).map(sale => (
                <tr key={sale.id}>
                  <td>{new Date(sale.date).toLocaleDateString()}</td>
                  <td>
                    {sale.items && sale.items.map(item => (
                      <div key={item.id}>
                        {item.product_name} (x{item.quantity})
                      </div>
                    ))}
                  </td>
                  <td>M{sale.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No sales recorded yet.</p>
        )}
      </div>

      <div className="form-container">
        <h3>Sales Trends (Last 30 Days)</h3>
        {dailySalesData.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Transactions</th>
                <th>Daily Revenue</th>
              </tr>
            </thead>
            <tbody>
              {dailySalesData.map(([date, data]) => (
                <tr key={date}>
                  <td>{date}</td>
                  <td>{data.count}</td>
                  <td>M{data.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No sales data available for the selected period.</p>
        )}
      </div>
    </div>
  );
};

export default Reporting;