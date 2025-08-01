import { Redirect } from "expo-router";
import React, { useState } from "react";
import {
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

interface Friend {
  id: string;
  name: string;
  progress: string;
}

interface Group {
  id: string;
  name: string;
  members: string[];
}

interface Race {
  id: string;
  participants: string[];
  status: string;
}

export default function SocialPage() {
  // Explicitly type hooks, never as 'never'
  const { user } = useAuth() as { user: User | null };
  const { preferences } = useUserPreferences() as {
    preferences: UserPreferences | null;
  };

  const [friends, setFriends] = useState<Friend[]>([
    { id: "1", name: "Alex", progress: "Level 5" },
    { id: "2", name: "Jordan", progress: "Level 3" },
  ]);
  const [search, setSearch] = useState("");
  const [groups, setGroups] = useState<Group[]>([]);
  const [groupNameInput, setGroupNameInput] = useState("");
  const [races, setRaces] = useState<Race[]>([]);
  const [shareProgress, setShareProgress] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

  // Null checks always after state setup
  if (!user) return <Redirect href="/app/(auth)/login" />;
  if (!preferences) return <Redirect href="/app/(auth)/onboarding" />;

  // Add, remove friends.
  const addFriend = () => {
    if (!search.trim()) return;
    setFriends((prev) => [
      ...prev,
      { id: Date.now().toString(), name: search.trim(), progress: "N/A" },
    ]);
    setSearch("");
    // TODO: Persist new friend to Supabase.
  };
  const removeFriend = (id: string) => {
    setFriends((prev) => prev.filter((f) => f.id !== id));
    // TODO: Remove friend in Supabase.
  };

  // Group management.
  const createGroup = () => {
    if (!groupNameInput.trim()) return;
    const newGroup: Group = {
      id: Date.now().toString(),
      name: groupNameInput.trim(),
      members: [user.email || "You"],
    };
    setGroups((prev) => [...prev, newGroup]);
    setGroupNameInput("");
    // TODO: Persist group to Supabase.
  };

  // Race management.
  const startRace = (friendId: string) => {
    const friend = friends.find((f) => f.id === friendId);
    if (!friend) return;
    const race: Race = {
      id: Date.now().toString(),
      participants: [friend.name, "You"],
      status: "In Progress",
    };
    setRaces((prev) => [...prev, race]);
    // TODO: Persist race to Supabase.
  };

  // Privacy toggle.
  const toggleShare = () => {
    setShareProgress((prev) => !prev);
    // TODO: Persist this setting to the user's profile.
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Community</Text>

      {/* Privacy */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sharing</Text>
        <TouchableOpacity style={styles.privacyButton} onPress={toggleShare}>
          <Text style={styles.privacyText}>
            Share my progress: {shareProgress ? "On" : "Off"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Friends */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Friends</Text>
        <FlatList
          data={friends}
          keyExtractor={(f) => f.id}
          renderItem={({ item }) => (
            <View style={styles.friendItem}>
              <View>
                <Text style={styles.friendName}>{item.name}</Text>
                <Text style={styles.friendProgress}>{item.progress}</Text>
              </View>
              <View style={{ flexDirection: "row" }}>
                <TouchableOpacity
                  style={styles.raceButton}
                  onPress={() => startRace(item.id)}
                >
                  <Text style={styles.raceButtonText}>Race</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeFriend(item.id)}
                >
                  <Text style={styles.removeButtonText}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={() => (
            <Text style={styles.placeholder}>No friends yet.</Text>
          )}
        />
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Add a Friend</Text>
        <View style={styles.formRow}>
          <TextInput
            style={styles.input}
            placeholder="Enter username"
            value={search}
            onChangeText={setSearch}
          />
          <TouchableOpacity style={styles.addButton} onPress={addFriend}>
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Groups */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Groups</Text>
        <View style={styles.formRow}>
          <TextInput
            style={styles.input}
            placeholder="Group name"
            value={groupNameInput}
            onChangeText={setGroupNameInput}
          />
          <TouchableOpacity style={styles.addButton} onPress={createGroup}>
            <Text style={styles.addButtonText}>Create</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={groups}
          keyExtractor={(g) => g.id}
          renderItem={({ item }) => (
            <View style={styles.groupItem}>
              <Text style={styles.groupName}>{item.name}</Text>
              <Text style={styles.groupCount}>
                {item.members.length} members
              </Text>
            </View>
          )}
          ListEmptyComponent={() => (
            <Text style={styles.placeholder}>No groups yet.</Text>
          )}
        />
      </View>

      {/* Races */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Races</Text>
        <FlatList
          data={races}
          keyExtractor={(r) => r.id}
          renderItem={({ item }) => (
            <View style={styles.raceItem}>
              <Text style={styles.raceName}>
                Race vs {item.participants.find((p) => p !== "You")}
              </Text>
              <Text style={styles.raceStatus}>{item.status}</Text>
            </View>
          )}
          ListEmptyComponent={() => (
            <Text style={styles.placeholder}>No races yet.</Text>
          )}
        />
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
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  placeholder: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: "italic",
  },
  /* Privacy */
  privacyButton: {
    backgroundColor: colors.info,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  privacyText: { color: "#fff", fontWeight: "bold" },
  /* Friends */
  friendItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  friendName: { fontSize: 16, color: colors.textPrimary },
  friendProgress: { fontSize: 14, color: colors.textSecondary },
  raceButton: {
    backgroundColor: colors.primary,
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  raceButtonText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  removeButton: {
    backgroundColor: colors.danger,
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  removeButtonText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  formRow: { flexDirection: "row", alignItems: "center" },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    padding: 8,
    marginRight: 8,
    color: colors.textPrimary,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  addButtonText: { color: "#fff", fontWeight: "bold" },
  /* Groups */
  groupItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  groupName: { fontSize: 16, color: colors.textPrimary },
  groupCount: { fontSize: 14, color: colors.textSecondary },
  /* Races */
  raceItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  raceName: { fontSize: 16, color: colors.textPrimary },
  raceStatus: { fontSize: 14, color: colors.textSecondary },
});
