// app/_layout.tsx
// Root layout for the Expo Router application. Here we wrap the
// navigation with our context providers so every screen can access
// authentication and user preferences. We use a Stack navigator to
// allow nested routes and push navigation. The header is hidden by
// default and individual screens can opt to show their own header.

import { Stack } from "expo-router";
import React from "react";
import { AuthProvider } from "../contexts/AuthContext";
import { UserPreferencesProvider } from "../contexts/UserPreferencesContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <UserPreferencesProvider>
        {/* The Stack component will render the matching route from the app directory. */}
        <Stack screenOptions={{ headerShown: false }} />
      </UserPreferencesProvider>
    </AuthProvider>
  );
}
