// REMINDERS FOR CODE GENERATION (Apply ALL below):
// - Place all hooks (useState, useEffect, etc.) BEFORE any conditional returns (such as redirects).
// - Type `user` and `preferences` as `User | null` and `UserPreferences | null` (never as `never`).
// - Do NOT call hooks conditionally.
// - Use type assertions as needed to avoid 'never' property errors.
// - Import { User } and { UserPreferences } from the correct local types file (adjust import path as needed).
// - UserPreferences is the export, not Preferences.
// - Use `colors` (lowercase) for theme/colors import, not `Colors`.
// - Double-check all code before sending that you have NOT violated any of these rules above. (Self-check!)
// - If a referenced page/component does not exist, note it for agent task list, but code as if it exists for now.

// If you make a mistake or violate any of these reminders, apologize, fix it, and explain what was missed.

// contexts/AuthContext.tsx

import { User } from "@/app/types/user"; // Adjust path as needed
import * as AppleAuthentication from "expo-apple-authentication";
import * as Google from "expo-auth-session/providers/google";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { Platform } from "react-native";
import supabase from "../supabase";

interface AuthContextProps {
  user: User | null;
  session: any;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextProps>({
  user: null,
  session: null,
  loading: true,
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  signInWithGoogle: async () => {},
  signInWithApple: async () => {},
  signOut: async () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Google OAuth config for Expo
  const [, googleResponse, promptAsyncGoogle] = Google.useAuthRequest({
    clientId:
      Platform.OS === "ios"
        ? process.env.EXPO_PUBLIC_IOS_GOOGLE_CLIENT_ID
        : Platform.OS === "android"
        ? process.env.EXPO_PUBLIC_ANDROID_GOOGLE_CLIENT_ID
        : process.env.EXPO_PUBLIC_WEB_GOOGLE_CLIENT_ID,
  });

  // Subscribe to auth changes on mount
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event: any, session: any) => {
        setSession(session);
        setUser((session?.user as User) ?? null);
        setLoading(false);
      }
    );
    // Initialize session state on first mount
    supabase.auth.getSession().then(({ data: { session } }: any) => {
      setSession(session);
      setUser((session?.user as User) ?? null);
      setLoading(false);
    });
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Email/password sign in
  const signInWithEmail = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  };

  // Email/password sign up
  const signUpWithEmail = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
  };

  // Google OAuth sign in (with Expo AuthSession)
  useEffect(() => {
    if (googleResponse?.type === "success") {
      const { authentication } = googleResponse;
      if (authentication?.idToken && authentication?.accessToken) {
        signInWithGoogle(authentication.idToken, authentication.accessToken);
      }
    }
    // eslint-disable-next-line
  }, [googleResponse]);

  // Google sign in helper
  const signInWithGoogle = async (idToken?: string, accessToken?: string) => {
    if (!idToken || !accessToken) {
      await promptAsyncGoogle();
      return;
    }
    try {
      const { error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token: idToken,
        access_token: accessToken,
      });
      if (error) throw error;
    } catch (err) {
      console.error("Google sign in error", err);
    }
  };

  // Apple sign in helper (placeholder)
  const signInWithApple = async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        ],
      });
      // TODO: Exchange credential.identityToken with supabase
      // using supabase.auth.signInWithIdToken({ provider: 'apple', id_token: credential.identityToken })
    } catch (err) {
      console.warn("Apple sign in not supported or failed", err);
    }
  };

  // Sign out
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle: () => signInWithGoogle(),
        signInWithApple,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for consuming the context
export const useAuth = () => useContext(AuthContext);

export default AuthContext;
