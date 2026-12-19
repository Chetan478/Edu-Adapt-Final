import { createContext, useEffect, useRef, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { profileApi } from '../services/profileService';

export const UserPreferencesContext = createContext(null);

const defaultPreferences = {
  genderIllustration: 'neutral',
  language: 'English (US)',
  fontFamily: 'Inter',
  learningTrack: 'Software Development',
  dailyGoalMinutes: 60,
  notifications: {
    studyReminders: true,
    quizAlerts: true,
    weeklyDigest: false,
    aiSuggestions: true,
  },
  privacy: {
    shareProgressWithMentor: false,
    showOnLeaderboard: false,
  },
};

const ACCOUNT_CHANGED = 'Your account changed. Sign in again.';

function mapPreferences(profile) {
  if (!profile) return defaultPreferences;

  return {
    genderIllustration: profile.gender_illustration,
    language: profile.language,
    fontFamily: profile.font_family,
    learningTrack: profile.learning_track,
    dailyGoalMinutes: profile.daily_goal_minutes,
    notifications: {
      studyReminders: profile.study_reminders,
      quizAlerts: profile.quiz_alerts,
      weeklyDigest: profile.weekly_digest,
      aiSuggestions: profile.ai_suggestions,
    },
    privacy: {
      shareProgressWithMentor: profile.share_progress_with_mentor,
      showOnLeaderboard: profile.show_on_leaderboard,
    },
  };
}

function preferencesPayload(updates) {
  const payload = {};
  const fields = {
    genderIllustration: 'gender_illustration',
    language: 'language',
    fontFamily: 'font_family',
    learningTrack: 'learning_track',
    dailyGoalMinutes: 'daily_goal_minutes',
  };
  const notificationFields = {
    studyReminders: 'study_reminders',
    quizAlerts: 'quiz_alerts',
    weeklyDigest: 'weekly_digest',
    aiSuggestions: 'ai_suggestions',
  };
  const privacyFields = {
    shareProgressWithMentor: 'share_progress_with_mentor',
    showOnLeaderboard: 'show_on_leaderboard',
  };

  function copyFields(source, mapping) {
    for (const [key, target] of Object.entries(mapping)) {
      if (source?.[key] !== undefined) payload[target] = source[key];
    }
  }

  copyFields(updates, fields);
  copyFields(updates.notifications, notificationFields);
  copyFields(updates.privacy, privacyFields);
  return payload;
}

export function UserPreferencesProvider({ children }) {
  const { user, updateProfile } = useAuth();
  const userId = user?.isAuthenticated ? user.id : null;
  const [record, setRecord] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [savingFor, setSavingFor] = useState(null);
  const accountRef = useRef(null);
  const pendingRef = useRef(null);

  // Never expose a previous account's profile, even before effects run.
  const currentRecord = userId !== null && record?.userId === userId ? record : null;
  const profile = currentRecord?.status === 'ready' ? currentRecord.profile : null;
  const profileLoading = userId !== null && (!currentRecord || currentRecord.status === 'loading');
  const profileError = currentRecord?.status === 'error' ? currentRecord.error : '';
  const saving = userId !== null && savingFor === userId;
  const preferences = mapPreferences(profile);

  useEffect(() => {
    const account = { userId };
    accountRef.current = account;
    pendingRef.current = null;
    setSavingFor(null);

    if (userId === null) {
      setRecord(null);
      return () => {
        if (accountRef.current === account) accountRef.current = null;
      };
    }

    setRecord({ userId, status: 'loading', profile: null });

    async function loadProfile() {
      try {
        const data = await profileApi.me(userId);
        if (accountRef.current !== account) return;
        if (data?.user_id !== userId) throw new Error(ACCOUNT_CHANGED);

        setRecord({ userId, status: 'ready', profile: data });
        updateProfile({ expectedUserId: userId, name: data.display_name });
      } catch (err) {
        if (accountRef.current === account) {
          setRecord({
            userId,
            status: 'error',
            error: err.message || 'Unable to load your profile.',
          });
        }
      }
    }

    loadProfile();
    return () => {
      if (accountRef.current === account) accountRef.current = null;
    };
  }, [userId, reloadKey, updateProfile]);

  useEffect(() => {
    document.documentElement.style.setProperty(
      '--font-body',
      `'${preferences.fontFamily}', 'Inter', system-ui, sans-serif`
    );
  }, [preferences.fontFamily]);

  const reloadProfile = () => setReloadKey((prev) => prev + 1);

  const saveProfile = async (changes) => {
    const account = accountRef.current;
    if (userId === null || account?.userId !== userId || !profile) {
      throw new Error('Your profile is not ready. Please sign in again.');
    }
    if (pendingRef.current) throw new Error('Please wait for the current save.');

    const operation = {};
    pendingRef.current = operation;
    setSavingFor(userId);

    try {
      const data = await profileApi.update(changes, userId);
      if (accountRef.current !== account || pendingRef.current !== operation) {
        throw new Error(ACCOUNT_CHANGED);
      }
      if (data?.user_id !== userId) throw new Error(ACCOUNT_CHANGED);

      setRecord({ userId, status: 'ready', profile: data });
      updateProfile({ expectedUserId: userId, name: data.display_name });
      return data;
    } catch (err) {
      if (accountRef.current === account &&
          (err.status === 401 || err.status === 403 || err.message === ACCOUNT_CHANGED)) {
        setRecord({ userId, status: 'error', error: err.message });
      }
      throw err;
    } finally {
      if (pendingRef.current === operation) {
        pendingRef.current = null;
        setSavingFor(null);
      }
    }
  };

  const updatePreferences = (updates) => saveProfile(preferencesPayload(updates));
  const setGenderIllustration = (genderIllustration) => updatePreferences({ genderIllustration });

  return (
    <UserPreferencesContext.Provider value={{
      profile,
      preferences,
      profileLoading,
      profileError,
      saving,
      reloadProfile,
      saveProfile,
      updatePreferences,
      setGenderIllustration,
    }}>
      {children}
    </UserPreferencesContext.Provider>
  );
}
