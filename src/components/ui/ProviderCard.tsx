import React from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { TierBadge } from './TierBadge';
import { isRTL } from '@/src/i18n';
import { usePreferences } from '@/src/context/PreferencesContext';

export interface ProviderCardProps {
  id: string;
  name: string;
  category: string;
  rating?: number;
  totalJobs?: number;
  basePrice?: number;
  tier?: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  photoUrl?: string | null;
  onPress?: () => void;
  className?: string;
}

export const ProviderCard: React.FC<ProviderCardProps> = ({
  name,
  category,
  rating = 5.0,
  totalJobs = 0,
  basePrice = 500,
  tier = 'Bronze',
  photoUrl,
  onPress,
  className = '',
}) => {
  const rtl = isRTL();
  const { isDark, scaled } = usePreferences();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${category}, ${rating} stars, PKR ${basePrice}`}
      style={{
        backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
        borderColor: isDark ? '#2A3530' : '#E5E7EB',
      }}
      className={`w-full p-4 rounded-2xl border mb-3 shadow-sm active:opacity-85 ${className}`}
    >
      <View className={`flex-row items-center gap-3.5 ${rtl ? 'flex-row-reverse' : ''}`}>
        {photoUrl ? (
          <Image
            source={{ uri: photoUrl }}
            className="w-14 h-14 rounded-full bg-gray-100"
          />
        ) : (
          <View className="w-14 h-14 rounded-full bg-primarySoft items-center justify-center border border-primary/20">
            <Text className="text-base font-bold text-primary">
              {name.slice(0, 2).toUpperCase()}
            </Text>
          </View>
        )}

        <View className="flex-1">
          <View
            className={`flex-row items-center justify-between ${
              rtl ? 'flex-row-reverse' : ''
            }`}
          >
            <Text
              numberOfLines={1}
              style={{ fontSize: scaled(15), color: isDark ? '#F9FAFB' : '#111827' }}
              className={`font-bold ${rtl ? 'text-right' : 'text-left'}`}
            >
              {name}
            </Text>
            <TierBadge tier={tier} />
          </View>

          <Text
            style={{ fontSize: scaled(12), color: isDark ? '#9CA3AF' : '#6B7280' }}
            className={`mt-0.5 ${rtl ? 'text-right' : 'text-left'}`}
          >
            {category}
          </Text>

          <View
            style={{ borderTopColor: isDark ? '#2A3530' : '#F3F4F6' }}
            className={`flex-row items-center justify-between mt-2 pt-2 border-t ${
              rtl ? 'flex-row-reverse' : ''
            }`}
          >
            <View className={`flex-row items-center gap-1.5 ${rtl ? 'flex-row-reverse' : ''}`}>
              <Text className="text-amber-500 font-bold text-xs">★</Text>
              <Text style={{ color: isDark ? '#E5E7EB' : '#1F2937' }} className="text-xs font-bold">
                {rating.toFixed(1)}
              </Text>
              <Text className="text-[11px] text-gray-400">
                ({totalJobs} jobs)
              </Text>
            </View>

            <Text className="text-xs font-bold text-emerald-600">
              PKR {basePrice}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
};
