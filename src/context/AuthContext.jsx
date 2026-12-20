import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import { mapAuthError } from '../utils/authErrors';
import { supabase } from '../lib/supabase';
import { signInWithEmail, signInWithGoogle as signInWithGoogleRequest, signOutUser, signUpNewUser } from '../services/authService';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) console.error(error);
        setUser(data.session?.user ?? null);
        setIsLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        console.error(error);
        setUser(null);
        setIsLoading(false);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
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

    const userSignUp = await signUpNewUser(email, password, name);
    if (!userSignUp.ok) return userSignUp;

    if (!userSignUp.data.session) {
      return { ok: false, error: 'Please confirm your email before continuing.' };
    }

    const user = userSignUp.data.user;
    setUser(user);
    return { ok: true, user };
  }, []);

  const signIn = useCallback(async (email, password) => {
    if (!email?.trim()) {
      return { ok: false, error: 'Enter your email or username.' };
    }
    if (!password) {
      return { ok: false, error: 'Enter your password.' };
    }

    const userSignIn = await signInWithEmail(email, password);
    if (!userSignIn.ok) return userSignIn;

    if (!userSignIn.data.session) {
      return { ok: false, error: 'Unable to sign in. Please try again.' };
    }

    const user = userSignIn.data.user;
    setUser(user);
    return { ok: true, user };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    return signInWithGoogleRequest();
  }, []);

  const signOut = useCallback( async () => {
    const userSignOut = await signOutUser();
    if (userSignOut.ok) setUser(null);
    return userSignOut;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      mapAuthError,
    }),
    [user, isLoading, signIn, signUp, signInWithGoogle, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
