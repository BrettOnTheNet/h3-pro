// app/(auth)/onboarding.tsx
// Onboarding page for collecting user interests and accepting the
// disclaimer. The selections are saved via the UserPreferences
// context. Once saved, the root layout will redirect to the main
// application automatically when preferences exist.

import colors from "@/constants/colors";
import { useUserPreferences } from "@/contexts/UserPreferencesContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const INTEREST_OPTIONS = [
  "Fitness",
  "Nutrition",
  "Plan My Workouts",
  "Plan my diets",
  "Goal Tracking",
  "None",
];

export default function OnboardingPage() {
  const { updatePreferences } = useUserPreferences();
  const [selected, setSelected] = useState<string[]>([]);
  const [acceptedDisclaimer, setAcceptedDisclaimer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const toggleSelection = (item: string) => {
    if (item === "None") {
      if (selected.includes("None")) {
        setSelected([]);
      } else {
        setSelected(["None"]);
      }
      return;
    }
    let newSelection = selected.filter((x) => x !== "None");
    if (newSelection.includes(item)) {
      newSelection = newSelection.filter((x) => x !== item);
    } else {
      newSelection = [...newSelection, item];
    }
    setSelected(newSelection);
  };

  const handleContinue = async () => {
    if (!acceptedDisclaimer) {
      Alert.alert(
        "Disclaimer required",
        "Please accept the disclaimer to continue."
      );
      return;
    }
    setSubmitting(true);
    try {
      const prefs = { interests: selected };
      await updatePreferences(prefs);
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setSubmitting(false);
    }
    router.replace("/(tabs)");
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Welcome to H3 Fitness Pro</Text>
        <Text style={styles.subtitle}>Tell us what interests you</Text>
        <View style={styles.optionsContainer}>
          {INTEREST_OPTIONS.map((opt) => {
            const isSelected = selected.includes(opt);
            return (
              <TouchableOpacity
                key={opt}
                style={[styles.option, isSelected && styles.optionSelected]}
                onPress={() => toggleSelection(opt)}
              >
                <Ionicons
                  name={isSelected ? "checkbox" : "square-outline"}
                  size={24}
                  color={isSelected ? colors.primary : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.optionText,
                    isSelected && { color: colors.primary },
                  ]}
                >
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={styles.disclaimerContainer}>
          <TouchableOpacity
            onPress={() => setAcceptedDisclaimer(!acceptedDisclaimer)}
            style={styles.checkboxRow}
          >
            <Ionicons
              name={acceptedDisclaimer ? "checkbox" : "square-outline"}
              size={24}
              color={acceptedDisclaimer ? colors.primary : colors.textSecondary}
            />
            <Text style={styles.disclaimerText}>
              I understand that all content provided by H3 Fitness Pro is for
              informational purposes only. I agree to consult a qualified
              professional before beginning any new fitness or nutrition
              program. I acknowledge I am taking my health journey into my own
              hands.
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={[
            styles.button,
            (!acceptedDisclaimer || submitting) && { opacity: 0.6 },
          ]}
          disabled={!acceptedDisclaimer || submitting}
          onPress={handleContinue}
        >
          <Text style={styles.buttonText}>
            {submitting ? "Saving…" : "Continue"}
          </Text>
        </TouchableOpacity>
        <View style={styles.featureOverview}>
          <Text style={styles.featureTitle}>What you can do:</Text>
          <Text style={styles.featureItem}>
            • Generate personalized workout plans
          </Text>
          <Text style={styles.featureItem}>
            • Track your workouts and progress
          </Text>
          <Text style={styles.featureItem}>
            • Plan meals and monitor macros
          </Text>
          <Text style={styles.featureItem}>
            • Chat with an AI fitness assistant
          </Text>
          <Text style={styles.featureItem}>• Join friends and compete</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.secondary,
  },
  scrollContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.primary,
    marginTop: 20,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
    marginVertical: 12,
  },
  optionsContainer: {
    marginVertical: 20,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 10,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: "#fff0f4",
  },
  optionText: {
    marginLeft: 12,
    fontSize: 16,
    color: colors.textPrimary,
  },
  disclaimerContainer: {
    marginVertical: 20,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  disclaimerText: {
    marginLeft: 12,
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    marginHorizontal: 24,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  featureOverview: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingHorizontal: 4,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  featureItem: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
});
