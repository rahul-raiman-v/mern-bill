import type { FC, ReactNode } from "react";
import { useAuthStore } from "../../store";
import { useRouter } from "../../context";

export const AppLayout: FC<{ children: ReactNode }> = ({ children }) => {
  const { logout } = useAuthStore();
  const { path, navigate } = useRouter()!;

  const navItems = [
    { name: 'Dashboard', path: '/' },
    { name: 'Inventory', path: '/inventory' },
    { name: 'Invoices', path: '/invoices' },
    { name: 'Reports', path: '/reports' },
    { name: 'Customers', path: '/customers' },
    { name: 'Purchases', path: '/purchases' }
  ];

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      <nav className="w-64 bg-white shadow-lg flex flex-col">
        <div className="p-6">
          <h1 className="text-3xl font-bold text-blue-600">RetailApp</h1>
        </div>
        <ul className="mt-6 flex-1">
          {navItems.map(item => (
            <li key={item.path} className="relative px-6 py-3">
              <a
                href={`#${item.path}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                className={`inline-flex items-center w-full text-lg font-semibold transition-colors duration-150 ${
                  path === item.path ? 'text-blue-600' : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {path === item.path && <span className="absolute inset-y-0 left-0 w-1 bg-blue-600 rounded-r-lg" aria-hidden="true"></span>}
                {item.name}
              </a>
            </li>
          ))}
        </ul>
        <div className="p-6">
          <button onClick={logout} className="w-full py-2 px-4 bg-red-500 text-white font-semibold rounded-lg shadow-md hover:bg-red-600 transition-colors">
            Log Out
          </button>
        </div>
      </nav>
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
};