// Dashboard.js
import React from 'react';

const Dashboard = ({ setCurrentPage }) => {
  const modules = [
    {
      title: 'Product Management',
      description: 'Add, update, or delete products from your inventory',
      page: 'product-management'
    },
    {
      title: 'Stock Management',
      description: 'Track and manage your stock levels',
      page: 'stock-management'
    },
    {
      title: 'Sales',
      description: 'Record sales and process transactions',
      page: 'sales'
    },
    {
      title: 'Inventory',
      description: 'View current inventory status and levels',
      page: 'inventory'
    },
    {
      title: 'Reporting',
      description: 'Generate reports and view analytics',
      page: 'reporting'
    }
  ];

  return (
    <div className="dashboard">
      <h2>Wings Cafe Dashboard</h2>
      <p>Welcome to the Wings Cafe Inventory Management System. Select a module to get started.</p>
      
      <div className="modules-grid">
        {modules.map((module, index) => (
          <div 
            key={index} 
            className="module-card"
            onClick={() => setCurrentPage(module.page)}
          >
            <h3>{module.title}</h3>
            <p>{module.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;