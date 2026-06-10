import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api, { authApi, horsesApi, setAuthToken } from "../services/api";

const TOKEN_KEY = "equischedule_token";
const USER_KEY = "equischedule_user";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSetupLoading, setIsSetupLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  useEffect(() => {
    bootstrapAuth();
  }, []);

  const bootstrapAuth = async () => {
    try {
      const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
      const storedUser = await AsyncStorage.getItem(USER_KEY);

      if (storedToken) {
        setAuthToken(storedToken);
        setToken(storedToken);
      }

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to restore auth state", error);
    } finally {
      setIsLoading(false);
    }
  };

  const persistAuth = async (nextToken, nextUser) => {
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);

    await AsyncStorage.multiSet([
      [TOKEN_KEY, nextToken],
      [USER_KEY, JSON.stringify(nextUser)],
    ]);
  };

  const getSetupKey = (nextUser = user) => `equischedule_setup_${nextUser?._id}`;

  const refreshSetupStatus = async (nextUser = user) => {
    if (!nextUser) {
      setNeedsSetup(false);
      setIsSetupLoading(false);
      return;
    }

    try {
      setIsSetupLoading(true);

      if (nextUser.role === "owner") {
        const response = await horsesApi.getAll();
        const horses = response.data || [];
        const storedFlag = await AsyncStorage.getItem(getSetupKey(nextUser));
        setNeedsSetup(horses.length === 0 || storedFlag !== "complete");
      } else {
        const storedFlag = await AsyncStorage.getItem(getSetupKey(nextUser));
        setNeedsSetup(storedFlag !== "complete");
      }
    } catch (error) {
      if (nextUser.role === "owner") {
        const storedFlag = await AsyncStorage.getItem(getSetupKey(nextUser));
        setNeedsSetup(storedFlag !== "complete");
      } else {
        const storedFlag = await AsyncStorage.getItem(getSetupKey(nextUser));
        setNeedsSetup(storedFlag !== "complete");
      }
    } finally {
      setIsSetupLoading(false);
    }
  };

  const markSetupComplete = async (nextUser = user) => {
    if (!nextUser) {
      return;
    }

    await AsyncStorage.setItem(getSetupKey(nextUser), "complete");
    setNeedsSetup(false);
    setIsSetupLoading(false);
  };

  const login = async (credentials) => {
    const response = await authApi.login(credentials);
    const nextToken = response.data.token;
    const nextUser = response.data.user;

    await persistAuth(nextToken, nextUser);
    await refreshSetupStatus(nextUser);

    return response.data;
  };

  const register = async (payload) => {
    const response = await authApi.register(payload);
    const nextToken = response.data.token;
    const nextUser = response.data.user;

    if (nextToken && nextUser) {
      await persistAuth(nextToken, nextUser);
      await AsyncStorage.removeItem(getSetupKey(nextUser));
      await refreshSetupStatus(nextUser);
    }

    return response.data;
  };

  const logout = async () => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    setNeedsSetup(false);
    setIsSetupLoading(false);
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  };

  useEffect(() => {
    if (!token || !user) {
      setIsSetupLoading(false);
      return;
    }

    refreshSetupStatus();
  }, [token, user?._id]);

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await logout();
        }

        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptor);
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      isLoading,
      isSetupLoading,
      needsSetup,
      login,
      register,
      logout,
      refreshSetupStatus,
      markSetupComplete,
    }),
    [user, token, isLoading, isSetupLoading, needsSetup]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
