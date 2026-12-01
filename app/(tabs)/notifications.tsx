import React, { useEffect } from 'react';
import { BRAND } from '@/src/theme/colors';
import { View, Text, ScrollView, RefreshControl, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Bell, BellOff, CalendarCheck, ShieldCheck } from 'lucide-react-native';
import { useAuth } from '@/src/context/AuthContext';
import { usePreferences } from '@/src/context/PreferencesContext';
import { useNotifications, useMarkNotificationsRead } from '@/src/hooks/useSupabase';
import { Icon } from '@/src/components/ui/Icon';
import { EmptyState } from '@/src/components/ui/EmptyState';

/** Relative "x min ago" stamp; notifications are informational, minute precision is enough. */
function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

/** DB schema only carries `message`; titles are derived from the event type. */
const TYPE_TITLES: Record<string, string> = {
  job_accepted: 'Booking accepted',
  job_completed: 'Job completed',
  job_confirmed: 'Booking update',
  booking_rescheduled: 'Booking rescheduled',
  invitation: 'New service request',
};

export default function NotificationsScreen() {
  const { user } = useAuth();
  const { isDark, scaled } = usePreferences();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: notifications, isLoading, refetch, isRefetching } = useNotifications(user?.id);
  const markRead = useMarkNotificationsRead(user?.id);

  const unreadCount = (notifications ?? []).filter((n: any) => !n.read).length;

  // Opening the tab is the read-signal; fire once per visit when something is unread.
  useEffect(() => {
    if (unreadCount > 0) {
      markRead.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unreadCount === 0, !!notifications]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)' as any);
    }
  };

  const handlePress = (n: any) => {
    if (n.booking_id) {
      router.push(`/track/${n.booking_id}` as any);
    } else if (n.type === 'invitation') {
      router.push('/(tabs)/bookings' as any);
    }
  };

  const iconFor = (type: string) => {
    if (type === 'booking') return CalendarCheck;
    if (type === 'safety' || type === 'kyc') return ShieldCheck;
    return Bell;
  };

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: isDark ? '#121212' : '#F8FAFC' }}
    >
      <View
        className="w-full max-w-2xl self-center px-5 pb-3"
        style={{ paddingTop: Math.max(insets.top + 10, 18) }}
      >
        <View className="flex-row items-center gap-3">
          <Pressable
            testID="notifications-back-button"
            onPress={handleBack}
            accessibilityLabel="Back"
            accessibilityRole="button"
            style={{
              backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
              borderColor: isDark ? '#2A3530' : '#E2E8F0',
            }}
            className="w-10 h-10 rounded-full border items-center justify-center shadow-xs active:opacity-80"
          >
            <ArrowLeft size={18} color={isDark ? '#F3F4F6' : '#0F172A'} />
          </Pressable>
          <View className="flex-1">
            <Text
              style={{ fontSize: scaled(22), color: isDark ? '#F9FAFB' : '#0F172A' }}
              className="font-bold"
            >
              Notifications
            </Text>
            <Text
              style={{ fontSize: scaled(12), color: isDark ? '#94A3B8' : '#64748B' }}
              className="mt-0.5"
            >
              Booking updates and account alerts
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1 w-full max-w-2xl self-center px-5"
        contentContainerStyle={{ paddingBottom: 110, flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => { void refetch(); }}
            tintColor={BRAND.primary}
          />
        }
      >
        {isLoading ? (
          <View className="mt-10 items-center">
            <Text style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Loading…</Text>
          </View>
        ) : !notifications || notifications.length === 0 ? (
          <EmptyState
            icon={BellOff}
            title="No notifications yet"
            description="Booking status changes and important updates will show up here."
          />
        ) : (
          notifications.map((n: any) => (
            <Pressable
              key={n.id}
              onPress={() => handlePress(n)}
              style={{
                backgroundColor: n.read
                  ? isDark
                    ? '#1A221E'
                    : '#FFFFFF'
                  : isDark
                  ? '#122B22'
                  : '#ECFDF5',
                borderColor: n.read
                  ? isDark
                    ? '#2A3530'
                    : '#E2E8F0'
                  : isDark
                  ? '#1F4D37'
                  : '#A7F3D0',
              }}
              className="flex-row items-start gap-3 rounded-2xl border p-4 mb-3 shadow-xs active:opacity-85"
            >
              <View
                style={{ backgroundColor: isDark ? '#163529' : '#ECFDF5' }}
                className="h-10 w-10 items-center justify-center rounded-full"
              >
                <Icon icon={iconFor(n.type)} color={isDark ? '#34D399' : '#0F766E'} size={20} />
              </View>
              <View className="flex-1">
                <Text
                  style={{ fontSize: scaled(15), color: isDark ? '#F9FAFB' : '#0F172A' }}
                  className="font-semibold"
                >
                  {TYPE_TITLES[n.type] ?? 'Notification'}
                </Text>
                <Text
                  style={{ fontSize: scaled(13), color: isDark ? '#CBD5E1' : '#475569' }}
                  className="mt-0.5"
                >
                  {n.message}
                </Text>
                <Text
                  style={{ fontSize: scaled(11), color: isDark ? '#94A3B8' : '#94A3B8' }}
                  className="mt-1.5"
                >
                  {timeAgo(n.created_at)}
                </Text>
              </View>
              {!n.read && (
                <View
                  style={{ backgroundColor: '#10B981' }}
                  className="mt-1.5 h-2.5 w-2.5 rounded-full"
                />
              )}
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}
