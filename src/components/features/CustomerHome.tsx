import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Image,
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
  Bug,
  Eye,
  Truck,
  Sprout,
  Flame,
  Sun,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/src/context/AuthContext';
import { usePreferences } from '@/src/context/PreferencesContext';
import { useBookings, useProviders } from '@/src/hooks/useSupabase';
import { getCurrentCoords } from '@/src/utils/geolocation';
import { ProviderCard } from '@/src/components/ui/ProviderCard';
import { Badge } from '@/src/components/ui/Badge';
import { SiteAgentWidget } from '@/src/components/features/SiteAgentWidget';
import { colors } from '@/src/theme/tokens';
import { isRTL } from '@/src/i18n';

interface Category {
  name: string;
  priceFrom: string;
  image: string;
  icon: typeof Zap;
  color: string;
  bgColor: string;
}

export const CATEGORIES: Category[] = [
  { name: 'Electrician', priceFrom: 'From PKR 600', image: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=240&auto=format&fit=crop&q=80', icon: Zap, color: '#0F766E', bgColor: '#ECFDF5' },
  { name: 'Plumber', priceFrom: 'From PKR 500', image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=240&auto=format&fit=crop&q=80', icon: Droplet, color: '#0F766E', bgColor: '#ECFDF5' },
  { name: 'Carpenter', priceFrom: 'From PKR 700', image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=240&auto=format&fit=crop&q=80', icon: Hammer, color: '#D97706', bgColor: '#FEF3C7' },
  { name: 'Painter', priceFrom: 'From PKR 850', image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=240&auto=format&fit=crop&q=80', icon: Paintbrush, color: '#DC2626', bgColor: '#FEE2E2' },
  { name: 'AC Technician', priceFrom: 'From PKR 1,200', image: 'https://images.unsplash.com/photo-1631545806609-35d4ae440431?w=240&auto=format&fit=crop&q=80', icon: Snowflake, color: '#0284C7', bgColor: '#E0F2FE' },
  { name: 'House Cleaner', priceFrom: 'From PKR 999', image: 'https://images.unsplash.com/photo-1581578731548-c64645cc6952?w=240&auto=format&fit=crop&q=80', icon: Sparkles, color: '#059669', bgColor: '#D1FAE5' },
  { name: 'Appliance Repair', priceFrom: 'From PKR 650', image: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=240&auto=format&fit=crop&q=80', icon: Settings, color: '#4B5563', bgColor: '#F3F4F6' },
  { name: 'Mechanic', priceFrom: 'From PKR 800', image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=240&auto=format&fit=crop&q=80', icon: Car, color: '#0F766E', bgColor: '#ECFDF5' },
  { name: 'Pest Control', priceFrom: 'From PKR 1,500', image: 'https://images.unsplash.com/photo-1632935191446-6792154eb4a0?w=240&auto=format&fit=crop&q=80', icon: Bug, color: '#0F766E', bgColor: '#ECFDF5' },
  { name: 'CCTV Technician', priceFrom: 'From PKR 1,200', image: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=240&auto=format&fit=crop&q=80', icon: Eye, color: '#0284C7', bgColor: '#E0F2FE' },
  { name: 'Solar & UPS', priceFrom: 'From PKR 1,500', image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=240&auto=format&fit=crop&q=80', icon: Sun, color: '#D97706', bgColor: '#FEF3C7' },
  { name: 'Movers & Packers', priceFrom: 'From PKR 3,500', image: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?w=240&auto=format&fit=crop&q=80', icon: Truck, color: '#0F766E', bgColor: '#ECFDF5' },
  { name: 'Gardener', priceFrom: 'From PKR 600', image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=240&auto=format&fit=crop&q=80', icon: Sprout, color: '#059669', bgColor: '#D1FAE5' },
  { name: 'Welder', priceFrom: 'From PKR 900', image: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=240&auto=format&fit=crop&q=80', icon: Flame, color: '#EA580C', bgColor: '#FFEDD5' },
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
    photoURL: 'https://images.unsplash.com/photo-1581578731548-c64645cc6952?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'prov-2',
    name: 'Kamran Ashraf',
    category: 'Expert Plumber',
    rating: 4.8,
    totalJobs: 98,
    basePrice: 700,
    tier: 'Gold' as const,
    photoURL: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'prov-3',
    name: 'Nasir Iqbal',
    category: 'AC & Cooling Specialist',
    rating: 4.9,
    totalJobs: 116,
    basePrice: 1200,
    tier: 'Platinum' as const,
    photoURL: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=300&auto=format&fit=crop&q=80',
  },
];

export const CustomerHome: React.FC = () => {
  const router = useRouter();
  const { user, userProfile, updateProfile } = useAuth();
  const { isDark, scaled } = usePreferences();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const rtl = isRTL();

  const { data: bookingsData = [] } = useBookings(user?.id, 'customer');
  const { data: providersData = [] } = useProviders('');

  const activeBooking = (bookingsData as any[]).find(
    (b) => b.status === 'pending' || b.status === 'confirmed' || b.status === 'in_progress'
  );
  const topProviders = [...(providersData as any[])]
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 5);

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
    <View className="flex-1" style={{ backgroundColor: isDark ? '#121212' : '#F8FAFC' }}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: Math.max(insets.top + 8, 16), paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4">
          {/* ================= TOP BAR: BRAND + LOCATION PILL + ALERTS ================= */}
          <View
            className={`flex-row items-center justify-between mb-3 ${
              rtl ? 'flex-row-reverse' : ''
            }`}
          >
            <View className="flex-row items-center gap-2.5">
              <View
                className="w-9 h-9 overflow-hidden rounded-xl border border-emerald-100 bg-white"
              >
                <Image
                  source={require('@/assets/logo.jpeg')}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                />
              </View>
              <View>
                <Text
                  testID="home-greeting"
                  style={{ fontSize: scaled(19), color: isDark ? '#F9FAFB' : '#0F172A' }}
                  className="font-bold leading-tight"
                >
                  Khidmat
                </Text>
                <Text style={{ fontSize: scaled(9), color: '#0F766E', letterSpacing: 1 }} className="font-bold uppercase">
                  SERVICES
                </Text>
              </View>
            </View>

          <View className="flex-row items-center gap-2">
            {/* Location Pill */}
            <Pressable
              testID="home-location-pill"
              onPress={() => router.push('/profile')}
              style={{
                backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
                borderColor: isDark ? '#2A3530' : '#E2E8F0',
              }}
              className="flex-row items-center gap-1 px-3 py-1.5 rounded-full border shadow-xs active:opacity-80"
            >
              <MapPin size={13} color={isDark ? '#34D399' : '#0F766E'} />
              <Text
                style={{ fontSize: scaled(12), color: isDark ? '#F3F4F6' : '#0F172A' }}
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
                borderColor: isDark ? '#2A3530' : '#E2E8F0',
              }}
              className="w-9 h-9 rounded-full border items-center justify-center shadow-xs active:opacity-80"
            >
              <Bell size={16} color={isDark ? '#E5E7EB' : '#475569'} />
            </Pressable>
          </View>
        </View>

        {/* ================= EXPRESS STATUS & QUICK FILTER CHIPS ================= */}
        <View className="mb-3">
          <View
            style={{ backgroundColor: isDark ? '#112A24' : '#ECFDF5', borderColor: isDark ? '#1B4339' : '#D1FAE5' }}
            className="self-start flex-row items-center gap-1.5 px-3 py-1 rounded-full border mb-3"
          >
            <View style={{ backgroundColor: '#10B981' }} className="w-2 h-2 rounded-full" />
            <Text style={{ fontSize: scaled(11), color: isDark ? '#6EE7B7' : '#065F46' }} className="font-semibold">
              30-min express available in {city}
            </Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={() => router.push('/providers')}
                style={{ backgroundColor: '#0F766E' }}
                className="px-3.5 py-1.5 rounded-full active:opacity-85"
              >
                <Text style={{ fontSize: scaled(11) }} className="font-semibold text-white">
                  All Services
                </Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/matching?q=emergency')}
                style={{
                  backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
                  borderColor: isDark ? '#2A3530' : '#E2E8F0',
                }}
                className="px-3.5 py-1.5 rounded-full border active:opacity-80"
              >
                <Text style={{ fontSize: scaled(11), color: isDark ? '#E2E8F0' : '#334155' }} className="font-medium">
                  Emergency Urgent
                </Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/matching?q=budget')}
                style={{
                  backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
                  borderColor: isDark ? '#2A3530' : '#E2E8F0',
                }}
                className="px-3.5 py-1.5 rounded-full border active:opacity-80"
              >
                <Text style={{ fontSize: scaled(11), color: isDark ? '#E2E8F0' : '#334155' }} className="font-medium">
                  Under PKR 1,000
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>

        {/* ================= STITCH THEME 1 HERO: GEMINI AI + SEARCH ================= */}
        <View
          style={{ backgroundColor: '#0F766E' }}
          className="mb-6 rounded-3xl p-4 shadow-md"
        >
          {/* Header Row */}
          <View className={`flex-row items-center justify-between mb-3 ${rtl ? 'flex-row-reverse' : ''}`}>
            <View className="rounded-full bg-white/15 px-2.5 py-1 flex-row items-center gap-1">
              <Sparkles size={11} color="#A7F3D0" />
              <Text className="text-[10px] font-semibold text-emerald-50">Gemini AI Diagnosis</Text>
            </View>
            <Text className="text-[10px] font-bold tracking-wider text-emerald-200 uppercase">
              SMART DISPATCH
            </Text>
          </View>

          {/* AI Chatbot Entry */}
          <Pressable
            testID="home-ai-chatbot-card"
            onPress={() => setAgentOpen(true)}
            className="mb-3.5 rounded-2xl bg-white/10 p-3 active:opacity-85"
          >
            <View className={`flex-row items-center justify-between gap-3 ${rtl ? 'flex-row-reverse' : ''}`}>
              <View className="flex-row items-center gap-2.5 flex-1">
                <View style={{ backgroundColor: '#10B981' }} className="w-9 h-9 rounded-full items-center justify-center">
                  <Bot size={18} color="#FFFFFF" />
                </View>
                <View className="flex-1">
                  <Text style={{ fontSize: scaled(13) }} className="font-bold text-white">
                    Assalamu Alaikum{firstName ? `, ${firstName}` : ''}!
                  </Text>
                  <Text style={{ fontSize: scaled(11) }} className="text-emerald-100/90 mt-0.5">
                    Describe your home issue — Gemini AI matches verified pros
                  </Text>
                </View>
              </View>
              <View style={{ backgroundColor: '#10B981' }} className="rounded-xl px-3 py-1.5">
                <Text style={{ fontSize: scaled(11) }} className="font-bold text-white">
                  Ask AI
                </Text>
              </View>
            </View>
          </Pressable>

          {/* Integrated Search Bar */}
          <View
            style={{
              backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
              borderColor: focused ? '#10B981' : 'transparent',
            }}
            className="flex-row items-center rounded-2xl px-3.5 border shadow-xs"
          >
            <Search size={18} color={isDark ? '#34D399' : '#0F766E'} />
            <TextInput
              testID="home-search-input"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onSubmitEditing={() => submitSearch()}
              placeholder="Search electrician, plumber, AC repair..."
              placeholderTextColor="#9CA3AF"
              style={{ fontSize: scaled(14), color: isDark ? '#F9FAFB' : '#0F172A' }}
              className="ml-2.5 flex-1 py-3"
              returnKeyType="search"
            />
          </View>
        </View>

        {/* ================= RECENT BOOKING STRIP (LIVE SUPABASE) ================= */}
        {activeBooking ? (
          <View
            testID="home-recent-activity"
            style={{
              backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
              borderColor: isDark ? '#2A3530' : '#E2E8F0',
            }}
            className="mb-6 rounded-2xl border p-4 shadow-xs"
          >
            <View className="flex-row items-center justify-between mb-2">
              <View className="flex-row items-center gap-2">
                <Clock size={15} color={isDark ? '#34D399' : colors.primary} />
                <Text style={{ fontSize: scaled(12), color: isDark ? '#F3F4F6' : '#0F172A' }} className="font-bold">
                  Recent Activity
                </Text>
              </View>
              <Badge
                label={
                  activeBooking.status === 'in_progress'
                    ? 'In Progress'
                    : activeBooking.status === 'confirmed'
                    ? 'Confirmed'
                    : 'Pending'
                }
                variant={activeBooking.status === 'confirmed' ? 'success' : 'warning'}
              />
            </View>
            <Text style={{ fontSize: scaled(14), color: isDark ? '#E5E7EB' : '#0F172A' }} className="font-semibold">
              {activeBooking.providerCategory || 'Service Booking'} • {activeBooking.providerName || 'Ustad'}
            </Text>
            <Text style={{ fontSize: scaled(12), color: isDark ? '#9CA3AF' : '#64748B' }} className="mt-0.5">
              {activeBooking.date} • {activeBooking.timeSlot}
            </Text>
            <Pressable
              onPress={() => router.push('/bookings')}
              style={{ borderTopColor: isDark ? '#2A3530' : '#F1F5F9' }}
              className="mt-3 pt-2.5 border-t flex-row items-center justify-between active:opacity-75"
            >
              <Text className="text-xs font-semibold text-primary">Track Live Status</Text>
              <ChevronRight size={14} color={isDark ? '#34D399' : colors.primary} />
            </Pressable>
          </View>
        ) : null}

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
                  <Image
                    source={{ uri: cat.image }}
                    style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: cat.bgColor }}
                    resizeMode="cover"
                  />
                  <View className="flex-1">
                    <Text
                      numberOfLines={1}
                      style={{ fontSize: scaled(12), color: isDark ? '#F3F4F6' : '#0F172A' }}
                      className="font-bold"
                    >
                      {cat.name}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={{ fontSize: scaled(10), color: isDark ? '#6EE7B7' : '#0F766E' }}
                      className="font-semibold mt-0.5"
                    >
                      {cat.priceFrom}
                    </Text>
                  </View>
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

          {topProviders.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {topProviders.map((prov: any) => {
                const pid = prov.userId || prov.id;
                return (
                  <View key={pid} style={{ width: 290, marginRight: 12 }}>
                    <ProviderCard
                      id={pid}
                      name={prov.name}
                      category={prov.category || 'Service Pro'}
                      rating={prov.rating ?? 5.0}
                      totalJobs={prov.totalJobs ?? 0}
                      basePrice={prov.basePrice ?? 500}
                      tier={prov.tier || 'Bronze'}
                      photoUrl={prov.photoURL}
                      onPress={() => router.push(`/provider/${pid}`)}
                    />
                  </View>
                );
              })}
            </ScrollView>
          ) : (
            <Pressable
              onPress={() => router.push('/providers')}
              style={{
                backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
                borderColor: isDark ? '#2A3530' : '#E2E8F0',
              }}
              className="rounded-2xl border p-4 items-center justify-center"
            >
              <Text style={{ fontSize: scaled(13), color: isDark ? '#CBD5E1' : '#475569' }} className="font-medium">
                Tap to explore verified providers in {city}
              </Text>
            </Pressable>
          )}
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
            <Text style={{ fontSize: scaled(14), color: isDark ? '#D1FAE5' : '#0F172A' }} className="font-bold">
              Khidmat Tahafuz Guarantee
            </Text>
          </View>
          <Text style={{ fontSize: scaled(12), color: isDark ? '#A7F3D0' : '#475569' }} className="leading-relaxed">
            CNIC Verified Ustads • Standardized PKR Rates • 7-Day Post-Service Warranty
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
