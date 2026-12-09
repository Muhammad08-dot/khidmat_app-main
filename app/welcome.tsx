import React from 'react';
import { View, Text, ScrollView, Pressable, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShieldCheck, Zap, Sparkles, ArrowRight, Calendar } from 'lucide-react-native';
import { useAuth } from '@/src/context/AuthContext';
import { usePreferences } from '@/src/context/PreferencesContext';

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: '30-Min Express Dispatch',
    desc: 'Fast arrival across Lahore, Karachi & Islamabad for urgent home repairs.',
    bg: '#ECFDF5',
    color: '#0F766E',
  },
  {
    icon: ShieldCheck,
    title: 'CNIC Verified Ustads',
    desc: 'Every technician is background-checked with standardized PKR rates & 7-day warranty.',
    bg: '#ECFDF5',
    color: '#0F766E',
  },
  {
    icon: Sparkles,
    title: 'Gemini AI Smart Match',
    desc: 'Describe any issue in Urdu or English and let AI match the exact specialist.',
    bg: '#ECFDF5',
    color: '#0F766E',
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { userProfile } = useAuth();
  const { isDark, scaled } = usePreferences();

  const firstName = userProfile?.name?.split(' ')[0] || '';
  const greeting = firstName ? `Assalamu Alaikum, ${firstName}!` : 'Assalamu Alaikum!';

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: isDark ? '#121212' : '#F8FAFC' }}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: Math.max(insets.top + 28, 44),
          paddingBottom: Math.max(insets.bottom + 24, 36),
          paddingHorizontal: 20,
          flexGrow: 1,
          justifyContent: 'center',
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full max-w-md self-center">
          {/* Brand Badge */}
          <View className="items-center mb-6">
            <View
              className="w-16 h-16 overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-md mb-4"
            >
              <Image
                source={require('@/assets/logo.jpeg')}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            </View>
            <View
              style={{
                backgroundColor: isDark ? '#112A24' : '#ECFDF5',
                borderColor: isDark ? '#1B4339' : '#D1FAE5',
              }}
              className="px-3 py-1 rounded-full border mb-3"
            >
              <Text
                style={{ fontSize: scaled(11), color: isDark ? '#6EE7B7' : '#0F766E' }}
                className="font-bold tracking-wide uppercase"
              >
                Khidmat • Ghar Ka Bharosa
              </Text>
            </View>

            <Text
              testID="welcome-title"
              style={{ fontSize: scaled(26), color: isDark ? '#F9FAFB' : '#0F172A' }}
              className="font-bold text-center"
            >
              {greeting}
            </Text>
            <Text
              style={{ fontSize: scaled(14), color: isDark ? '#94A3B8' : '#475569' }}
              className="text-center mt-2 leading-relaxed px-2"
            >
              Khidmat mein Khush Aamdeed! Trusted, CNIC-verified Ustads at your doorstep — transparent PKR pricing and 7-day Tahafuz warranty.
            </Text>
          </View>

          {/* 3 Feature Highlight Cards */}
          <View className="gap-3 mb-7">
            {HIGHLIGHTS.map((item) => {
              const IconCmp = item.icon;
              return (
                <View
                  key={item.title}
                  style={{
                    backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
                    borderColor: isDark ? '#2A3530' : '#E2E8F0',
                  }}
                  className="flex-row items-start gap-3.5 rounded-2xl border p-4 shadow-xs"
                >
                  <View
                    style={{ backgroundColor: isDark ? '#163529' : item.bg }}
                    className="w-11 h-11 rounded-xl items-center justify-center"
                  >
                    <IconCmp size={20} color={isDark ? '#34D399' : item.color} />
                  </View>
                  <View className="flex-1">
                    <Text
                      style={{ fontSize: scaled(14), color: isDark ? '#F9FAFB' : '#0F172A' }}
                      className="font-bold"
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={{ fontSize: scaled(12), color: isDark ? '#94A3B8' : '#64748B' }}
                      className="mt-0.5 leading-snug"
                    >
                      {item.desc}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Primary CTA */}
          <Pressable
            testID="welcome-explore-button"
            onPress={() => router.replace('/(tabs)' as any)}
            style={{ backgroundColor: '#0F766E' }}
            className="w-full py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-sm active:opacity-90"
          >
            <Text style={{ fontSize: scaled(15) }} className="font-bold text-white">
              Explore Services
            </Text>
            <ArrowRight size={18} color="#FFFFFF" />
          </Pressable>

          {/* Secondary Link */}
          <Pressable
            testID="welcome-bookings-button"
            onPress={() => router.replace('/(tabs)/bookings' as any)}
            className="mt-3 py-2.5 flex-row items-center justify-center gap-1.5 active:opacity-75"
          >
            <Calendar size={15} color={isDark ? '#34D399' : '#0F766E'} />
            <Text
              style={{ fontSize: scaled(13), color: isDark ? '#34D399' : '#0F766E' }}
              className="font-semibold"
            >
              View My Bookings
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

