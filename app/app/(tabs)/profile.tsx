import { Redirect, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import ChatButton from "../../components/ChatButton";
import ChatModal from "../../components/ChatModal";
import colors from "../../constants/colors";
import { useAuth } from "../../contexts/AuthContext";
import { useUserPreferences } from "../../contexts/UserPreferencesContext";
import { User, UserPreferences } from "../../types/user";

// Interests available to select.
const INTEREST_OPTIONS = [
  "Fitness",
  "Nutrition",
  "Plan My Workouts",
  "Plan my diets",
  "Goal Tracking",
  "None",
];

// Simple sticker list. Replace with actual images or icons as needed.
const STICKERS = ["🏋️", "🍎", "🚴", "💪", "🏃"];

export default function ProfilePage() {
  // Hooks always at the top (required by React rules!)
  const { user, signOut } = useAuth() as {
    user: User | null;
    signOut: () => void;
  };
  const { preferences } = useUserPreferences() as {
    preferences: UserPreferences | null;
  };
  const router = useRouter();

  // Set up state variables first
  const [displayName, setDisplayName] = useState(
    user?.user_metadata?.full_name || ""
  );
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    preferences?.interests || []
  );
  const [selectedSticker, setSelectedSticker] = useState<string>(
    user?.user_metadata?.sticker || STICKERS[0]
  );
  const [shareLeaderboard, setShareLeaderboard] = useState<boolean>(
    user?.user_metadata?.share_progress ?? true
  );
  const [saving, setSaving] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  // Null checks for user and preferences
  if (!user) return <Redirect href="/app/(auth)/login" />;
  if (!preferences) return <Redirect href="/app/(auth)/onboarding" />;

  const isAdmin =
    user.role === "admin" || user.user_metadata?.is_admin === true;
  const isSubscribed = user.user_metadata?.subscription === "premium";

  const toggleInterest = (opt: string) => {
    if (opt === "None") {
      setSelectedInterests(selectedInterests.includes("None") ? [] : ["None"]);
      return;
    }
    let updated = selectedInterests.filter((x) => x !== "None");
    if (updated.includes(opt)) updated = updated.filter((x) => x !== opt);
    else updated.push(opt);
    setSelectedInterests(updated);
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      // TODO: Persist displayName, sticker, shareLeaderboard, selectedInterests to your backend (Supabase, etc)
      Alert.alert("Saved", "Your profile settings have been updated.");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>

      {/* Email */}
      <View style={styles.card}>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{user.email}</Text>
      </View>

      {/* Display name */}
      <View style={styles.card}>
        <Text style={styles.label}>Display Name</Text>
        <TextInput
          style={styles.input}
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Enter your name"
        />
      </View>

      {/* Subscription */}
      <View style={styles.card}>
        <Text style={styles.label}>Subscription</Text>
        <Text style={styles.value}>{isSubscribed ? "Premium" : "Free"}</Text>
      </View>
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => router.push("/app/(tabs)/subscription")}
      >
        <Text style={styles.actionText}>
          {isSubscribed ? "Manage Subscription" : "Upgrade to Premium"}
        </Text>
      </TouchableOpacity>

      {/* Admin dashboard link */}
      {isAdmin && (
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.info }]}
          onPress={() => router.push("/app/(tabs)/admin")}
        >
          <Text style={styles.actionText}>Admin Dashboard</Text>
        </TouchableOpacity>
      )}

      {/* Interests */}
      <View style={styles.card}>
        <Text style={styles.label}>Interests</Text>
        {INTEREST_OPTIONS.map((opt) => {
          const selected = selectedInterests.includes(opt);
          return (
            <TouchableOpacity
              key={opt}
              onPress={() => toggleInterest(opt)}
              style={styles.interestRow}
            >
              <Text
                style={{
                  color: selected ? colors.primary : colors.textPrimary,
                }}
              >
                {opt}
              </Text>
              <Text
                style={{
                  color: selected ? colors.primary : colors.textSecondary,
                }}
              >
                {selected ? "✓" : ""}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Sticker selection */}
      <View style={styles.card}>
        <Text style={styles.label}>Sticker / Avatar</Text>
        <FlatList
          horizontal
          data={STICKERS}
          keyExtractor={(s) => s}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.stickerItem,
                item === selectedSticker && { borderColor: colors.primary },
              ]}
              onPress={() => setSelectedSticker(item)}
            >
              <Text style={{ fontSize: 32 }}>{item}</Text>
            </TouchableOpacity>
          )}
          ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
        />
      </View>

      {/* Leaderboard opt in/out */}
      <View style={styles.card}>
        <Text style={styles.label}>Leaderboard</Text>
        <TouchableOpacity
          style={styles.shareButton}
          onPress={() => setShareLeaderboard((prev) => !prev)}
        >
          <Text style={styles.shareButtonText}>
            {shareLeaderboard
              ? "Opt Out of Leaderboard"
              : "Opt In to Leaderboard"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Save & Sign out */}
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: colors.success }]}
        onPress={saveProfile}
        disabled={saving}
      >
        <Text style={styles.actionText}>
          {saving ? "Saving…" : "Save Profile"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: colors.danger }]}
        onPress={signOut}
      >
        <Text style={styles.actionText}>Sign Out</Text>
      </TouchableOpacity>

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
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  label: { fontSize: 14, color: colors.textSecondary },
  value: { fontSize: 16, color: colors.textPrimary, marginTop: 4 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    padding: 8,
    marginTop: 4,
    color: colors.textPrimary,
  },
  actionButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  actionText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  interestRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  stickerItem: {
    borderWidth: 2,
    borderColor: "transparent",
    borderRadius: 8,
    padding: 8,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  shareButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 6,
  },
  shareButtonText: { color: "#fff", fontWeight: "bold" },
});
