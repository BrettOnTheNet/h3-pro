// contexts/UserPreferencesContext.js
// Holds user preferences gathered during onboarding (e.g. selected
// interests) and provides methods to update them. Preferences are
// persisted to Supabase so they can be accessed across devices. This
// context also stores user progress metrics and analytics used by
// various screens.

import { createContext, useContext, useEffect, useState } from 'react';
import supabase from '../app/supabase';
import { useAuth } from './AuthContext';

const UserPreferencesContext = createContext({
  preferences: null,
  loading: true,
  updatePreferences: async (_prefs) => {},
  progress: null,
  updateProgress: async (_p) => {},
});

export const UserPreferencesProvider = ({ children }) => {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!user) {
        if (active) {
          setPreferences(null);
          setProgress(null);
          setLoading(false);
        }
        return;
      }
      setLoading(true);

      // 1) Try to load from user_preferences
      const { data, error } = await supabase
        .from("user_preferences")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error && error.code !== "PGRST116") {
        console.warn("load user_preferences error", error);
      }

      // 2) If missing, create a default row so we don’t keep redirecting forever
      let prefs = data;
      if (!prefs) {
        const defaultPrefs = {
          user_id: user.id,
          interests: ["None"],
          share_leaderboard: true,
          macro_goal_carbs: 200,
          macro_goal_protein: 150,
          macro_goal_fats: 60,
        };
        const { data: inserted, error: insertErr } = await supabase
          .from("user_preferences")
          .insert(defaultPrefs)
          .select()
          .single();
        if (insertErr) {
          console.warn("insert default prefs error", insertErr);
        }
        prefs = inserted ?? defaultPrefs; // fall back to local default
      }

      if (active) {
        setPreferences(prefs);
        setProgress({ experience: 0, streak: 0 }); // basic defaults; adjust if you store progress elsewhere
        setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [user]);

  const updatePreferences = async (prefs) => {
    if (!user) return;
    setPreferences(prefs);
    await supabase
      .from("user_preferences")
      .upsert({ ...prefs, user_id: user.id })
      .eq("user_id", user.id);
  };

  const updateProgress = async (p) => {
    setProgress(p);
    // optional: persist to a progress table later
  };

  return (
    <UserPreferencesContext.Provider
      value={{ preferences, loading, updatePreferences, progress, updateProgress }}
    >
      {children}
    </UserPreferencesContext.Provider>
  );
};

export const useUserPreferences = () => useContext(UserPreferencesContext);
export default UserPreferencesContext;