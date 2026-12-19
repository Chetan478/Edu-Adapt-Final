import { createContext, useCallback, useEffect, useState } from 'react';
import { authApi } from '../services/authService';

export const AuthContext = createContext(null);

const guestUser = {
  id: null,
  name: '',
  email: '',
  role: '',
  goal: '',
  isAuthenticated: false,
};

function mapUser(data) {
  if (!data?.id || data.is_email_verified !== true) {
    throw new Error('Invalid user response.');
  }

  return {
    id: data.id,
    name: data.full_name,
    email: data.email,
    role: data.role,
    goal: '',
    is_email_verified: data.is_email_verified,
    isAuthenticated: true,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(guestUser);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const data = await authApi.me();

        if (active) setUser(mapUser(data));
      } catch {
        if (active) setUser(guestUser);
      } finally {
        if (active) setInitializing(false);
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const login = async ({ email, password, rememberMe = false }) => {
    const data = await authApi.login({
      email,
      password,
      remember_me: rememberMe,
    });

    setUser(mapUser(data));
    return data;
  };

  const signup = async (data) => {
    return await authApi.register(data);
  };

  // Stable callback: profile-loading effects must not re-run on display-name changes.
  const updateProfile = useCallback(({ name, goal, expectedUserId }) => {
    setUser((prev) => {
      if (!prev.isAuthenticated ||
          (expectedUserId != null && prev.id !== expectedUserId)) return prev;

      const nextName = name ?? prev.name;
      const nextGoal = goal ?? prev.goal;
      if (nextName === prev.name && nextGoal === prev.goal) return prev;

      return { ...prev, name: nextName, goal: nextGoal };
    });
  }, []);

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      if (err.status !== 401) throw err;
    }

    setUser(guestUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        initializing,
        login,
        signup,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
