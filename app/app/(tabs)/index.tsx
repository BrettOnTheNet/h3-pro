// app/(tabs)/index.tsx
// Home dashboard. Displays key metrics, upcoming events and quick
// actions. A floating chat button is also provided here. Uses
// redirects to enforce authentication and onboarding.

import type { User, UserPreferences, UserProgress } from "@/app/types/user";
import { Redirect } from "expo-router";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ChatButton from "../../components/ChatButton";
import ChatModal from "../../components/ChatModal";
import colors from "../../constants/colors";
import { useAuth } from "../../contexts/AuthContext";
import { useUserPreferences } from "../../contexts/UserPreferencesContext";

export default function HomePage() {
  const { user } = useAuth() as { user: User | null };
  const { preferences, progress } = useUserPreferences() as {
    preferences: UserPreferences | null;
    progress: UserProgress | null;
  };

  const [chatOpen, setChatOpen] = useState(false);

  // Redirect to login if user is unauthenticated
  if (!user) {
    return <Redirect href="/app/(auth)/login" />;
  }
  // Redirect to onboarding if no preferences exist yet
  if (!preferences) {
    return <Redirect href="/app/(auth)/onboarding" />;
  }

  // Example metrics. In a real app you would calculate these from
  // tracked workouts, nutrition logs, etc.
  const experience = progress?.experience || 0;
  const level = Math.floor(experience / 1000);
  const nextLevelExp = (level + 1) * 1000;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.greeting}>
          Hello{user && user.email ? `, ${user.email}` : ""}!
        </Text>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Progress</Text>
          <View style={styles.cardRow}>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Level</Text>
              <Text style={styles.cardValue}>{level}</Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Experience</Text>
              <Text style={styles.cardValue}>{experience}</Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Next Level</Text>
              <Text style={styles.cardValue}>{nextLevelExp - experience}</Text>
            </View>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionButton} onPress={() => {}}>
              <Text style={styles.actionText}>Start Workout</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => {}}>
              <Text style={styles.actionText}>Log Meal</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Sessions</Text>
          <Text style={styles.placeholder}>
            No upcoming sessions scheduled.
          </Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Macros</Text>
          <Text style={styles.placeholder}>
            Track your meals to see your macros here.
          </Text>
        </View>
      </ScrollView>
      {/* Chat floating button and modal */}
      <ChatButton onPress={() => setChatOpen(true)} />
      <ChatModal visible={chatOpen} onClose={() => setChatOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.secondary,
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  greeting: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: 12,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  card: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
  },
  cardLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  cardValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.primary,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 4,
  },
  actionText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  placeholder: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: "italic",
  },
});
