import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { keycloak } from './keycloak';
import { setAuthTokenGetter } from '../api/client';

interface AuthContextValue {
  initialized: boolean;
  authenticated: boolean;
  token?: string;
  username?: string;
  error?: string;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [initialized, setInitialized] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [token, setToken] = useState<string | undefined>(undefined);
  const [username, setUsername] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    let mounted = true;

    keycloak
      .init({
        onLoad: 'check-sso',
        checkLoginIframe: false,
        pkceMethod: 'S256',
      })
      .then((isAuthenticated: boolean) => {
        if (!mounted) return;
        setAuthenticated(isAuthenticated);
        setToken(keycloak.token);
        setUsername(keycloak.tokenParsed?.preferred_username as string | undefined);
        setError(undefined);
        setAuthTokenGetter(() => keycloak.token);
      })
      .catch((authError: unknown) => {
        if (!mounted) return;
        const message = authError instanceof Error ? authError.message : 'Keycloak is unavailable';
        setError(message);
        setAuthenticated(false);
        setToken(undefined);
        setUsername(undefined);
      })
      .finally(() => {
        if (mounted) setInitialized(true);
      });

    keycloak.onAuthSuccess = () => {
      setAuthenticated(true);
      setToken(keycloak.token);
      setUsername(keycloak.tokenParsed?.preferred_username as string | undefined);
    };

    keycloak.onAuthLogout = () => {
      setAuthenticated(false);
      setToken(undefined);
      setUsername(undefined);
    };

    keycloak.onTokenExpired = async () => {
      try {
        await keycloak.updateToken(30);
        setToken(keycloak.token);
      } catch {
        setAuthenticated(false);
        setToken(undefined);
      }
    };

    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      initialized,
      authenticated,
      token,
      username,
      error,
      login: async () => {
        setError(undefined);
        await keycloak.login({ redirectUri: window.location.origin });
      },
      logout: async () => {
        await keycloak.logout({ redirectUri: window.location.origin });
      },
    }),
    [initialized, authenticated, token, username, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
