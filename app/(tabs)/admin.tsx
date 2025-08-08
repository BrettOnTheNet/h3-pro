// app/(tabs)/admin.tsx
// Admin tab wrapper. It simply redirects to the standalone admin page
// while enforcing authentication and role checks. Only admins can
// view the admin dashboard.

import { useAuth } from "@//contexts/AuthContext";
import { Redirect } from "expo-router";
import React from "react";

export default function AdminTabPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.user_metadata?.is_admin;
  if (!user) return <Redirect href="/(auth)/login" />;
  if (!isAdmin) return <Redirect href="/not-authorized" />;
  return <Redirect href="/admin" />;
}
