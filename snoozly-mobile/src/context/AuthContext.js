import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi, getApiError } from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // ─── Bootstrap : récupérer token + user au démarrage ────
  useEffect(() => {
    (async () => {
      try {
        const storedToken = await AsyncStorage.getItem('@snoozly_token');
        if (storedToken) {
          setToken(storedToken);
          // Vérifier validité du token
          try {
            const { data } = await authApi.me();
            setUser(data.user);
            await AsyncStorage.setItem('@snoozly_user', JSON.stringify(data.user));
          } catch (e) {
            // Token invalide
            await AsyncStorage.multiRemove(['@snoozly_token', '@snoozly_user']);
            setToken(null);
          }
        }
      } catch (err) {
        console.warn('[Auth] bootstrap error', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const signIn = useCallback(async (email, password) => {
    const { data } = await authApi.signin({ email, password });
    await AsyncStorage.setItem('@snoozly_token', data.token);
    await AsyncStorage.setItem('@snoozly_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const signUp = useCallback(async (email, password, firstName, lastName = '') => {
    const { data } = await authApi.signup({ email, password, firstName, lastName });
    await AsyncStorage.setItem('@snoozly_token', data.token);
    await AsyncStorage.setItem('@snoozly_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const signOut = useCallback(async () => {
    await AsyncStorage.multiRemove(['@snoozly_token', '@snoozly_user']);
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback(async (updates) => {
    const next = { ...user, ...updates };
    setUser(next);
    await AsyncStorage.setItem('@snoozly_user', JSON.stringify(next));
  }, [user]);

  const completeOnboarding = useCallback(async (payload) => {
    const { data } = await authApi.updateOnboarding(payload);
    setUser(data.user);
    await AsyncStorage.setItem('@snoozly_user', JSON.stringify(data.user));
    return data.user;
  }, []);

  const skipOnboarding = useCallback(async () => {
    const { data } = await authApi.skipOnboarding();
    setUser(data.user);
    await AsyncStorage.setItem('@snoozly_user', JSON.stringify(data.user));
    return data.user;
  }, []);

  const updatePreferences = useCallback(async (payload) => {
    const { data } = await authApi.updatePreferences(payload);
    setUser(data.user);
    await AsyncStorage.setItem('@snoozly_user', JSON.stringify(data.user));
    return data.user;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user && !!token,
        signIn,
        signUp,
        signOut,
        updateUser,
        completeOnboarding,
        skipOnboarding,
        updatePreferences,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return ctx;
};
