import { useEffect, useMemo, useState } from "react";
import {
  getCurrentUser,
  getRole,
  isAuthenticated,
  login as authLogin,
  logout as authLogout,
} from "@/lib/auth";

import { AuthContext } from "@/components/auth/auth-context";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      if (isAuthenticated()) {
        const currentUser = getCurrentUser();
        setUser(currentUser);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Failed to restore authentication:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      role: user?.role || null,
      isAuthenticated: Boolean(user),

      login: async (email, password) => {
        const nextUser = await authLogin(email, password);

        const normalizedUser = {
          userId: nextUser.userId,
          fullName: nextUser.fullName,
          email: nextUser.email,
          role: nextUser.role,
          emailVerified: nextUser.emailVerified,
        };

        setUser(normalizedUser);

        return nextUser;
      },

      logout: () => {
        authLogout();
        setUser(null);
      },

      getRole,
    }),
    [user, loading],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}