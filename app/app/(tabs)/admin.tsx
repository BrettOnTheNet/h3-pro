// app/(tabs)/admin.tsx
// Admin tab wrapper. It simply redirects to the standalone admin page
// while enforcing authentication and role checks. Only admins can
// view the admin dashboard.

import { Redirect } from "expo-router";
import React from "react";
import AdminPage from "../../admin";
import { useAuth } from "../../contexts/AuthContext";

export default function AdminTabPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.user_metadata?.is_admin;
  if (!user) return <Redirect href="/app/(auth)/login" />;
  if (!isAdmin) return <Redirect href="/app/(tabs)" />;
  return <AdminPage />;
}
