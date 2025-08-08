// app/_layout.tsx
// Root layout for the Expo Router application. Here we wrap the
// navigation with our context providers so every screen can access
// authentication and user preferences. We use a Stack navigator to
// allow nested routes and push navigation. The header is hidden by
// default and individual screens can opt to show their own header.

import { AuthProvider } from "@//contexts/AuthContext";
import { UserPreferencesProvider } from "@//contexts/UserPreferencesContext";
import { Stack } from "expo-router";
import React from "react";

export default function RootLayout() {
  return (
    <AuthProvider>
      <UserPreferencesProvider>
        {/* Stack is optional here; Slot is what renders your route tree */}
        <Stack screenOptions={{ headerShown: false }} />
      </UserPreferencesProvider>
    </AuthProvider>
  );
}
