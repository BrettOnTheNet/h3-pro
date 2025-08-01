import { Redirect } from "expo-router";
import React, { useEffect, useState } from "react";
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

interface SetEntry {
  id: string;
  exercise: string;
  weight: string;
  reps: string;
}

export default function WorkoutsPage() {
  // All hooks must be declared BEFORE any return.
  const { user } = useAuth() as { user: User | null };
  const { preferences } = useUserPreferences() as {
    preferences: UserPreferences | null;
  };
  const [workoutActive, setWorkoutActive] = useState(false);
  const [time, setTime] = useState(0);
  const [timerId, setTimerId] = useState<number | null>(null); // <--- Fix here!
  const [currentExercise, setCurrentExercise] = useState("");
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");
  const [sets, setSets] = useState<SetEntry[]>([]);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (workoutActive) {
      const id = setInterval(() => setTime((prev) => prev + 1), 1000);
      setTimerId(id as unknown as number);
    } else if (timerId) {
      clearInterval(timerId);
      setTimerId(null);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workoutActive]);

  const startWorkout = () => {
    setWorkoutActive(true);
    setTime(0);
    setSets([]);
  };

  const endWorkout = () => {
    setWorkoutActive(false);
    // TODO: Persist session to Supabase, award XP, etc.
  };

  const addSet = () => {
    if (!currentExercise) return;
    const newSet: SetEntry = {
      id: Date.now().toString(),
      exercise: currentExercise.trim(),
      weight: weight.trim(),
      reps: reps.trim(),
    };
    setSets((prev) => [...prev, newSet]);
    setCurrentExercise("");
    setWeight("");
    setReps("");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };
  // Place all redirects after hooks!
  if (!user) return <Redirect href="/app/(auth)/login" />;
  if (!preferences) return <Redirect href="/app/(auth)/onboarding" />;

  return (
    <View style={styles.container}>
      {!workoutActive ? (
        <TouchableOpacity style={styles.startButton} onPress={startWorkout}>
          <Text style={styles.startText}>Start Workout</Text>
        </TouchableOpacity>
      ) : (
        <View style={{ flex: 1 }}>
          <Text style={styles.timer}>Time: {formatTime(time)}</Text>
          {/* Input row for logging sets */}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Exercise"
              value={currentExercise}
              onChangeText={setCurrentExercise}
            />
            <TextInput
              style={[styles.input, styles.smallInput]}
              placeholder="Weight"
              keyboardType="numeric"
              value={weight}
              onChangeText={setWeight}
            />
            <TextInput
              style={[styles.input, styles.smallInput]}
              placeholder="Reps"
              keyboardType="numeric"
              value={reps}
              onChangeText={setReps}
            />
            <TouchableOpacity style={styles.addButton} onPress={addSet}>
              <Text style={styles.addText}>Add</Text>
            </TouchableOpacity>
          </View>
          {/* List of logged sets */}
          <FlatList
            data={sets}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.setItem}>
                <Text style={styles.setText}>{item.exercise}</Text>
                <Text style={styles.setText}>
                  {item.weight || "-"} lbs × {item.reps || "-"}
                </Text>
              </View>
            )}
            style={{ flex: 1, marginTop: 12 }}
            ListEmptyComponent={() => (
              <Text style={styles.placeholder}>No sets logged yet.</Text>
            )}
          />
          {/* End workout button */}
          <TouchableOpacity style={styles.endButton} onPress={endWorkout}>
            <Text style={styles.endText}>End Workout</Text>
          </TouchableOpacity>
        </View>
      )}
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
  // Start screen styles
  startButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  startText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  // Active workout styles
  timer: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 8,
    marginRight: 8,
    flex: 1,
    color: colors.textPrimary,
  },
  smallInput: {
    flex: 0.6,
    textAlign: "center",
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  addText: {
    color: "#fff",
    fontWeight: "bold",
  },
  setItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  setText: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  placeholder: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: "italic",
    textAlign: "center",
    marginTop: 8,
  },
  endButton: {
    backgroundColor: colors.danger,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  endText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
