import React from 'react';
import { View } from 'react-native';
import { usePreferences } from '@/src/context/PreferencesContext';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Base surface card. The web version had a mouse-tilt (desktop only) that has
 * no mobile equivalent, so this is a clean elevated surface container.
 */
export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  const { isDark } = usePreferences();
  return (
    <View
      style={{
        backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
        borderColor: isDark ? '#2A3530' : '#E5E7EB',
      }}
      className={`w-full rounded-2xl border p-6 shadow-soft ${className}`}
    >
      {children}
    </View>
  );
};
