import React, { useState } from 'react';
import { BRAND } from '@/src/theme/colors';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  Briefcase,
  Shield,
  ArrowRightLeft,
  Mail,
  Phone,
  MapPin,
  LogOut,
  Star,
  TrendingUp,
  DollarSign,
  Award,
  Sparkles,
  X,
  ChevronDown,
  ChevronUp,
  Clock,
  Languages,
  Plus,
  Pencil,
  Trash2,
  FileText,
  Scale,
  ChevronRight,
  Lock,
  Sun,
  Type,
} from 'lucide-react-native';
import { useAuth } from '@/src/context/AuthContext';
import { usePreferences } from '@/src/context/PreferencesContext';
import { uploadProfilePhoto } from '@/src/services/supabase/legacy';
import { deleteUserAccountFlow } from '@/src/services/supabase/accountDeletion';
import { getLang, setLang, type Lang, t } from '@/src/i18n';

import { Avatar } from '@/src/components/ui/Avatar';
import { TierBadge } from '@/src/components/ui/TierBadge';
import { Select } from '@/src/components/ui/Select';
import { Icon } from '@/src/components/ui/Icon';
import { maskPhoneNumber, maskCnic } from '@/src/utils/privacy';

const SPECIALTIES = [
  'Electrician',
  'Plumber',
  'Carpenter',
  'Painter',
  'AC Technician',
  'House Cleaner',
  'Appliance Repair',
  'Mechanic',
  'Gardener',
  'Movers & Packers',
  'Pest Control',
  'CCTV Technician',
  'Welder',
  'Mason',
  'Handyman',
  'Photographer',
  'Videographer',
  'Event Decorator',
  'DJ',
  'Caterer',
  'Waiter/Server',
];

