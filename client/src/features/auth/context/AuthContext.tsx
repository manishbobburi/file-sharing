import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  refreshAccessToken,
  setAccessToken,
  setOnUnauthorized,
} from '@/lib/axios';
import { queryClient } from '@/lib/query-client';
import { authApi } from '../api/auth.api';
import { LoginPayload, SignupPayload, User } from '../types/auth.types';

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const initializedRef = useRef(false);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    queryClient.clear();
  }, []);

  useEffect(() => {
    setOnUnauthorized(clearSession);
    return () => setOnUnauthorized(null);
  }, [clearSession]);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const restoreSession = async () => {
      try {
        await refreshAccessToken();
        const me = await authApi.getMe();
        setUser(me);
      } catch {
        clearSession();
      } finally {
        setIsLoading(false);
      }
    };

    void restoreSession();
  }, [clearSession]);

  const login = useCallback(async (payload: LoginPayload) => {
    const { accessToken, user: loggedInUser } = await authApi.login(payload);
    setAccessToken(accessToken);
    setUser(loggedInUser);
  }, []);

  const signup = useCallback(async (payload: SignupPayload) => {
    await authApi.signup(payload);
    const { accessToken, user: loggedInUser } = await authApi.login({
      email: payload.email,
      password: payload.password,
    });
    setAccessToken(accessToken);
    setUser(loggedInUser);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    const me = await authApi.getMe();
    setUser(me);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      signup,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, signup, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
