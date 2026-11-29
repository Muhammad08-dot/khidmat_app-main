import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Zap,
  Droplet,
  Hammer,
  Paintbrush,
  Snowflake,
  Sparkles,
  Settings,
  Car,
  Search,
  MapPin,
  Bell,
  ShieldCheck,
  ChevronRight,
  Clock,
  Bot,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/src/context/AuthContext';
import { usePreferences } from '@/src/context/PreferencesContext';
import { getCurrentCoords } from '@/src/utils/geolocation';
import { ProviderCard } from '@/src/components/ui/ProviderCard';
import { Badge } from '@/src/components/ui/Badge';
import { SiteAgentWidget } from '@/src/components/features/SiteAgentWidget';
import { colors } from '@/src/theme/tokens';
import { isRTL } from '@/src/i18n';

interface Category {
  name: string;
  icon: typeof Zap;
  color: string;
  bgColor: string;
}

export const CATEGORIES: Category[] = [
  { name: 'Electrician', icon: Zap, color: '#D97706', bgColor: '#FEF3C7' },
  { name: 'Plumber', icon: Droplet, color: '#2563EB', bgColor: '#DBEAFE' },
  { name: 'Carpenter', icon: Hammer, color: '#7C3AED', bgColor: '#EDE9FE' },
  { name: 'Painter', icon: Paintbrush, color: '#DC2626', bgColor: '#FEE2E2' },
  { name: 'AC Technician', icon: Snowflake, color: '#0284C7', bgColor: '#E0F2FE' },
  { name: 'House Cleaner', icon: Sparkles, color: '#059669', bgColor: '#D1FAE5' },
  { name: 'Appliance Repair', icon: Settings, color: '#4B5563', bgColor: '#F3F4F6' },
  { name: 'Mechanic', icon: Car, color: '#EA580C', bgColor: '#FFEDD5' },
];

const TOP_RATED_PROVIDERS = [
  {
    id: 'prov-1',
    name: 'Muhammad Tariq',
    category: 'Master Electrician',
    rating: 4.9,
    totalJobs: 142,
    basePrice: 800,
    tier: 'Platinum' as const,
  },
  {
    id: 'prov-2',
    name: 'Kamran Ashraf',
    category: 'Expert Plumber',
    rating: 4.8,
    totalJobs: 98,
    basePrice: 700,
    tier: 'Gold' as const,
  },
  {
    id: 'prov-3',
    name: 'Nasir Iqbal',
    category: 'AC & Cooling Specialist',
    rating: 4.9,
    totalJobs: 116,
    basePrice: 1200,
    tier: 'Platinum' as const,
  },
];

