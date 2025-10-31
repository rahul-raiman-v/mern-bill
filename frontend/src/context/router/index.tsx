import { useEffect, useState, type FC, type ReactNode } from "react";
import { RouterContext, useRouter } from "../index";

export interface RouterContextType {
  path: string;
  navigate: (newPath: string) => void;
}




export const RouterProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [path, setPath] = useState(globalThis.location.hash.slice(1) || '/');

  useEffect(() => {
    const handleHashChange = () => setPath(globalThis.location.hash.slice(1) || '/');
    globalThis.addEventListener('hashchange', handleHashChange);
    // Set initial path
    if (globalThis.location.hash === '') {
      globalThis.location.hash = '#/';
    }
    handleHashChange(); // Sync on initial load
    return () => globalThis.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (newPath: string) => {
    globalThis.location.hash = newPath;
  };

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  );
};

export const Route: FC<{ path: string; component: ReactNode }> = ({ path, component }) => {
  const { path: currentPath } = useRouter()!;
  return currentPath === path ? <>{component}</> : null;
};