import { createContext } from "react";

export const AuthContext = createContext({
  user: null,
  loading: true,
  role: null,
  isAuthenticated: false,
  login: async () => {
    throw new Error("AuthProvider is not mounted.");
  },
  logout: () => {},
  getRole: () => null,
});