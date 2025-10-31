import { createContext, useContext } from "react";
import type { RouterContextType } from "./router";

export const RouterContext = createContext<RouterContextType | null>(null);
export const useRouter = () => useContext(RouterContext);

export { RouterProvider, Route } from "./router";