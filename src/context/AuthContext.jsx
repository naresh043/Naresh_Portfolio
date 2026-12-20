import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import {
  AUTH_EXPIRED_EVENT,
  TOKEN_STORAGE_KEY,
  fetchAdminMe,
  isApiConfigured,
  loginAdminRequest,
} from "../services/api";

const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  checking: false,
  login: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() =>
    Boolean(token && isApiConfigured())
  );

  useEffect(() => {
    let active = true;
    if (!token || !isApiConfigured()) {
      return undefined;
    }

    fetchAdminMe()
      .then((res) => {
        if (active) setUser(res.user);
      })
      .catch(() => {
        try {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
        } catch {
          // ignore
        }
        if (active) {
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(async (credentials) => {
    const res = await loginAdminRequest(credentials);
    localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const onExpired = () => {
      setToken(null);
      setUser(null);
      setChecking(false);
      toast.error("Admin session expired. Please sign in again.");
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(token && user),
      checking,
      login,
      logout,
    }),
    [user, token, checking, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
