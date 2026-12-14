// AuthContext.jsx
// ---------------------------------------------------------------
// CONTEXT = a way to share data with ANY component without passing
// it down through every level as props. Here we share:
//   user      - the logged-in user (or null)
//   loading   - true while we check a saved token on page load
//   login / register / logout functions
//
// Any component can do:  const { user, logout } = useAuth();
// ---------------------------------------------------------------
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setUnauthorizedHandler, tokenStore } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // useEffect with [] runs ONCE when the app starts.
  // If a token was saved from last time, ask the server who it belongs to.
  useEffect(() => {
    setUnauthorizedHandler(logout);

    if (!tokenStore.get()) {
      setLoading(false);
      return;
    }
    api
      .me()
      .then((data) => setUser(data.user))
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, [logout]);

  async function login(email, password) {
    const data = await api.login({ email, password });
    tokenStore.set(data.token);
    setUser(data.user);
  }

  async function register(name, email, password) {
    const data = await api.register({ name, email, password });
    tokenStore.set(data.token);
    setUser(data.user);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