export const CustomerHome: React.FC = () => {
  const router = useRouter();
  const { userProfile, updateProfile } = useAuth();
  const { isDark, scaled } = usePreferences();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const rtl = isRTL();

  const [searchQuery, setSearchQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);

  const city = userProfile?.city || 'Lahore';
  const firstName = userProfile?.name?.split(' ')[0] || '';

  // Sync customer location once on mount
  useEffect(() => {
    (async () => {
      try {
        const coords = await getCurrentCoords();
        if (coords) await updateProfile({ location: coords });
      } catch (err) {
        console.warn('Failed to sync customer location:', err);
      }
    })();
  }, []);

  const submitSearch = (q?: string) => {
    const query = (q ?? searchQuery).trim();
    if (query) router.push(`/matching?q=${encodeURIComponent(query)}`);
  };

  const openCategory = (name: string) =>
    router.push(`/matching?category=${encodeURIComponent(name)}`);

  return (
    <View className="flex-1" style={{ backgroundColor: isDark ? '#121212' : '#FBFAF6' }}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: Math.max(insets.top + 8, 16), paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4">
          {/* ================= TOP BAR: BRAND + LOCATION PILL + ALERTS ================= */}
          <View
            className={`flex-row items-center justify-between mb-4 ${
              rtl ? 'flex-row-reverse' : ''
            }`}
          >
            <View>
              <Text
                testID="home-greeting"
                style={{ fontSize: scaled(22), color: isDark ? '#F9FAFB' : '#111827' }}
                className="font-bold"
              >
                Khidmat
              </Text>
            </View>

          <View className="flex-row items-center gap-2">
            {/* Location Pill */}
            <Pressable
              testID="home-location-pill"
              onPress={() => router.push('/profile')}
              style={{
                backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
                borderColor: isDark ? '#2A3530' : '#E5E7EB',
              }}
              className="flex-row items-center gap-1 px-3 py-1.5 rounded-full border shadow-xs active:opacity-80"
            >
              <MapPin size={13} color={isDark ? '#34D399' : colors.primary} />
              <Text
                style={{ fontSize: scaled(12), color: isDark ? '#F3F4F6' : '#1F2937' }}
                className="font-semibold"
              >
                {city}
              </Text>
            </Pressable>

            {/* Notification Bell */}
            <Pressable
              testID="home-notifications-button"
              onPress={() => router.push('/notifications')}
              style={{
                backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
                borderColor: isDark ? '#2A3530' : '#E5E7EB',
              }}
              className="w-9 h-9 rounded-full border items-center justify-center shadow-xs active:opacity-80"
            >
              <Bell size={16} color={isDark ? '#E5E7EB' : '#4B5563'} />
            </Pressable>
          </View>
        </View>

        {/* ================= MODERN EMERALD HERO: AI + SEARCH ================= */}
        <View
          style={{ backgroundColor: '#163F2B' }}
          className="mb-6 rounded-3xl p-4 shadow-md"
        >
          {/* Trust Pills */}
          <View className={`flex-row items-center gap-2 mb-3 ${rtl ? 'flex-row-reverse' : ''}`}>
            <View className="rounded-full bg-white/15 px-2.5 py-0.5">
              <Text className="text-[10px] font-semibold text-emerald-100">✓ Verified Pros</Text>
            </View>
            <View className="rounded-full bg-white/15 px-2.5 py-0.5">
              <Text className="text-[10px] font-semibold text-emerald-100">Fixed Rates</Text>
            </View>
            <View className="rounded-full bg-emerald-400/20 px-2.5 py-0.5">
              <Text className="text-[10px] font-semibold text-emerald-200">24/7 AI</Text>
            </View>
          </View>

          {/* AI Chatbot Entry */}
          <Pressable
            testID="home-ai-chatbot-card"
            onPress={() => setAgentOpen(true)}
            className="mb-3.5 rounded-2xl bg-white/10 p-3 active:opacity-85"
          >
            <View className={`flex-row items-center justify-between gap-3 ${rtl ? 'flex-row-reverse' : ''}`}>
              <View className="flex-row items-center gap-2.5 flex-1">
                <View className="w-9 h-9 rounded-full bg-emerald-500 items-center justify-center">
                  <Bot size={18} color="#FFFFFF" />
                </View>
                <View className="flex-1">
                  <Text style={{ fontSize: scaled(13) }} className="font-bold text-white">
                    Assalamu Alaikum{firstName ? `, ${firstName}` : ''}!
                  </Text>
                  <Text style={{ fontSize: scaled(11) }} className="text-emerald-100/85 mt-0.5">
                    Tap to chat with Khidmat AI Assistant
                  </Text>
                </View>
              </View>
              <View className="rounded-xl bg-white px-3 py-1.5">
                <Text style={{ fontSize: scaled(11) }} className="font-bold text-emerald-950">
                  Ask AI
                </Text>
              </View>
            </View>
          </Pressable>

          {/* Integrated Search Bar */}
          <View
            style={{
              backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
              borderColor: focused ? '#34D399' : 'transparent',
            }}
            className="flex-row items-center rounded-2xl px-3.5 border shadow-xs"
          >
            <Search size={18} color={isDark ? '#34D399' : colors.primary} />
            <TextInput
              testID="home-search-input"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onSubmitEditing={() => submitSearch()}
              placeholder="Search electrician, plumber, AC repair..."
              placeholderTextColor="#9CA3AF"
              style={{ fontSize: scaled(14), color: isDark ? '#F9FAFB' : '#111827' }}
              className="ml-2.5 flex-1 py-3"
              returnKeyType="search"
            />
          </View>
        </View>

        {/* ================= RECENT BOOKING STRIP ================= */}
        <View
          testID="home-recent-activity"
          style={{
            backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
            borderColor: isDark ? '#2A3530' : '#E5E7EB',
          }}
          className="mb-6 rounded-2xl border p-4 shadow-xs"
        >
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center gap-2">
              <Clock size={15} color={isDark ? '#34D399' : colors.primary} />
              <Text style={{ fontSize: scaled(12), color: isDark ? '#F3F4F6' : '#111827' }} className="font-bold">
                Recent Activity
              </Text>
            </View>
            <Badge label="In Progress" variant="warning" />
          </View>
          <Text style={{ fontSize: scaled(14), color: isDark ? '#E5E7EB' : '#1F2937' }} className="font-semibold">
            Electrical Wiring & Switchboard Repair
          </Text>
          <Text style={{ fontSize: scaled(12), color: isDark ? '#9CA3AF' : '#6B7280' }} className="mt-0.5">
            Provider on the way • ETA 18 mins
          </Text>
          <Pressable
            onPress={() => router.push('/bookings')}
            style={{ borderTopColor: isDark ? '#2A3530' : '#F3F4F6' }}
            className="mt-3 pt-2.5 border-t flex-row items-center justify-between active:opacity-75"
          >
            <Text className="text-xs font-semibold text-emerald-600">Track Live Status</Text>
            <ChevronRight size={14} color={isDark ? '#34D399' : colors.primary} />
          </Pressable>
        </View>

        {/* ================= CATEGORIES (SLEEK TILES) ================= */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text style={{ fontSize: scaled(16), color: isDark ? '#F9FAFB' : '#111827' }} className="font-bold">
              Popular Services
            </Text>
            <Pressable onPress={() => router.push('/categories')} hitSlop={8}>
              <Text className="text-xs font-semibold text-emerald-600">See All</Text>
            </Pressable>
          </View>

          <View className="flex-row flex-wrap gap-2.5">
            {CATEGORIES.map((cat) => {
              const IconCmp = cat.icon;
              return (
                <Pressable
                  key={cat.name}
                  onPress={() => openCategory(cat.name)}
                  style={{
                    width: (width - 32 - 10) / 2,
                    backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
                    borderColor: isDark ? '#2A3530' : '#E5E7EB',
                  }}
                  className="p-3.5 rounded-2xl border flex-row items-center gap-3 shadow-xs active:opacity-80"
                >
                  <View
                    style={{ backgroundColor: cat.bgColor }}
                    className="w-10 h-10 rounded-xl items-center justify-center"
                  >
                    <IconCmp size={20} color={cat.color} />
                  </View>
                  <Text
                    numberOfLines={1}
                    style={{ fontSize: scaled(12), color: isDark ? '#F3F4F6' : '#111827' }}
                    className="font-bold flex-1"
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ================= TOP RATED NEAR YOU (HORIZONTAL CAROUSEL) ================= */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-3">
            <View>
              <Text style={{ fontSize: scaled(16), color: isDark ? '#F9FAFB' : '#111827' }} className="font-bold">
                Top Rated Near You
              </Text>
              <Text style={{ fontSize: scaled(12), color: isDark ? '#9CA3AF' : '#6B7280' }}>
                Verified pros available in {city}
              </Text>
            </View>
            <Pressable onPress={() => router.push('/providers')} hitSlop={8}>
              <Text className="text-xs font-semibold text-emerald-600">Explore</Text>
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {TOP_RATED_PROVIDERS.map((prov) => (
              <View key={prov.id} style={{ width: 290, marginRight: 12 }}>
                <ProviderCard
                  id={prov.id}
                  name={prov.name}
                  category={prov.category}
                  rating={prov.rating}
                  totalJobs={prov.totalJobs}
                  basePrice={prov.basePrice}
                  tier={prov.tier}
                  onPress={() => router.push(`/provider/${prov.id}`)}
                />
              </View>
            ))}
          </ScrollView>
        </View>

        {/* ================= SAFETY & TRUST BANNER ================= */}
        <View
          style={{
            backgroundColor: isDark ? '#13291E' : '#ECFDF5',
            borderColor: isDark ? '#1F4D37' : '#A7F3D0',
          }}
          className="rounded-2xl border p-4 mb-6"
        >
          <View className="flex-row items-center gap-2.5 mb-1.5">
            <View className="w-8 h-8 rounded-full bg-emerald-600 items-center justify-center">
              <ShieldCheck size={18} color="#FFFFFF" />
            </View>
            <Text style={{ fontSize: scaled(14), color: isDark ? '#D1FAE5' : '#064E3B' }} className="font-bold">
              100% Verified Professionals
            </Text>
          </View>
          <Text style={{ fontSize: scaled(12), color: isDark ? '#A7F3D0' : '#065F46' }} className="leading-relaxed">
            Every Khidmat pro undergoes national CNIC background checks, technical skill audits, and fixed-rate verification.
          </Text>
          <Pressable
            onPress={() => router.push('/safety')}
            className="mt-3 self-start"
          >
            <Text className="text-xs font-bold text-emerald-800 underline">
              Learn how we protect you →
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
    <SiteAgentWidget externalOpen={agentOpen} onExternalOpenChange={setAgentOpen} />
  </View>
  );
};

export default CustomerHome;
