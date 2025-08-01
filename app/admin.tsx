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

// app/(tabs)/admin.tsx

import { useAuth } from "@/app//contexts/AuthContext";
import ChatButton from "@/app/components/ChatButton";
import ChatModal from "@/app/components/ChatModal";
import colors from "@/app/constants/colors";
import { useUserPreferences } from "@/app/contexts/UserPreferencesContext";
import { Redirect } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

const MOCK_USERS: AdminUser[] = [
  {
    id: "1",
    name: "Alex Johnson",
    email: "alex@site.com",
    role: "admin",
    status: "active",
  },
  {
    id: "2",
    name: "Jordan Lee",
    email: "jordan@site.com",
    role: "user",
    status: "pending",
  },
  {
    id: "3",
    name: "Sam Ray",
    email: "sam@site.com",
    role: "user",
    status: "active",
  },
];

export default function AdminPage() {
  const { user } = useAuth();
  const { preferences } = useUserPreferences();
  const [chatOpen, setChatOpen] = useState(false);

  if (!user) return <Redirect href="/app/(auth)/login" />;
  if (!preferences) return <Redirect href="/app/(auth)/onboarding" />;
  const isAdmin =
    user.role === "admin" ||
    (user.user_metadata && user.user_metadata.is_admin);

  if (!isAdmin) return <Redirect href="/app/(tabs)" />;

  // TODO: Replace mock stats with Supabase queries
  const totalUsers = MOCK_USERS.length;
  const totalAdmins = MOCK_USERS.filter((u) => u.role === "admin").length;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Dashboard</Text>

      {/* Dashboard Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Summary</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalUsers}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalAdmins}</Text>
            <Text style={styles.statLabel}>Admins</Text>
          </View>
        </View>
      </View>

      {/* User Management */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Users</Text>
        <FlatList
          data={MOCK_USERS}
          keyExtractor={(u) => u.id}
          renderItem={({ item }) => (
            <View style={styles.userRow}>
              <Text style={styles.userName}>{item.name}</Text>
              <Text style={styles.userRole}>{item.role}</Text>
              <Text style={styles.userStatus}>{item.status}</Text>
              {/* TODO: Add edit/delete actions */}
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.placeholder}>No users found.</Text>
          }
        />
      </View>

      {/* Content Management Placeholder */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Content Upload</Text>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionText}>Upload Resource (TODO)</Text>
        </TouchableOpacity>
      </View>

      {/* Analytics Placeholder */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Analytics</Text>
        <Text style={styles.placeholder}>
          Analytics features coming soon. {/* TODO: Integrate charts/stats */}
        </Text>
      </View>

      <ChatButton onPress={() => setChatOpen(true)} />
      <ChatModal visible={chatOpen} onClose={() => setChatOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.secondary, padding: 16 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: 16,
  },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  statsRow: { flexDirection: "row", justifyContent: "space-between" },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#eee",
  },
  statValue: { fontSize: 20, fontWeight: "bold", color: colors.primary },
  statLabel: { fontSize: 14, color: colors.textSecondary },
  userRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingVertical: 10,
  },
  userName: { flex: 2, fontSize: 16, color: colors.textPrimary },
  userRole: { flex: 1, fontSize: 14, color: colors.info },
  userStatus: { flex: 1, fontSize: 14, color: colors.textSecondary },
  actionButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 8,
  },
  actionText: { color: "#fff", fontWeight: "bold" },
  placeholder: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: "italic",
  },
});
