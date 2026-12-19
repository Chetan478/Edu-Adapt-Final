import { useContext } from 'react';
import { UserPreferencesContext } from '../context/UserPreferencesContext';

export function usePreferences() {
  const ctx = useContext(UserPreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within UserPreferencesProvider');
  }
  return ctx;
}
