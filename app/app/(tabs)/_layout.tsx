// app/(tabs)/_layout.tsx
// Defines the bottom tab navigation for the main areas of the app.
// This file uses Expo Router's <Tabs> component, which works
// similarly to Next.js layouts. Each tab corresponds to a file in
// this folder. A user must be authenticated and have completed
// onboarding before accessing these screens; redirects are handled
// in each page.

import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import colors from "../../constants/colors";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.secondary },
        tabBarIcon: ({ color, size }) => {
          let iconName: string;
          switch (route.name) {
            case "index":
              iconName = "home";
              break;
            case "plans":
              iconName = "barbell";
              break;
            case "workouts":
              iconName = "fitness";
              break;
            case "nutrition":
              iconName = "nutrition";
              break;
            case "analytics":
              iconName = "stats-chart";
              break;
            case "social":
              iconName = "people";
              break;
            case "schedule":
              iconName = "calendar";
              break;
            case "profile":
              iconName = "person";
              break;
            default:
              iconName = "ellipse";
          }
          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="plans" options={{ title: "Plans" }} />
      <Tabs.Screen name="workouts" options={{ title: "Workouts" }} />
      <Tabs.Screen name="nutrition" options={{ title: "Nutrition" }} />
      <Tabs.Screen name="analytics" options={{ title: "Analytics" }} />
      <Tabs.Screen name="social" options={{ title: "Social" }} />
      <Tabs.Screen name="schedule" options={{ title: "Schedule" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
