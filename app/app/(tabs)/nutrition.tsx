// app/(tabs)/nutrition.tsx
// Nutrition and meal planning page. Users can view and edit macro
// goals, log meals, manage favourite dishes, maintain a pantry/fridge
// list, and request recipe suggestions. Persistence to Supabase and
// AI recipe generation are left as TODOs.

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

interface Meal {
  id: string;
  name: string;
  carbs: number;
  protein: number;
  fats: number;
}

interface PantryItem {
  id: string;
  name: string;
  inStock: boolean;
}

export default function NutritionPage() {
  const { user } = useAuth();
  const { preferences } = useUserPreferences();
  // Redirect if not authenticated or onboarded.

  // Macro goal state and editing helpers.
  const [goals, setGoals] = useState({ carbs: 200, protein: 150, fats: 70 });
  const [editingGoals, setEditingGoals] = useState(false);
  const [goalInputs, setGoalInputs] = useState({
    carbs: goals.carbs.toString(),
    protein: goals.protein.toString(),
    fats: goals.fats.toString(),
  });

  // Meal logging state.
  const [mealName, setMealName] = useState("");
  const [mealCarbs, setMealCarbs] = useState("");
  const [mealProtein, setMealProtein] = useState("");
  const [mealFats, setMealFats] = useState("");
  const [meals, setMeals] = useState<Meal[]>([]);

  // Favourite meals.
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoriteInput, setFavoriteInput] = useState("");

  // Pantry/fridge tracking.
  const [pantry, setPantry] = useState<PantryItem[]>([]);
  const [pantryInput, setPantryInput] = useState("");

  const [chatOpen, setChatOpen] = useState(false);

  // Helpers.
  const totalMacros = meals.reduce(
    (acc, meal) => {
      acc.carbs += meal.carbs;
      acc.protein += meal.protein;
      acc.fats += meal.fats;
      return acc;
    },
    { carbs: 0, protein: 0, fats: 0 }
  );

  const remaining = {
    carbs: Math.max(goals.carbs - totalMacros.carbs, 0),
    protein: Math.max(goals.protein - totalMacros.protein, 0),
    fats: Math.max(goals.fats - totalMacros.fats, 0),
  };

  // Save new macro goals.
  const saveGoals = () => {
    const newGoals = {
      carbs: Number(goalInputs.carbs) || goals.carbs,
      protein: Number(goalInputs.protein) || goals.protein,
      fats: Number(goalInputs.fats) || goals.fats,
    };
    setGoals(newGoals);
    setEditingGoals(false);
    // TODO: Persist macro goals to Supabase.
  };

  // Add meal to log.
  const addMeal = () => {
    if (!mealName) return;
    const newMeal: Meal = {
      id: Date.now().toString(),
      name: mealName,
      carbs: Number(mealCarbs) || 0,
      protein: Number(mealProtein) || 0,
      fats: Number(mealFats) || 0,
    };
    setMeals((prev) => [...prev, newMeal]);
    setMealName("");
    setMealCarbs("");
    setMealProtein("");
    setMealFats("");
    // TODO: Persist meal logs to Supabase.
  };

  // Favourite list helpers.
  const addFavorite = () => {
    if (!favoriteInput.trim()) return;
    setFavorites((prev) => [...prev, favoriteInput.trim()]);
    setFavoriteInput("");
    // TODO: Persist favourites to Supabase.
  };
  const removeFavorite = (item: string) => {
    setFavorites((prev) => prev.filter((f) => f !== item));
  };

  // Pantry helpers.
  const addPantryItem = () => {
    if (!pantryInput.trim()) return;
    const newItem: PantryItem = {
      id: Date.now().toString(),
      name: pantryInput.trim(),
      inStock: true,
    };
    setPantry((prev) => [...prev, newItem]);
    setPantryInput("");
    // TODO: Persist pantry to Supabase.
  };
  const togglePantryItem = (id: string) => {
    setPantry((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, inStock: !item.inStock } : item
      )
    );
  };

  const generateGroceryList = () => {
    // Stub for generating a grocery list from logged meals. Replace
    // with logic that analyses ingredients and uses a health‑rating API.
    const uniqueMeals = Array.from(new Set(meals.map((m) => m.name)));
    alert("Grocery list for meals: " + uniqueMeals.join(", "));
  };

  const suggestRecipe = () => {
    // Stub for AI recipe suggestion. Replace with call to OpenAI or
    // another recipe API, passing user preferences and pantry contents.
    alert("Recipe suggestion feature coming soon!");
  };
  if (!user) return <Redirect href="/app/(auth)/login" />;
  if (!preferences) return <Redirect href="/app/(auth)/onboarding" />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nutrition & Meal Planning</Text>

      {/* Macro goals section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Daily Macro Goals</Text>
        {editingGoals ? (
          <>
            <View style={styles.goalRow}>
              <TextInput
                style={styles.goalInput}
                placeholder="Carbs"
                keyboardType="numeric"
                value={goalInputs.carbs}
                onChangeText={(v) => setGoalInputs((p) => ({ ...p, carbs: v }))}
              />
              <TextInput
                style={styles.goalInput}
                placeholder="Protein"
                keyboardType="numeric"
                value={goalInputs.protein}
                onChangeText={(v) =>
                  setGoalInputs((p) => ({ ...p, protein: v }))
                }
              />
              <TextInput
                style={styles.goalInput}
                placeholder="Fats"
                keyboardType="numeric"
                value={goalInputs.fats}
                onChangeText={(v) => setGoalInputs((p) => ({ ...p, fats: v }))}
              />
            </View>
            <TouchableOpacity style={styles.saveButton} onPress={saveGoals}>
              <Text style={styles.saveButtonText}>Save Goals</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={styles.macroRow}>
              <Text style={styles.macroLabel}>Carbs: {goals.carbs}g</Text>
              <Text style={styles.macroLabel}>Protein: {goals.protein}g</Text>
              <Text style={styles.macroLabel}>Fats: {goals.fats}g</Text>
            </View>
            <View style={styles.macroRow}>
              <Text style={styles.macroRemaining}>
                Remaining: {remaining.carbs} / {remaining.protein} /{" "}
                {remaining.fats} g
              </Text>
            </View>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => setEditingGoals(true)}
            >
              <Text style={styles.editButtonText}>Edit Goals</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Meal logging form */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Add Meal</Text>
        <View style={styles.mealRow}>
          <TextInput
            style={styles.mealNameInput}
            placeholder="Meal name"
            value={mealName}
            onChangeText={setMealName}
          />
          <TextInput
            style={styles.macroInput}
            placeholder="C"
            keyboardType="numeric"
            value={mealCarbs}
            onChangeText={setMealCarbs}
          />
          <TextInput
            style={styles.macroInput}
            placeholder="P"
            keyboardType="numeric"
            value={mealProtein}
            onChangeText={setMealProtein}
          />
          <TextInput
            style={styles.macroInput}
            placeholder="F"
            keyboardType="numeric"
            value={mealFats}
            onChangeText={setMealFats}
          />
          <TouchableOpacity style={styles.addButton} onPress={addMeal}>
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Meals list */}
      <FlatList
        data={meals}
        keyExtractor={(m) => m.id}
        ListHeaderComponent={() => (
          <Text style={styles.sectionTitle}>Meals Logged</Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.listName}>{item.name}</Text>
            <Text style={styles.listMacros}>
              {item.carbs}C / {item.protein}P / {item.fats}F
            </Text>
          </View>
        )}
        ListEmptyComponent={() => (
          <Text style={styles.placeholder}>No meals logged yet.</Text>
        )}
      />

      {/* Favourite dishes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Favourite Meals</Text>
        <View style={styles.mealRow}>
          <TextInput
            style={styles.mealNameInput}
            placeholder="Add favourite"
            value={favoriteInput}
            onChangeText={setFavoriteInput}
          />
          <TouchableOpacity style={styles.addButton} onPress={addFavorite}>
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={favorites}
          keyExtractor={(m) => m}
          renderItem={({ item }) => (
            <View style={styles.listItem}>
              <Text style={styles.listName}>{item}</Text>
              <TouchableOpacity onPress={() => removeFavorite(item)}>
                <Text style={{ color: colors.danger }}>Remove</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={() => (
            <Text style={styles.placeholder}>No favourites yet.</Text>
          )}
        />
      </View>

      {/* Pantry/fridge tracking */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pantry & Fridge</Text>
        <View style={styles.mealRow}>
          <TextInput
            style={styles.mealNameInput}
            placeholder="Add item"
            value={pantryInput}
            onChangeText={setPantryInput}
          />
          <TouchableOpacity style={styles.addButton} onPress={addPantryItem}>
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={pantry}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.listItem}
              onPress={() => togglePantryItem(item.id)}
            >
              <Text style={styles.listName}>{item.name}</Text>
              <Text
                style={{ color: item.inStock ? colors.success : colors.danger }}
              >
                {item.inStock ? "In stock" : "Out"}
              </Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={() => (
            <Text style={styles.placeholder}>No items yet.</Text>
          )}
        />
      </View>

      {/* Actions */}
      <TouchableOpacity
        style={styles.actionButton}
        onPress={generateGroceryList}
      >
        <Text style={styles.actionText}>Generate Grocery List</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.actionButton} onPress={suggestRecipe}>
        <Text style={styles.actionText}>Suggest a Recipe</Text>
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
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  macroRow: { flexDirection: "row", justifyContent: "space-between" },
  macroLabel: { fontSize: 14, color: colors.textSecondary },
  macroRemaining: { fontSize: 14, color: colors.info },
  goalRow: { flexDirection: "row", justifyContent: "space-between" },
  goalInput: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    padding: 8,
    marginRight: 6,
    textAlign: "center",
    color: colors.textPrimary,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 8,
  },
  saveButtonText: { color: "#fff", fontWeight: "bold" },
  editButton: {
    backgroundColor: colors.info,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 8,
  },
  editButtonText: { color: "#fff", fontWeight: "bold" },
  mealRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  mealNameInput: {
    flex: 2,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    padding: 8,
    marginRight: 6,
    color: colors.textPrimary,
  },
  macroInput: {
    flex: 0.6,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    padding: 8,
    marginRight: 6,
    textAlign: "center",
    color: colors.textPrimary,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  addButtonText: { color: "#fff", fontWeight: "bold" },
  listItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  listName: { fontSize: 16, color: colors.textPrimary },
  listMacros: { fontSize: 14, color: colors.textSecondary },
  placeholder: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: "italic",
    textAlign: "center",
    marginTop: 8,
  },
  actionButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginVertical: 8,
  },
  actionText: { color: "#fff", fontWeight: "bold" },
});
