import { Redirect } from "expo-router";
import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useUserPreferences } from "../../contexts/UserPreferencesContext";
import { User, UserPreferences } from "../../types/user";

import SubscriptionPage from "../../subscription"; // <-- AGENT: This needs to be created if missing!

export default function SubscriptionTabPage() {
  // Explicit typing for hooks
  const { user } = useAuth() as { user: User | null };
  const { preferences } = useUserPreferences() as {
    preferences: UserPreferences | null;
  };

  // Redirects for authentication and onboarding
  if (!user) return <Redirect href="/app/(auth)/login" />;
  if (!preferences) return <Redirect href="/app/(auth)/onboarding" />;

  // Wrapper to actual SubscriptionPage
  return <SubscriptionPage />;
}
