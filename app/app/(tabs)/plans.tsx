// app/(tabs)/plans.tsx
// Personalized fitness plans page. Displays a mock workout plan and
// allows the user to regenerate or modify it. In the future this
// screen will pull data from the AI/LLM service. Until then it uses
// static example workouts for each muscle group.

import { Redirect } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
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

const SAMPLE_PLAN = [
  {
    muscle: "Chest",
    exercises: ["Bench Press", "Incline Dumbbell Press", "Push Ups"],
  },
  {
    muscle: "Back",
    exercises: ["Pull Ups", "Bent Over Rows", "Deadlifts"],
  },
  {
    muscle: "Legs",
    exercises: ["Squats", "Lunges", "Leg Press"],
  },
  {
    muscle: "Arms",
    exercises: ["Bicep Curls", "Tricep Dips", "Hammer Curls"],
  },
];

export default function PlansPage() {
  const { user } = useAuth();
  const { preferences } = useUserPreferences();
  const [plan, setPlan] = useState(SAMPLE_PLAN);
  const [chatOpen, setChatOpen] = useState(false);

  if (!user) return <Redirect href="/app/(auth)/login" />;
  if (!preferences) return <Redirect href="/app/(auth)/onboarding" />;

  const regeneratePlan = () => {
    // In a real implementation you would call your AI model or API
    // with the user's goals/preferences and update the plan based on
    // the response. For now we just shuffle the exercises to mimic
    // regeneration.
    const newPlan = plan.map((section) => ({
      ...section,
      exercises: section.exercises.slice().sort(() => Math.random() - 0.5),
    }));
    setPlan(newPlan);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Workout Plan</Text>
      <FlatList
        data={plan}
        keyExtractor={(item) => item.muscle}
        contentContainerStyle={{ paddingBottom: 80 }}
        renderItem={({ item }) => (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{item.muscle}</Text>
            {item.exercises.map((ex) => (
              <Text key={ex} style={styles.exerciseItem}>
                • {ex}
              </Text>
            ))}
          </View>
        )}
      />
      <TouchableOpacity
        style={styles.regenerateButton}
        onPress={regeneratePlan}
      >
        <Text style={styles.regenerateText}>Regenerate Plan</Text>
      </TouchableOpacity>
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
    marginBottom: 16,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#eee",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  exerciseItem: {
    fontSize: 14,
    color: colors.textSecondary,
    marginVertical: 2,
  },
  regenerateButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8,
  },
  regenerateText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
