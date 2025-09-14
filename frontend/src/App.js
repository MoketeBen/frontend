import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import ProductManagement from './components/ProductManagement';
import StockManagement from './components/StockManagement';
import Sales from './components/Sales';
import Inventory from './components/Inventory';
import Reporting from './components/Reporting';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard setCurrentPage={setCurrentPage} />;
      case 'product-management':
        return <ProductManagement products={products} setProducts={setProducts} />;
      case 'stock-management':
        return <StockManagement products={products} setProducts={setProducts} />;
      case 'sales':
        return <Sales products={products} setProducts={setProducts} sales={sales} setSales={setSales} />;
      case 'inventory':
        return <Inventory products={products} />;
      case 'reporting':
        return <Reporting products={products} sales={sales} />;
      default:
        return <Dashboard setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="App">
      {/* Sidebar Navigation */}
      <div className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <h1>Wings Cafe</h1>
        </div>
        
        <div className="sidebar-nav">
          <nav className="nav-menu">
            <button 
              className={currentPage === 'dashboard' ? 'active' : ''} 
              onClick={() => setCurrentPage('dashboard')}
              data-nav="dashboard"
            >
              <i className="icon-dashboard"></i>
              <span>Dashboard</span>
            </button>
            <button 
              className={currentPage === 'product-management' ? 'active' : ''} 
              onClick={() => setCurrentPage('product-management')}
              data-nav="products"
            >
              <i className="icon-inventory"></i>
              <span>Products</span>
            </button>
            <button 
              className={currentPage === 'stock-management' ? 'active' : ''} 
              onClick={() => setCurrentPage('stock-management')}
              data-nav="stock"
            >
              <i className="icon-stock"></i>
              <span>Stock</span>
            </button>
            <button 
              className={currentPage === 'sales' ? 'active' : ''} 
              onClick={() => setCurrentPage('sales')}
              data-nav="sales"
            >
              <i className="icon-sales"></i>
              <span>Sales</span>
            </button>
            <button 
              className={currentPage === 'inventory' ? 'active' : ''} 
              onClick={() => setCurrentPage('inventory')}
              data-nav="inventory"
            >
              <i className="icon-inventory"></i>
              <span>Inventory</span>
            </button>
            <button 
              className={currentPage === 'reporting' ? 'active' : ''} 
              onClick={() => setCurrentPage('reporting')}
              data-nav="reports"
            >
              <i className="icon-reports"></i>
              <span>Reports</span>
            </button>
          </nav>
        </div>
        
        <div className="sidebar-footer">
          <span className="icon"></span>
          <span>Settings</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
        {/* Top Header */}
        <div className="top-header">
          <div className="header-left">
            <button 
              className="toggle-sidebar"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              ☰
            </button>
            <div className="search-box">
              <i></i>
              <input type="text" placeholder="Search..." />
            </div>
          </div>
          
          <div className="header-right">
            <div className="notification-bell">
              <span></span>
              <div className="notification-badge">3</div>
            </div>
            
            <div className="user-profile">
              <div className="user-avatar">WC</div>
              <div className="user-info">
                <div className="user-name">Admin User</div>
                <div className="user-role">Manager</div>
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="content-wrapper">
          {renderPage()}
        </div>
      </div>
    </div>
  );
}

export default App;