import { useEffect, useState, type FC, type ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { Route, RouterProvider, useRouter } from "./context";
import { CreateInvoicePage, CustomersPage, Dashboard, InventoryPage, InvoicesPage, LoginPage, PurchasePage, ReportsPage } from "./pages";
import { useAuthStore } from "./store";
import { AppLayout } from "./components";
import "./App.css";

const App: FC = () => {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const initialize = useAuthStore((state) => state.initialize);
  const { path } = useRouter()!;

  useEffect(() => {
    initialize();
  }, [initialize]);

  // A simple component to handle redirects
  const Redirect: FC<{ to: string }> = ({ to }) => {
    const { navigate } = useRouter()!;
    useEffect(() => {
      navigate(to);
    }, [navigate, to]);
    return null;
  };

  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
      {!isAuthenticated && <Redirect to="/login" />}
      {isAuthenticated && path === '/login' && <Redirect to="/" />}

      {isAuthenticated ? (
        <AppLayout>
          <Route path="/" component={<Dashboard />} />
          <Route path="/inventory" component={<InventoryPage />} />
          <Route path="/invoices" component={<InvoicesPage />} />
          <Route path="/invoices/new" component={<CreateInvoicePage />} />
          <Route path="/reports" component={<ReportsPage/>} />
          <Route path="/customers" component={<CustomersPage />} />
          <Route path="/purchases" component={<PurchasePage />} />
        </AppLayout>
      ) : (
        <Route path="/login" component={<LoginPage />} />
      )}
    </>
  );
};

// ErrorBoundary wrapper for the app
const ErrorBoundary: FC<{ children: ReactNode }> = ({ children }) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const errorHandler = (error: ErrorEvent) => {
      console.error("Caught by Error Boundary:", error);
      setHasError(true);
    };
    globalThis.addEventListener('error', errorHandler);
    return () => globalThis.removeEventListener('error', errorHandler);
  }, []);

  if (hasError) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-red-100">
        <div className="p-8 bg-white rounded-lg shadow-xl text-center">
          <h1 className="text-3xl font-bold text-red-600">Oops! Something went wrong.</h1>
          <p className="mt-4 text-gray-700">Please refresh the page to continue.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

// Final App export with Providers
const ProvidedApp: FC = () => (
  <ErrorBoundary>
    <RouterProvider>
      <App />
    </RouterProvider>
  </ErrorBoundary>
);

export default ProvidedApp;
