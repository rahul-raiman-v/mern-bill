import React from "react";
import { useAuthStore } from "./store";
import { api } from "./services/api";
import { CreateInvoicePage, Dashboard, InventoryPage, InvoicesPage, LoginPage } from "./pages";
import "./App.css";

const App: React.FC = () => {
  const { isAuthenticated, logout, user, setUser, token } = useAuthStore();
  const [currentPage, setCurrentPage] = React.useState(window.location.hash.slice(1) || '/');

  const handleHashChange = React.useCallback(() => {
    setCurrentPage(window.location.hash.slice(1) || '/');
  }, []);

  React.useEffect(() => {
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [handleHashChange]);

  React.useEffect(() => {
    const verifyUser = async () => {
      if (token && !user) {
        try {
          const { data } = await api.get('/auth/me');
          setUser(data);
        } catch (error) {
          console.error("Token verification failed", error);
          logout();
        }
      }
    };
    verifyUser();
  }, [token, user, setUser, logout]);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const renderPage = () => {
    if (currentPage.startsWith('/invoices/new')) return <CreateInvoicePage />;
    switch (currentPage) {
      case '/inventory': return <InventoryPage />;
      case '/invoices': return <InvoicesPage />;
      case '/':
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 text-gray-800">
      <aside className="w-64 bg-white shadow-lg flex-shrink-0">
        <div className="p-4 text-2xl font-bold text-blue-600 border-b border-gray-200">Retail Manager</div>
        <nav className="mt-6">
          <a href="#/" className={`block py-2.5 px-4 rounded-r-full mr-4 transition duration-200 hover:bg-blue-50 hover:text-blue-700 ${currentPage === '/' ? 'bg-blue-500 text-white shadow-md' : ''}`}>Dashboard</a>
          <a href="#/invoices" className={`block py-2.5 px-4 rounded-r-full mr-4 transition duration-200 hover:bg-blue-50 hover:text-blue-700 ${currentPage.startsWith('/invoices') ? 'bg-blue-500 text-white shadow-md' : ''}`}>Invoices</a>
          <a href="#/inventory" className={`block py-2.5 px-4 rounded-r-full mr-4 transition duration-200 hover:bg-blue-50 hover:text-blue-700 ${currentPage === '/inventory' ? 'bg-blue-500 text-white shadow-md' : ''}`}>Inventory</a>
        </nav>
        <div className="absolute bottom-0 w-64 p-4 border-t border-gray-200">
          <p className="text-sm text-gray-600 font-semibold">{user?.name}</p>
          <button onClick={logout} className="w-full mt-2 text-left text-red-500 hover:underline">Logout</button>
        </div>
      </aside>
      
      <main className="flex-1 overflow-y-auto">
        {renderPage()}
      </main>
    </div>
  );
};

export default App;
