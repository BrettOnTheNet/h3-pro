// app/(tabs)/schedule.tsx
// Scheduling tab with Calendly integration (via WebView), manual
// event creation, and a reminders toggle. Calendar and notifications
// integrations are TODOs.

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
import { WebView } from "react-native-webview";
import ChatButton from "../../components/ChatButton";
import ChatModal from "../../components/ChatModal";
import colors from "../../constants/colors";
import { useAuth } from "../../contexts/AuthContext";
import { useUserPreferences } from "../../contexts/UserPreferencesContext";

interface Booking {
  id: string;
  title: string;
  date: string;
}

const CALENDLY_URL = "https://calendly.com/julia-hhhanson/peak-performance";

export default function SchedulePage() {
  const { user } = useAuth();
  const { preferences } = useUserPreferences();

  const [showWebview, setShowWebview] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("");
  const [reminders, setReminders] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

  // Add a manual event.
  const addBooking = () => {
    if (!newTitle || !newDate) return;
    const event: Booking = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      date: newDate.trim(),
    };
    setBookings((prev) => [...prev, event]);
    setNewTitle("");
    setNewDate("");
    // TODO: Persist bookings to Supabase and schedule notifications.
  };

  const toggleReminders = () => {
    setReminders((prev) => !prev);
    // TODO: Integrate with Expo Notifications API.
  };

  if (!user) return <Redirect href="/app/(auth)/login" />;
  if (!preferences) return <Redirect href="/app/(auth)/onboarding" />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Schedule & Booking</Text>
      {showWebview ? (
        <View style={{ flex: 1 }}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setShowWebview(false)}
          >
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
          <WebView source={{ uri: CALENDLY_URL }} style={{ flex: 1 }} />
        </View>
      ) : (
        <>
          <TouchableOpacity
            style={styles.reminderToggle}
            onPress={toggleReminders}
          >
            <Text style={styles.reminderText}>
              Reminders: {reminders ? "On" : "Off"}
            </Text>
          </TouchableOpacity>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Upcoming Events</Text>
            {bookings.length === 0 ? (
              <Text style={styles.placeholder}>No events yet.</Text>
            ) : (
              <FlatList
                data={bookings}
                keyExtractor={(b) => b.id}
                renderItem={({ item }) => (
                  <View style={styles.bookingItem}>
                    <Text style={styles.bookingDate}>{item.date}</Text>
                    <Text style={styles.bookingTitle}>{item.title}</Text>
                  </View>
                )}
              />
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Create Event</Text>
            <View style={styles.formRow}>
              <TextInput
                style={styles.input}
                placeholder="Title"
                value={newTitle}
                onChangeText={setNewTitle}
              />
              <TextInput
                style={styles.input}
                placeholder="Date (YYYY-MM-DD)"
                value={newDate}
                onChangeText={setNewDate}
              />
              <TouchableOpacity style={styles.addButton} onPress={addBooking}>
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={styles.bookButton}
            onPress={() => setShowWebview(true)}
          >
            <Text style={styles.bookButtonText}>Book via Calendly</Text>
          </TouchableOpacity>
        </>
      )}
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
  backButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  backButtonText: { color: "#fff", fontWeight: "bold" },
  reminderToggle: {
    backgroundColor: colors.info,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    marginBottom: 12,
  },
  reminderText: { color: "#fff", fontWeight: "bold" },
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
  bookingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  bookingDate: { fontSize: 16, color: colors.textPrimary },
  bookingTitle: { fontSize: 16, color: colors.textPrimary },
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
  bookButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 12,
  },
  bookButtonText: { color: "#fff", fontWeight: "bold" },
});
