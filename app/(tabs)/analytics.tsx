// app/(tabs)/analytics.tsx
import { getExpToNextLevel, getLevel, getRankTier } from "@//utils/ranking";
import ChatButton from "@/components/ChatButton";
import ChatModal from "@/components/ChatModal";
import colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";
import { useUserPreferences } from "@/contexts/UserPreferencesContext";
import type { UserProgress } from "@/types/user"; // import the type!
import { PAGE_IDS } from "@/utils/pageIds";
import { Redirect } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

async function pingAgent(pageId: string, userId: string) {
  // Call YOUR partner’s agent endpoint.
  await fetch("https://YOUR_AGENT_ENDPOINT/recommend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: userId,
      page_id: pageId,
      timestamp: new Date().toISOString(),
    }),
  }).catch((e) => console.warn("Agent ping failed", e));
}

// Mock leaderboard data. In a real app this would come from Supabase.
const mockLeaderboard = [
  { id: "1", name: "Alex", exp: 12000 },
  { id: "2", name: "Jordan", exp: 9800 },
  { id: "3", name: "You", exp: 7500 },
  { id: "4", name: "Sam", exp: 6400 },
  { id: "5", name: "Jamie", exp: 5200 },
];

export default function AnalyticsPage() {
  const { preferences, progress } = useUserPreferences();
  const [chatOpen, setChatOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user?.id) {
      pingAgent(PAGE_IDS.workouts, user.id);
    }
  }, [user?.id]);

  if (!user) return <Redirect href="/(auth)/login" />;
  if (!preferences) return <Redirect href="/(auth)/onboarding" />;

  // Safely type progress using your new UserProgress interface.
  // Fallbacks prevent crashing if progress is null.
  const experience = (progress as UserProgress | null)?.experience ?? 0;
  const streak = (progress as UserProgress | null)?.streak ?? 0;

  const level = getLevel(experience);
  const expToNext = getExpToNextLevel(experience);
  const tier = getRankTier(experience);

  // Determine rank from leaderboard
  const sorted = [...mockLeaderboard].sort((a, b) => b.exp - a.exp);
  const yourEntry = sorted.findIndex((entry) => entry.name === "You");
  const rank = yourEntry >= 0 ? yourEntry + 1 : "-";

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Progress & Analytics</Text>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Experience</Text>
        <View style={styles.metricRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Level</Text>
            <Text style={styles.metricValue}>{level}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Total EXP</Text>
            <Text style={styles.metricValue}>{experience}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Streak</Text>
            <Text style={styles.metricValue}>{streak} days</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Rank</Text>
            <Text style={styles.metricValue}>{rank}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Tier</Text>
            <Text style={styles.metricValue}>{tier}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>To Next</Text>
            <Text style={styles.metricValue}>{expToNext}</Text>
          </View>
        </View>
      </View>
      <View style={styles.section}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={styles.sectionTitle}>Leaderboard</Text>
          <TouchableOpacity
            onPress={() =>
              alert("You can opt in/out of the leaderboard in your settings.")
            }
          >
            <Text style={{ color: colors.info, fontSize: 12 }}>Opt In/Out</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={sorted}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <View
              style={[
                styles.leaderboardItem,
                item.name === "You" && styles.highlight,
              ]}
            >
              <Text style={styles.leaderboardRank}>{index + 1}</Text>
              <Text style={styles.leaderboardName}>{item.name}</Text>
              <Text style={styles.leaderboardExp}>{item.exp} XP</Text>
            </View>
          )}
          style={{ marginTop: 8 }}
        />
      </View>
      <ChatButton onPress={() => setChatOpen(true)} />
      <ChatModal visible={chatOpen} onClose={() => setChatOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.secondary,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  metricRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  metricCard: {
    width: "47%",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#eee",
    marginBottom: 12,
  },
  metricLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.primary,
  },
  leaderboardItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  leaderboardRank: {
    width: 24,
    fontSize: 16,
    color: colors.textPrimary,
  },
  leaderboardName: {
    flex: 1,
    fontSize: 16,
    color: colors.textPrimary,
  },
  leaderboardExp: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  highlight: {
    backgroundColor: "#fff0f4",
  },
});
