import { useAuth } from "@//contexts/AuthContext";
import { useUserPreferences } from "@//contexts/UserPreferencesContext";
import { User, UserPreferences } from "@//types/user";
import { Redirect } from "expo-router";
import React from "react";

import SubscriptionPage from "@/app/subscription"; // <-- AGENT: This needs to be created if missing!

export default function SubscriptionTabPage() {
  // Explicit typing for hooks
  const { user } = useAuth() as { user: User | null };
  const { preferences } = useUserPreferences() as {
    preferences: UserPreferences | null;
  };

  // Redirects for authentication and onboarding
  if (!user) return <Redirect href="/(auth)/login" />;
  if (!preferences) return <Redirect href="/(auth)/onboarding" />;

  // Wrapper to actual SubscriptionPage
  return <SubscriptionPage />;
}
