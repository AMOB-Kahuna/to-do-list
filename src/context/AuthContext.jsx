import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import { mapAuthError } from '../utils/authErrors';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  console.log(user)

  useEffect(() => {
    // TODO: replace with supabase.auth.getSession() once the Supabase client is wired.
    const timer = setTimeout(() => setIsLoading(false), 0);
    return () => clearTimeout(timer);
  }, []);

  const signUp = useCallback(async (name, email, password) => {
    if (!name?.trim()) {
      return { ok: false, error: 'Enter your name.' };
    }
    if (!EMAIL_PATTERN.test(email?.trim() ?? '')) {
      return { ok: false, error: 'Enter a valid email address.' };
    }
    if (!password || password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters.' };
    }

    // TODO: replace with supabase.auth.signUp({ email, password, options: { data: { name } } }) once wired.
    await new Promise((resolve) => setTimeout(resolve, 600));

    setUser({ name: name.trim(), email: email.trim() });
    return { ok: true, user: { name: name.trim(), email: email.trim() } };
  }, []);

  const signIn = useCallback(async (email, password) => {
    if (!email?.trim()) {
      return { ok: false, error: 'Enter your email or username.' };
    }
    if (!password) {
      return { ok: false, error: 'Enter your password.' };
    }

    // TODO: replace with supabase.auth.signInWithPassword({ email, password }) once wired.
    await new Promise((resolve) => setTimeout(resolve, 600));

    setUser({ email: email.trim() });
    return { ok: true, user: { email: email.trim() } };
  }, []);

  const signOut = useCallback(() => {
    // TODO: replace with supabase.auth.signOut() once wired.
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      signIn,
      signUp,
      signOut,
      mapAuthError,
    }),
    [user, isLoading, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
