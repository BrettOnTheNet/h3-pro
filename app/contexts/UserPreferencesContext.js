// contexts/UserPreferencesContext.js
// Holds user preferences gathered during onboarding (e.g. selected
// interests) and provides methods to update them. Preferences are
// persisted to Supabase so they can be accessed across devices. This
// context also stores user progress metrics and analytics used by
// various screens.

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { useAuth } from './AuthContext';

const UserPreferencesContext = createContext({
  preferences: null,
  loading: true,
  updatePreferences: async (prefs) => {},
  progress: null,
  updateProgress: async (progress) => {},
});

export const UserPreferencesProvider = ({ children }) => {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load preferences and progress when the user changes.
  useEffect(() => {
    if (!user) {
      setPreferences(null);
      setProgress(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const load = async () => {
      // Fetch profile row for current user. We assume a 'profiles'
      // table exists with a row per user keyed by auth UID. If not,
      // you'll need to create this table with columns for interests,
      // onboarding_complete, and any other custom data.
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      if (error) {
        console.warn('Error loading profile', error);
      } else {
        setPreferences(data?.preferences || {});
        setProgress(data?.progress || {});
      }
      setLoading(false);
    };
    load();
  }, [user]);

  // Update preferences both locally and in Supabase
  const updatePreferences = async (prefs) => {
    if (!user) return;
    setPreferences(prefs);
    const { error } = await supabase
      .from('profiles')
      .update({ preferences: prefs, onboarding_complete: true })
      .eq('id', user.id);
    if (error) {
      console.error('Failed to update preferences', error);
    }
  };

  // Update progress stats (experience points, streaks, etc.)
  const updateProgress = async (newProgress) => {
    if (!user) return;
    setProgress(newProgress);
    const { error } = await supabase
      .from('profiles')
      .update({ progress: newProgress })
      .eq('id', user.id);
    if (error) {
      console.error('Failed to update progress', error);
    }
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
