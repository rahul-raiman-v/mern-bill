import React from 'react';

export const Dashboard: React.FC = () => {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl text-gray-600 font-semibold">Total Sales</h2>
          <p className="text-4xl text-blue-500 font-bold mt-2">$0.00</p>
          <p className="text-sm text-gray-400 mt-1">Metrics coming soon</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl text-gray-600 font-semibold">Total Invoices</h2>
          <p className="text-4xl text-green-500 font-bold mt-2">0</p>
          <p className="text-sm text-gray-400 mt-1">Metrics coming soon</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl text-gray-600 font-semibold">Low Stock Items</h2>
          <p className="text-4xl text-yellow-500 font-bold mt-2">0</p>
          <p className="text-sm text-gray-400 mt-1">Metrics coming soon</p>
        </div>
      </div>
      <div className="mt-8 bg-white p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="flex space-x-4">
          <a href="#/invoices/new" className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform hover:scale-105">New Invoice</a>
          <a href="#/inventory" className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform hover:scale-105">Manage Inventory</a>
        </div>
      </div>
    </div>
  );
}