/** A navigable row used by the Legal & Support and Admin cards. */
function LinkRow({
  icon,
  label,
  onPress,
  accent = BRAND.primary,
}: {
  icon: any;
  label: string;
  onPress: () => void;
  accent?: string;
}) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center justify-between py-3">
      <View className="flex-row items-center gap-2.5">
        <Icon icon={icon} color={accent} size={16} />
        <Text className="text-sm font-semibold text-ink">{label}</Text>
      </View>
      <Icon icon={ChevronRight} color={BRAND.muted} size={16} />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { themeMode, setThemeMode, isDark, fontPreset, setFontPreset, scaled } = usePreferences();
  const { user, userProfile, logout, updateProfile } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [lang, setLangState] = useState<Lang>(getLang());

  const handleSwitchLang = (next: Lang) => {
    setLang(next);
    setLangState(next);
  };

  const [categoryInput, setCategoryInput] = useState('Electrician');
  const [bioInput, setBioInput] = useState('');
  const [basePriceInput, setBasePriceInput] = useState('1500');
  const [registerError, setRegisterError] = useState<string | null>(null);

  // --- Saved addresses ------------------------------------------------
  const [addrModal, setAddrModal] = useState(false);
  const [addrEditingId, setAddrEditingId] = useState<string | null>(null);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrSaving, setAddrSaving] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/auth');
    } catch (err) {
      console.error('Failed to log out:', err);
    }
  };

  const handleEditPhoto = async () => {
    if (!user) return;
    if (Platform.OS !== 'web') {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission required', 'Allow photo library access to upload a profile photo.');
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
      base64: true,
    });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    setUploading(true);
    setPhotoError(null);
    try {
      let url: string;
      try {
        url = await uploadProfilePhoto(user.id, asset.uri);
      } catch {
        if (asset.base64) {
          url = `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`;
        } else {
          throw new Error('Upload failed');
        }
      }
      await updateProfile({ photoURL: url });
    } catch (err) {
      console.error('Photo upload error:', err);
      setPhotoError('Failed to upload profile photo. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleRegisterWorker = async () => {
    if (!categoryInput) {
      setRegisterError('Please select a service category.');
      return;
    }
    if (!bioInput.trim()) {
      setRegisterError('Please write a brief bio about your skills.');
      return;
    }
    if (!basePriceInput || Number(basePriceInput) <= 0) {
      setRegisterError('Please enter a valid hourly rate (PKR/hr).');
      return;
    }
    try {
      setRegisterError(null);
      await updateProfile({
        role: 'provider',
        current_mode: 'worker',
        category: categoryInput,
        bio: bioInput,
        basePrice: Number(basePriceInput),
        rating: null,
        totalJobs: 0,
        tier: 'Bronze',
        available: true,
        totalEarnings: 0,
        jobsHistory: [],
      });
      setShowRegisterModal(false);
    } catch (err) {
      console.error(err);
      setRegisterError('Failed to register worker profile. Please try again.');
    }
  };

  const handleModeSwitch = async () => {
    if (userProfile?.role === 'provider') {
      const nextMode = userProfile.current_mode === 'worker' ? 'client' : 'worker';
      await updateProfile({ current_mode: nextMode });
    } else {
      setShowRegisterModal(true);
    }
  };

  const addresses: any[] = (userProfile?.addresses as any[]) ?? [];

  const openAddAddr = () => {
    setAddrEditingId(null);
    setAddrLabel('Home');
    setAddrLine('');
    setAddrModal(true);
  };
  const openEditAddr = (a: any) => {
    setAddrEditingId(a.id);
    setAddrLabel(a.label ?? 'Home');
    setAddrLine(a.line ?? '');
    setAddrModal(true);
  };
  const saveAddr = async () => {
    if (!addrLine.trim()) return;
    const base = [...addresses];
    const entry = {
      id: addrEditingId ?? `a_${Date.now()}`,
      label: addrLabel.trim() || 'Home',
      line: addrLine.trim(),
    };
    if (addrEditingId) {
      const i = base.findIndex((x) => x.id === addrEditingId);
      if (i >= 0) base[i] = entry;
      else base.push(entry);
    } else {
      base.push(entry);
    }
    setAddrSaving(true);
    try {
      await updateProfile({ addresses: base });
      setAddrModal(false);
    } catch {
      Alert.alert('Could not save address', 'Please try again.');
    } finally {
      setAddrSaving(false);
    }
  };
  const removeAddr = (id: string) => {
    Alert.alert('Remove address?', 'This saved address will be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await updateProfile({ addresses: addresses.filter((a) => a.id !== id) });
          } catch {
            /* ignore */
          }
        },
      },
    ]);
  };

  const [deletingAccount, setDeletingAccount] = useState(false);

  const handleDeleteAccount = () => {
    Alert.alert(t('delete_account_title'), t('delete_account_warning'), [
      { text: t('common_cancel'), style: 'cancel' },
      {
        text: t('delete_account'),
        style: 'destructive',
        onPress: async () => {
          if (!user?.id) return;
          try {
            setDeletingAccount(true);
            await deleteUserAccountFlow(user.id);
            await logout();
            router.replace('/(auth)/auth');
          } catch (err: any) {
            Alert.alert('Failed', err?.message || 'Could not delete account. Please try again.');
          } finally {
            setDeletingAccount(false);
          }
        },
      },
    ]);
  };

  if (!userProfile) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <ActivityIndicator size="large" color={BRAND.primary} />
        <Text className="mt-4 text-sm text-ink/50">Loading profile...</Text>
      </View>
    );
  }

  const isProvider = userProfile.role === 'provider';
  const isWorkerMode = userProfile.current_mode === 'worker';

  return (
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: isDark ? '#121212' : '#F8FAFC' }}
      contentContainerStyle={{ paddingTop: Math.max(insets.top + 8, 20), paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="px-4" style={{ maxWidth: 640, width: '100%', alignSelf: 'center' }}>
        {/* Header Bar (Ref Image 3) */}
        <View className="flex-row items-center justify-between mb-4">
          <Text
            style={{ fontSize: scaled(26), color: isDark ? '#F9FAFB' : '#111827' }}
            className="font-display font-bold"
          >
            Profile
          </Text>
          <Pressable
            onPress={handleModeSwitch}
            style={{
              backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
              borderColor: isDark ? '#2A3530' : '#E5E7EB',
            }}
            className="h-10 w-10 items-center justify-center rounded-full border shadow-xs active:opacity-80"
          >
            <Icon icon={ArrowRightLeft} color={isDark ? '#34D399' : BRAND.primary} size={18} />
          </Pressable>
        </View>

        {/* Horizontal Profile Summary Card (Ref Image 3) */}
        <View
          style={{
            backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
            borderColor: isDark ? '#2A3530' : '#E5E7EB',
          }}
          className="rounded-3xl border p-4 shadow-xs"
        >
          <View className="flex-row items-center gap-3.5">
            <Pressable onPress={handleEditPhoto} className="relative">
              <Avatar
                src={userProfile.photoURL}
                name={userProfile.name}
                className="h-16 w-16 border-2 border-emerald-500/30"
              />
              <View className="absolute -bottom-1 -right-1 h-6 w-6 items-center justify-center rounded-full bg-primary border-2 border-white">
                <Icon icon={Camera} color="#fff" size={11} />
              </View>
            </Pressable>

            <View className="flex-1 min-w-0">
              <Text
                numberOfLines={1}
                style={{ fontSize: scaled(18), color: isDark ? '#F9FAFB' : '#111827' }}
                className="font-bold capitalize"
              >
                {userProfile.name}
              </Text>
              <Text
                numberOfLines={1}
                style={{ fontSize: scaled(12), color: isDark ? '#9CA3AF' : '#6B7280' }}
                className="mt-0.5"
              >
                {isProvider ? userProfile.category || 'Provider' : 'Client'} •{' '}
                {userProfile.city || 'Pakistan'}
              </Text>
              <View className="mt-1.5 flex-row items-center gap-2">
                <View className="rounded-full bg-emerald-500/15 px-2.5 py-0.5">
                  <Text className="text-[10px] font-bold text-emerald-700">
                    {isWorkerMode ? 'Worker Mode' : 'Verified Member'}
                  </Text>
                </View>
                {isProvider && userProfile.tier && <TierBadge tier={userProfile.tier} />}
              </View>
            </View>

            <Pressable
              onPress={handleEditPhoto}
              style={{ backgroundColor: isDark ? '#26322C' : '#F3F4F6' }}
              className="rounded-full px-3.5 py-1.5 active:opacity-80"
            >
              <Text
                style={{ color: isDark ? '#F3F4F6' : '#374151' }}
                className="text-xs font-semibold"
              >
                {uploading ? '...' : 'Edit'}
              </Text>
            </Pressable>
          </View>

          {photoError && (
            <Text className="mt-2 text-xs font-medium text-red-500">{photoError}</Text>
          )}
        </View>

        {/* 3-Column Stats Row (Ref Image 3) */}
        <View className="mt-3.5 flex-row gap-2.5">
          {[
            {
              value: isProvider ? String(userProfile.totalJobs ?? 0) : 'Active',
              label: isProvider ? 'Jobs' : 'Status',
            },
            {
              value: userProfile.city || 'Lahore',
              label: 'City',
            },
            {
              value: isProvider ? String((userProfile.rating ?? 5.0).toFixed(1)) : '4.9 ★',
              label: 'Rating',
            },
          ].map((stat) => (
            <View
              key={stat.label}
              style={{
                backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
                borderColor: isDark ? '#2A3530' : '#E5E7EB',
              }}
              className="flex-1 items-center rounded-2xl border py-3.5 px-2 shadow-xs"
            >
              <Text
                numberOfLines={1}
                style={{ fontSize: scaled(16), color: isDark ? '#F9FAFB' : '#111827' }}
                className="font-bold"
              >
                {stat.value}
              </Text>
              <Text
                style={{ fontSize: scaled(11), color: isDark ? '#9CA3AF' : '#6B7280' }}
                className="mt-0.5"
              >
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Account Section */}
        <Text
          style={{ fontSize: scaled(13), color: isDark ? '#9CA3AF' : '#374151' }}
          className="mt-6 mb-2.5 font-bold"
        >
          Account
        </Text>
        <View className="gap-4">
          {/* Contact information */}
          <View
            style={{
              backgroundColor: isDark ? '#1A221E' : '#FFFFFF',
              borderColor: isDark ? '#2A3530' : '#E5E7EB',
            }}
            className="rounded-2xl border p-4 shadow-xs"
          >
            <View className="gap-3.5">
              {[
                {
                  icon: Mail,
                  color: BRAND.primary,
                  label: 'Email',
                  value: userProfile.email,
                },
                {
                  icon: Phone,
                  color: BRAND.success,
                  label: 'Phone',
                  value: userProfile.phone || 'Not set',
                },
                {
                  icon: MapPin,
                  color: BRAND.caution,
                  label: 'City / Region',
                  value: userProfile.city || 'Not set',
                },
              ].map((row) => (
                <View key={row.label} className="flex-row items-start gap-3">
                  <View
                    className="h-9 w-9 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${row.color}14` }}
                  >
                    <Icon icon={row.icon} color={row.color} size={16} />
                  </View>
                  <View className="min-w-0 flex-1">
                    <Text className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/40">
                      {row.label}
                    </Text>
                    <Text className="text-sm font-semibold text-ink">{row.value}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View className="mt-6 rounded-2xl bg-white border border-border p-4 shadow-xs">
              <View className="flex-row items-center gap-2 mb-3">
                <Icon icon={Languages} color={BRAND.primary} size={16} />
                <Text className="text-xs font-bold text-ink">Language / زبان</Text>
              </View>
              <View className="flex-row gap-2">
                <Pressable
                  onPress={() => handleSwitchLang('en')}
                  className={`flex-1 py-2 rounded-xl border items-center ${lang === 'en' ? 'bg-primary border-primary' : 'border-border bg-white'}`}
                >
                  <Text
                    className={`text-xs font-bold ${lang === 'en' ? 'text-white' : 'text-ink'}`}
                  >
                    English
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => handleSwitchLang('ur')}
                  className={`flex-1 py-2 rounded-xl border items-center ${lang === 'ur' ? 'bg-primary border-primary' : 'border-border bg-white'}`}
                >
                  <Text
                    className={`text-xs font-bold ${lang === 'ur' ? 'text-white' : 'text-ink'}`}
                  >
                    اردو
                  </Text>
                </Pressable>
              </View>
              {lang === 'ur' && (
                <Text className="text-[10px] text-muted mt-2">
                  Layout direction updates after restarting the app.
                </Text>
              )}
            </View>

            {/* Theme Changer */}
            <View className="mt-4 rounded-2xl bg-white border border-border p-4 shadow-xs">
              <View className="flex-row items-center gap-2 mb-3">
                <Icon icon={Sun} color={BRAND.primary} size={16} />
                <Text style={{ fontSize: scaled(12) }} className="font-bold text-ink">
                  Theme / Appearance
                </Text>
              </View>
              <View className="flex-row gap-2">
                {(['light', 'dark', 'system'] as const).map((mode) => (
                  <Pressable
                    key={mode}
                    testID={`theme-${mode}`}
                    onPress={() => setThemeMode(mode)}
                    className={`flex-1 py-2 rounded-xl border items-center ${
                      themeMode === mode
                        ? 'bg-primary border-primary'
                        : 'border-border bg-white'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold capitalize ${
                        themeMode === mode ? 'text-white' : 'text-ink'
                      }`}
                    >
                      {mode}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Font Size Control */}
            <View className="mt-4 rounded-2xl bg-white border border-border p-4 shadow-xs">
              <View className="flex-row items-center gap-2 mb-3">
                <Icon icon={Type} color={BRAND.primary} size={16} />
                <Text style={{ fontSize: scaled(12) }} className="font-bold text-ink">
                  Text Size
                </Text>
              </View>
              <View className="flex-row gap-2">
                {(
                  [
                    { id: 'small', label: 'A-' },
                    { id: 'normal', label: 'A' },
                    { id: 'large', label: 'A+' },
                  ] as const
                ).map((item) => (
                  <Pressable
                    key={item.id}
                    testID={`font-${item.id}`}
                    onPress={() => setFontPreset(item.id)}
                    className={`flex-1 py-2 rounded-xl border items-center ${
                      fontPreset === item.id
                        ? 'bg-primary border-primary'
                        : 'border-border bg-white'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        fontPreset === item.id ? 'text-white' : 'text-ink'
                      }`}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <Pressable
              onPress={handleLogout}
              className="mt-6 w-full flex-row items-center justify-center gap-2 rounded-xl border border-red-500/15 py-2.5"
            >
              <Icon icon={LogOut} color={BRAND.danger} size={14} />
              <Text className="text-xs font-bold text-red-500">Sign Out</Text>
            </Pressable>
          </View>

          {/* Legal & Support */}
          <View className="rounded-2xl border border-border bg-surface-raised p-5">
            <Text className="mb-1 flex-row items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink/40">
              <Icon icon={Shield} color={BRAND.muted} size={14} /> Legal &amp; Support
            </Text>
            <LinkRow icon={Shield} label={t('nav_safety')} onPress={() => router.push('/safety')} />
            <View className="h-px bg-border/60" />
            <LinkRow
              icon={FileText}
              label={t('nav_privacy')}
              onPress={() => router.push('/privacy')}
            />
            <View className="h-px bg-border/60" />
            <LinkRow icon={Scale} label={t('nav_terms')} onPress={() => router.push('/terms')} />
            {userProfile?.role === 'admin' && (
              <>
                <View className="h-px bg-border/60" />
                <LinkRow
                  icon={Lock}
                  label={t('nav_admin')}
                  onPress={() => router.push('/admin')}
                  accent={BRAND.caution}
                />
              </>
            )}
            <View className="h-px bg-border/60" />
            <LinkRow
              icon={Trash2}
              label={deletingAccount ? t('common_loading') : t('delete_account')}
              onPress={handleDeleteAccount}
              accent={BRAND.danger}
            />
          </View>

          {/* Saved addresses */}
          <View className="rounded-2xl border border-border bg-surface-raised p-5">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="flex-row items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink/40">
                <Icon icon={MapPin} color={BRAND.caution} size={14} /> Saved Addresses
              </Text>
              <Pressable
                onPress={openAddAddr}
                className="flex-row items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5"
              >
                <Icon icon={Plus} color="#fff" size={14} />
                <Text className="text-[11px] font-bold text-white">Add</Text>
              </Pressable>
            </View>

            {addresses.length === 0 ? (
              <Text className="py-2 text-center text-xs text-ink/50">
                No saved addresses yet. Add one to autofill while booking.
              </Text>
            ) : (
              <View className="gap-3">
                {addresses.map((a) => (
                  <View
                    key={a.id}
                    className="flex-row items-start gap-3 rounded-xl border border-border bg-surface p-3"
                  >
                    <View className="h-8 w-8 items-center justify-center rounded-lg bg-accent-terracotta/10">
                      <Icon icon={MapPin} color={BRAND.caution} size={15} />
                    </View>
                    <View className="min-w-0 flex-1">
                      <Text className="text-[10px] font-bold uppercase tracking-wider text-ink/40">
                        {a.label}
                      </Text>
                      <Text className="text-sm font-semibold text-ink">{a.line}</Text>
                    </View>
                    <Pressable onPress={() => openEditAddr(a)} className="p-1.5">
                      <Icon icon={Pencil} color={BRAND.primary} size={16} />
                    </Pressable>
                    <Pressable onPress={() => removeAddr(a.id)} className="p-1.5">
                      <Icon icon={Trash2} color={BRAND.danger} size={16} />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Provider stats */}
          {isProvider && (
            <View className="flex-row flex-wrap gap-3 rounded-2xl">
              <View className="min-w-[45%] flex-1 items-center justify-center rounded-2xl border border-border bg-surface-raised p-5">
                <View className="mb-2 h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <Icon icon={Briefcase} color={BRAND.primary} size={20} />
                </View>
                <Text className="font-mono text-[9px] font-bold uppercase tracking-wider text-ink/40">
                  Specialty
                </Text>
                <Text className="mt-1 text-center font-display text-base font-semibold text-ink">
                  {userProfile.category}
                </Text>
              </View>
              <View className="min-w-[45%] flex-1 items-center justify-center rounded-2xl border border-border bg-surface-raised p-5">
                <View className="mb-2 h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10">
                  <Icon icon={Star} color={BRAND.warning} size={20} />
                </View>
                <Text className="font-mono text-[9px] font-bold uppercase tracking-wider text-ink/40">
                  Rating
                </Text>
                <Text className="mt-1 font-display text-xl font-bold text-ink">
                  {userProfile.rating != null ? userProfile.rating.toFixed(1) : 'New'}
                </Text>
                <Text className="text-[9px] font-medium text-ink/30">out of 5.0</Text>
              </View>
              <View className="min-w-[45%] flex-1 items-center justify-center rounded-2xl border border-border bg-surface-raised p-5">
                <View className="mb-2 h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10">
                  <Icon icon={TrendingUp} color="#0EA5E9" size={20} />
                </View>
                <Text className="font-mono text-[9px] font-bold uppercase tracking-wider text-ink/40">
                  Jobs Done
                </Text>
                <Text className="mt-1 font-display text-xl font-bold text-ink">
                  {userProfile.totalJobs || 0}
                </Text>
                <Text className="text-[9px] font-medium text-ink/30">completed</Text>
              </View>
              <View className="min-w-[45%] flex-1 items-center justify-center rounded-2xl border border-border bg-surface-raised p-5">
                <View className="mb-2 h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                  <Icon icon={DollarSign} color={BRAND.success} size={20} />
                </View>
                <Text className="font-mono text-[9px] font-bold uppercase tracking-wider text-ink/40">
                  Base Rate
                </Text>
                <Text className="mt-1 font-display text-xl font-bold text-primary">
                  Rs. {userProfile.basePrice}
                </Text>
                <Text className="text-[9px] font-medium text-ink/30">per hour</Text>
              </View>
              <View className="min-w-[45%] flex-1 items-center justify-center rounded-2xl border border-border bg-surface-raised p-5">
                <View className="mb-2 h-10 w-10 items-center justify-center rounded-xl bg-accent-gold/10">
                  <Icon icon={Award} color={BRAND.gold} size={20} />
                </View>
                <Text className="font-mono text-[9px] font-bold uppercase tracking-wider text-ink/40">
                  Earned
                </Text>
                <Text className="mt-1 font-display text-xl font-bold text-ink">
                  Rs. {userProfile.totalEarnings || 0}
                </Text>
                <Text className="text-[9px] font-medium text-ink/30">total revenue</Text>
              </View>
              <View className="min-w-[45%] flex-1 items-center justify-center rounded-2xl border border-border bg-surface-raised p-5">
                <View className="mb-2 h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10">
                  <Icon icon={Shield} color="#8B5CF6" size={20} />
                </View>
                <Text className="font-mono text-[9px] font-bold uppercase tracking-wider text-ink/40">
                  Tier
                </Text>
                <View className="mt-1">
                  <TierBadge tier={userProfile.tier || 'Bronze'} />
                </View>
              </View>
            </View>
          )}

          {/* Client quick actions */}
          {!isProvider && (
            <View className="rounded-2xl border border-border bg-surface-raised p-5">
              <Text className="mb-4 flex-row items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink/40">
                <Icon icon={Sparkles} color={BRAND.muted} size={14} /> Quick Actions
              </Text>
              <View className="gap-3">
                <Pressable
                  onPress={() => router.push('/')}
                  className="flex-row items-center gap-3 rounded-xl border border-primary/10 bg-primary/5 p-3"
                >
                  <View className="h-9 w-9 items-center justify-center rounded-xl bg-primary/15">
                    <Icon icon={Briefcase} color={BRAND.primary} size={16} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-ink">Find a Service</Text>
                    <Text className="text-[10px] text-ink/50">Search and book providers</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => router.push('/bookings')}
                  className="flex-row items-center gap-3 rounded-xl border border-accent-gold/10 bg-accent-gold/5 p-3"
                >
                  <View className="h-9 w-9 items-center justify-center rounded-xl bg-accent-gold/15">
                    <Icon icon={Clock} color={BRAND.gold} size={16} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-ink">My Bookings</Text>
                    <Text className="text-[10px] text-ink/50">Track your service requests</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={handleModeSwitch}
                  className="flex-row items-center gap-3 rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-3"
                >
                  <View className="h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15">
                    <Icon icon={Sparkles} color={BRAND.success} size={16} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-ink">Become a Worker</Text>
                    <Text className="text-[10px] text-ink/50">Start earning on Khidmat</Text>
                  </View>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Worker registration modal */}
      <Modal
        transparent
        visible={showRegisterModal}
        animationType="fade"
        onRequestClose={() => setShowRegisterModal(false)}
      >
        <View className="flex-1 items-center justify-center bg-black/60 p-4">
          <View className="w-full max-w-md rounded-2xl border border-border bg-surface-raised p-6">
            <View className="mb-5 flex-row items-center justify-between border-b border-gray-100 pb-3">
              <Text className="flex-row items-center gap-2 font-display text-lg font-medium text-ink">
                <Icon icon={Sparkles} color={BRAND.gold} size={20} /> Become a Service Worker
              </Text>
              <Pressable
                onPress={() => setShowRegisterModal(false)}
                className="h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100"
              >
                <Icon icon={X} color="rgba(20,35,28,0.5)" size={16} />
              </Pressable>
            </View>

            {registerError && (
              <View className="mb-4 rounded-xl border border-red-200 bg-red-100 p-3">
                <Text className="text-xs font-semibold text-red-700">{registerError}</Text>
              </View>
            )}

            <Text className="mb-1.5 text-xs font-semibold text-ink/50">
              Select Specialty / Skill Category
            </Text>
            <Select options={SPECIALTIES} value={categoryInput} onChange={setCategoryInput} />

            <Text className="mb-1.5 mt-4 text-xs font-semibold text-ink/50">
              Worker Biography / Skills Summary
            </Text>
            <TextInput
              value={bioInput}
              onChangeText={setBioInput}
              placeholder="Briefly describe your years of experience, tooling certifications, or work style..."
              placeholderTextColor="rgba(20,35,28,0.3)"
              multiline
              style={{ minHeight: 96 }}
              className="w-full rounded-xl border border-border bg-slate-50 p-3 text-sm text-ink"
            />

            <Text className="mb-1.5 mt-4 text-xs font-semibold text-ink/50">
              Base Hourly Rate (PKR / hr)
            </Text>
            <TextInput
              value={basePriceInput}
              onChangeText={setBasePriceInput}
              placeholder="1500"
              placeholderTextColor="rgba(20,35,28,0.3)"
              keyboardType="numeric"
              className="w-full rounded-xl border border-border bg-slate-50 p-3 text-sm text-ink"
            />

            <Pressable
              onPress={handleRegisterWorker}
              className="mt-5 flex-row items-center justify-center gap-1.5 rounded-xl bg-primary py-3.5"
            >
              <Icon icon={Sparkles} color="#fff" size={20} />
              <Text className="text-sm font-bold text-white">
                Register &amp; Switch to Worker View
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Add / edit saved address modal */}
      <Modal
        visible={addrModal}
        transparent
        animationType="fade"
        onRequestClose={() => setAddrModal(false)}
      >
        <Pressable className="flex-1 bg-black/50" onPress={() => setAddrModal(false)}>
          <View className="flex-1 justify-end">
            <Pressable
              className="bg-surface-raised rounded-t-3xl p-6"
              onPress={(e) => e.stopPropagation()}
            >
              <Text className="text-lg font-bold text-ink">
                {addrEditingId ? 'Edit address' : 'Add saved address'}
              </Text>

              <Text className="mb-1.5 mt-4 text-xs font-semibold text-ink/50">Label</Text>
              <View className="flex-row gap-2">
                {['Home', 'Office', 'Other'].map((l) => (
                  <Pressable
                    key={l}
                    onPress={() => setAddrLabel(l)}
                    className={`flex-1 rounded-xl border py-2.5 items-center ${
                      addrLabel === l ? 'border-primary bg-primary/5' : 'border-gray-200'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${addrLabel === l ? 'text-primary' : 'text-ink/70'}`}
                    >
                      {l}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text className="mb-1.5 mt-4 text-xs font-semibold text-ink/50">Address</Text>
              <TextInput
                value={addrLine}
                onChangeText={setAddrLine}
                placeholder="House No, Street, Neighborhood, City..."
                placeholderTextColor="rgba(20,35,28,0.3)"
                multiline
                style={{ minHeight: 80 }}
                className="w-full rounded-xl border border-border bg-slate-50 p-3 text-sm text-ink"
              />

              <View className="flex-row gap-3 mt-6">
                <Pressable
                  onPress={() => setAddrModal(false)}
                  className="flex-1 rounded-xl border border-gray-300 py-3.5 items-center"
                >
                  <Text className="text-sm font-bold text-ink">Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={saveAddr}
                  disabled={!addrLine.trim() || addrSaving}
                  className="flex-1 rounded-xl bg-primary py-3.5 items-center"
                >
                  {addrSaving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text className="text-sm font-bold text-white">Save</Text>
                  )}
                </Pressable>
              </View>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}
