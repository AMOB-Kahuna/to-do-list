import { supabase } from "../lib/supabase";
import { mapAuthError } from "../utils/authErrors";

export async function signUpNewUser(email, password, username) {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },
      },
    });

    if (error) {
      return { ok: false, error: mapAuthError(error) };
    }

    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: mapAuthError(err) };
  }
}

export async function signInWithEmail(email, password) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { ok: false, error: mapAuthError(error) };
    }

    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: mapAuthError(err) };
  }
}

export async function signInWithGoogle() {
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });

    if (error) {
      return { ok: false, error: mapAuthError(error) };
    }

    return { ok: true };
  } catch (err) {
    return { ok: false, error: mapAuthError(err) };
  }
}

export async function signOutUser() {
  try {
    const { error } = await supabase.auth.signOut();
    
    if (error) return { ok: false, error: mapAuthError(error) };

    return { ok: true };
  } catch (err) {
    return { ok: false, error: mapAuthError(err) };
  }
}