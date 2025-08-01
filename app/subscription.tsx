// REMINDERS FOR CODE GENERATION (Apply ALL below):
// - All hooks before any redirects.
// - user and preferences explicitly typed.
// - No conditional hooks.
// - Use type assertions if needed.
// - Use colors (not Colors).
// - UserPreferences is the export.
// - If component/page doesn’t exist, add to agent list but code as if it does.

import ChatButton from "@/app/components/ChatButton";
import ChatModal from "@/app/components/ChatModal";
import colors from "@/app/constants/colors";
import { useAuth } from "@/app/contexts/AuthContext";
import { useUserPreferences } from "@/app/contexts/UserPreferencesContext";
import { Redirect } from "expo-router";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function SubscriptionPage() {
  const { user } = useAuth();
  const { preferences } = useUserPreferences();
  const [chatOpen, setChatOpen] = useState(false);

  // Hardcoded subscription status for now
  // You can replace this with `user.user_metadata?.subscription` when you go live
  const [subStatus, setSubStatus] = useState<"free" | "premium">("free");

  const upgrade = () => {
    setSubStatus("premium");
    Alert.alert("Upgrade Successful", "Your subscription is now Premium!");
    // TODO: Persist subscription status to Supabase when ready
  };

  const downgrade = () => {
    setSubStatus("free");
    Alert.alert("Subscription Cancelled", "You are now on Free tier.");
    // TODO: Persist subscription status to Supabase when ready
  };
  // **Redirect logic**
  if (!user) return <Redirect href="/app/(auth)/login" />;
  if (!preferences) return <Redirect href="/app/(auth)/onboarding" />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Subscription</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Current Status:</Text>
        <Text style={styles.status}>
          {subStatus === "premium" ? "Premium" : "Free"}
        </Text>
      </View>

      {subStatus === "free" ? (
        <TouchableOpacity style={styles.actionButton} onPress={upgrade}>
          <Text style={styles.actionText}>Upgrade to Premium</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.danger }]}
          onPress={downgrade}
        >
          <Text style={styles.actionText}>Cancel Subscription</Text>
        </TouchableOpacity>
      )}

      <View style={styles.features}>
        <Text style={styles.featureTitle}>Premium Features (coming soon):</Text>
        <Text style={styles.featureItem}>- Custom AI plans</Text>
        <Text style={styles.featureItem}>- Advanced analytics</Text>
        <Text style={styles.featureItem}>- Priority support</Text>
        <Text style={styles.featureItem}>- Early access to new features</Text>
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
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
  },
  label: { fontSize: 16, color: colors.textSecondary, marginBottom: 4 },
  status: { fontSize: 20, color: colors.primary, fontWeight: "bold" },
  actionButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 24,
  },
  actionText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  features: { marginTop: 20 },
  featureTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  featureItem: { fontSize: 14, color: colors.textSecondary, marginBottom: 4 },
});
