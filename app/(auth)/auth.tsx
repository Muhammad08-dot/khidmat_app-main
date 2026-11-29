import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Alert,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  Mail,
  Lock,
  User,
  Phone,
  Camera,
  Sparkles,
  ArrowLeft,
  Home,
  CheckCircle2,
} from 'lucide-react-native';
import { useAuth } from '@/src/context/AuthContext';
import { MapSelector } from '@/src/components/features/MapSelector';
import { Select } from '@/src/components/ui/Select';
import { PAKISTAN_CITIES, type LocationCoords } from '@/src/utils/location';
import { isDemoLoginEnabled } from '@/src/utils/demoAuth';
import { Avatar } from '@/src/components/ui/Avatar';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { GoogleButton } from '@/src/components/ui/GoogleButton';
import { StepIndicator } from '@/src/components/ui/StepIndicator';
import { Chip } from '@/src/components/ui/Chip';
import { isRTL } from '@/src/i18n';
import { PHONE_CONTAINER_STYLE, PHONE_TEXT_STYLE } from '@/src/i18n/direction';
import { BRAND } from '@/src/theme/colors';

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
];

export default function AuthScreen() {
  const router = useRouter();
  const {
    signIn,
    signUp,
    sendPasswordReset,
    sendPhoneOtp,
    verifyPhoneOtp,
    signInWithGoogle,
    signInWithFacebook,
  } = useAuth();

  const rtl = isRTL();
  const showDemoLogin = isDemoLoginEnabled();

  const [isLogin, setIsLogin] = useState(true);
  const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('email');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [signupStep, setSignupStep] = useState(0); // 0: Credentials, 1: Location/Trade, 2: Review
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Password visibility states
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [role, setRole] = useState<'customer' | 'provider'>('customer');
  const [coordinates, setCoordinates] = useState<LocationCoords>({
    lat: 31.5204,
    lng: 74.3587,
  });

  const [category, setCategory] = useState('Electrician');
  const [basePrice, setBasePrice] = useState('');
  const [bio, setBio] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const PakistaniCities = Object.keys(PAKISTAN_CITIES);

  useEffect(() => {
    const coords = PAKISTAN_CITIES[city];
    if (coords) setCoordinates(coords);
  }, [city]);

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission required', 'Allow photo library access to upload a profile photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      setError(null);
    }
  };

  const validateStep1 = () => {
    if (!name.trim()) {
      setError('Please enter your full name.');
      return false;
    }
    if (!phone.trim() || phone.length < 9) {
      setError('Please enter a valid Pakistani phone number (e.g. 3001234567).');
      return false;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return false;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return false;
    }
    setError(null);
    return true;
  };

  const validateStep2 = () => {
    if (role === 'provider') {
      if (!basePrice.trim() || isNaN(Number(basePrice)) || Number(basePrice) <= 0) {
        setError('Please enter a valid hourly rate in PKR.');
        return false;
      }
      if (!bio.trim() || bio.length < 10) {
        setError('Please enter a professional bio (minimum 10 characters).');
        return false;
      }
    }
    setError(null);
    return true;
  };

  const handleLoginSubmit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setLoading(true);
    try {
      await signIn(email, password);
      router.replace('/');
    } catch (err: any) {
      const m = err.message || '';
      let friendly = err.message || 'An error occurred during authentication.';
      if (m.includes('Invalid login credentials')) {
        friendly = 'Invalid email or password. Please try again.';
      }
      setError(friendly);
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      const cleanPhone = phone.startsWith('0') ? phone.slice(1) : phone;
      const formattedPhone = `+92${cleanPhone}`;

      let providerDetails = undefined;
      if (role === 'provider') {
        providerDetails = { category, bio, basePrice: Number(basePrice) };
      }

      const result = await signUp(
        email,
        password,
        name,
        formattedPhone,
        city,
        role,
        coordinates,
        providerDetails
      );

      if (!result?.session) {
        setNotice('Account created! Check your email to confirm your account, then log in.');
        setIsLogin(true);
        setLoading(false);
        return;
      }

      router.replace('/');
    } catch (err: any) {
      const m = err.message || '';
      let friendly = err.message || 'An error occurred during sign up.';
      if (m.includes('User already registered')) {
        friendly = 'This email address is already registered.';
      }
      setError(friendly);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthSignIn = async (provider: 'google' | 'facebook') => {
    const label = provider === 'google' ? 'Google' : 'Facebook';
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const res =
        provider === 'google' ? await signInWithGoogle() : await signInWithFacebook();
      if (!res) return;
      if (Platform.OS !== 'web') {
        router.replace('/');
      }
    } catch (err: any) {
      const msg =
        err.message ||
        `Could not sign in with ${label}. Ensure ${label} provider is configured in Supabase.`;
      setError(msg);
      Alert.alert(
        `${label} Sign-In`,
        `${label} login requires enabling the ${label} Provider with OAuth credentials in your Supabase dashboard.`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendPhoneOtp = async () => {
    setError(null);
    setNotice(null);
    const cleanPhone = phone.startsWith('0') ? phone.slice(1) : phone;
    if (cleanPhone.length < 10) {
      setError('Please enter a valid Pakistani phone number (e.g. 3001234567).');
      return;
    }
    setLoading(true);
    try {
      await sendPhoneOtp(`+92${cleanPhone}`);
      setOtpSent(true);
      setNotice(`OTP code sent to +92${cleanPhone}`);
    } catch (err: any) {
      setError(err.message || 'Could not send OTP. Ensure Phone SMS provider is enabled in Supabase.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPhoneOtp = async () => {
    setError(null);
    setNotice(null);
    const cleanPhone = phone.startsWith('0') ? phone.slice(1) : phone;
    if (!otpCode.trim() || otpCode.trim().length < 4) {
      setError('Please enter the 6-digit OTP code.');
      return;
    }
    setLoading(true);
    try {
      await verifyPhoneOtp(`+92${cleanPhone}`, otpCode.trim());
      router.replace('/');
    } catch (err: any) {
      setError(err.message || 'Invalid or expired OTP code.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setNotice(null);
    if (!email.trim()) {
      setError("Enter your email address above first, then tap 'Forgot password?'.");
      return;
    }
    setLoading(true);
    try {
      await sendPasswordReset(email);
      setNotice('Password reset link sent to your email.');
    } catch (err: any) {
      setError(err.message || 'Could not send reset link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const signupSteps = [
    { title: 'Account' },
    { title: 'Location' },
    { title: 'Review' },
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-background"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingVertical: 32,
          flexGrow: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: '100%', maxWidth: 420 }}>
          {/* Top Bar: Back Button + Emerald App Badge (Ref Images 1 & 2) */}
          <View className="mb-5">
            {!isLogin && (
              <Pressable
                onPress={() => {
                  if (signupStep > 0) setSignupStep(signupStep - 1);
                  else setIsLogin(true);
                  setError(null);
                }}
                className="mb-4 h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white shadow-xs"
              >
                <ArrowLeft size={18} color="#111827" />
              </Pressable>
            )}
            <View
              style={{ backgroundColor: '#0F766E' }}
              className="mb-4 h-14 w-14 items-center justify-center rounded-2xl shadow-sm"
            >
              <Home size={26} color="#FFFFFF" />
            </View>
            <Text
              className={`text-3xl font-bold tracking-tight text-gray-900 ${
                rtl ? 'text-right' : 'text-left'
              }`}
            >
              {isLogin ? 'Welcome back' : 'Create your account'}
            </Text>
            <Text
              className={`mt-1.5 text-sm leading-5 text-gray-500 ${
                rtl ? 'text-right' : 'text-left'
              }`}
            >
              {isLogin
                ? 'Sign in to manage bookings and request verified services.'
                : 'Start booking verified pros and managing jobs across Pakistan.'}
            </Text>
          </View>

          {/* Global Notifications */}
          {error ? (
            <View className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3">
              <Text className="text-xs font-semibold text-red-600">{error}</Text>
            </View>
          ) : null}

          {notice ? (
            <View className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
              <Text className="text-xs font-semibold text-emerald-700">{notice}</Text>
            </View>
          ) : null}

          {/* Main Elevated White Form Card */}
          <View className="w-full rounded-3xl bg-white border border-gray-100 p-5 shadow-sm">
            {isLogin ? (
              /* ==================== LOGIN SCREEN ==================== */
              <View>
                {/* Login Method Pills: Email | Phone */}
                <View className="mb-4 flex-row rounded-2xl bg-slate-100 p-1">
                  <Pressable
                    testID="auth-method-email"
                    onPress={() => {
                      setLoginMethod('email');
                      setError(null);
                      setNotice(null);
                    }}
                    className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-2 ${
                      loginMethod === 'email' ? 'bg-white shadow-xs' : ''
                    }`}
                  >
                    <Mail size={14} color={loginMethod === 'email' ? BRAND.primary : BRAND.muted} />
                    <Text
                      className={`text-xs font-semibold ${
                        loginMethod === 'email' ? 'text-primary' : 'text-gray-500'
                      }`}
                    >
                      Email
                    </Text>
                  </Pressable>
                  <Pressable
                    testID="auth-method-phone"
                    onPress={() => {
                      setLoginMethod('phone');
                      setError(null);
                      setNotice(null);
                    }}
                    className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-2 ${
                      loginMethod === 'phone' ? 'bg-white shadow-xs' : ''
                    }`}
                  >
                    <Phone size={14} color={loginMethod === 'phone' ? BRAND.primary : BRAND.muted} />
                    <Text
                      className={`text-xs font-semibold ${
                        loginMethod === 'phone' ? 'text-primary' : 'text-gray-500'
                      }`}
                    >
                      Phone OTP
                    </Text>
                  </Pressable>
                </View>

                {loginMethod === 'email' ? (
                  <>
                    <Input
                      testID="auth-email-input"
                      placeholder="Email address"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      textContentType="emailAddress"
                      containerClassName="mb-3"
                      leadingIcon={<Mail size={16} color={BRAND.muted} />}
                    />

                    <Input
                      testID="auth-password-input"
                      placeholder="Password"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showLoginPassword}
                      showPasswordToggle
                      isPasswordVisible={showLoginPassword}
                      onTogglePassword={() => setShowLoginPassword(!showLoginPassword)}
                      autoComplete="current-password"
                      textContentType="password"
                      containerClassName="mb-2"
                      leadingIcon={<Lock size={16} color={BRAND.muted} />}
                    />

                    <Pressable
                      testID="auth-forgot-password"
                      onPress={handleForgotPassword}
                      className="mb-4 self-end"
                    >
                      <Text className="text-xs font-semibold text-primary">
                        Forgot password?
                      </Text>
                    </Pressable>

                    <Button
                      testID="auth-login-button"
                      title="Sign in"
                      onPress={handleLoginSubmit}
                      loading={loading}
                      fullWidth
                    />
                  </>
                ) : (
                  <>
                    <View
                      style={PHONE_CONTAINER_STYLE}
                      className="mb-3 min-h-[52px] flex-row items-center rounded-xl bg-white px-3.5 border border-border"
                    >
                      <Phone size={16} color={BRAND.muted} />
                      <Text
                        style={PHONE_TEXT_STYLE}
                        className="ml-2.5 mr-2 border-r border-gray-200 pr-2 text-xs font-bold text-gray-700"
                      >
                        +92
                      </Text>
                      <TextInput
                        testID="auth-phone-input"
                        placeholder="3001234567"
                        placeholderTextColor="#9CA3AF"
                        value={phone}
                        onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
                        keyboardType="phone-pad"
                        maxLength={10}
                        autoComplete="tel"
                        textContentType="telephoneNumber"
                        underlineColorAndroid="transparent"
                        style={PHONE_TEXT_STYLE}
                        className="flex-1 py-3 text-sm text-gray-900 border-0"
                      />
                    </View>

                    {otpSent && (
                      <Input
                        testID="auth-otp-input"
                        placeholder="Enter 6-digit OTP code"
                        value={otpCode}
                        onChangeText={(t) => setOtpCode(t.replace(/\D/g, ''))}
                        keyboardType="number-pad"
                        maxLength={6}
                        containerClassName="mb-3"
                        leadingIcon={<Lock size={16} color={BRAND.muted} />}
                      />
                    )}

                    <Button
                      testID="auth-phone-submit-button"
                      title={otpSent ? 'Verify & Sign in' : 'Send OTP Code'}
                      onPress={otpSent ? handleVerifyPhoneOtp : handleSendPhoneOtp}
                      loading={loading}
                      fullWidth
                    />

                    {otpSent && (
                      <Pressable
                        onPress={() => {
                          setOtpSent(false);
                          setOtpCode('');
                        }}
                        className="mt-3 self-center"
                      >
                        <Text className="text-xs font-semibold text-primary">
                          Change phone number
                        </Text>
                      </Pressable>
                    )}
                  </>
                )}
              </View>
            ) : (
              /* ==================== MULTI-STEP SIGNUP SCREEN ==================== */
              <View>
                <View className="mb-3 flex-row items-center gap-2">
                  <CheckCircle2 size={15} color="#0F766E" />
                  <Text className="flex-1 text-[11px] text-gray-500">
                    By continuing you agree to Khidmat Terms and Privacy Policy.
                  </Text>
                </View>

                <StepIndicator
                  steps={signupSteps}
                  currentStep={signupStep}
                className="mb-5"
              />

              {/* STEP 0: Account Type & Credentials */}
              {signupStep === 0 && (
                <View>
                  <Text className="text-xs font-semibold text-gray-700 mb-1.5">
                    Account Type
                  </Text>
                  <SegmentedControl
                    options={[
                      {
                        value: 'customer',
                        label: 'I need a service',
                        sublabel: 'Client Account',
                      },
                      {
                        value: 'provider',
                        label: 'I offer services',
                        sublabel: 'Verified Partner',
                      },
                    ]}
                    value={role}
                    onChange={(r) => setRole(r as 'customer' | 'provider')}
                    className="mb-4"
                  />

                  <Input
                    testID="signup-name-input"
                    label="Full Name"
                    placeholder="e.g. Muhammad Bilal"
                    value={name}
                    onChangeText={setName}
                    autoComplete="name"
                    textContentType="name"
                    containerClassName="mb-3"
                    leadingIcon={<User size={16} color={BRAND.muted} />}
                  />

                  <View className="mb-3">
                    <Text className="mb-1.5 text-xs font-medium text-gray-700">
                      Phone Number
                    </Text>
                    <View
                      style={PHONE_CONTAINER_STYLE}
                      className="min-h-[52px] flex-row items-center rounded-xl bg-white px-3.5 border border-border"
                    >
                      <Phone size={16} color={BRAND.muted} />
                      <Text
                        style={PHONE_TEXT_STYLE}
                        className="ml-2.5 mr-2 border-r border-gray-200 pr-2 text-xs font-bold text-gray-700"
                      >
                        +92
                      </Text>
                      <TextInput
                        testID="signup-phone-input"
                        placeholder="3001234567"
                        placeholderTextColor="#9CA3AF"
                        value={phone}
                        onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
                        keyboardType="phone-pad"
                        maxLength={10}
                        autoComplete="tel"
                        textContentType="telephoneNumber"
                        underlineColorAndroid="transparent"
                        style={PHONE_TEXT_STYLE}
                        className="flex-1 py-3 text-sm text-gray-900 border-0"
                      />
                    </View>
                  </View>

                  <Input
                    testID="signup-email-input"
                    label="Email Address"
                    placeholder="name@example.com"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    textContentType="emailAddress"
                    containerClassName="mb-3"
                    leadingIcon={<Mail size={16} color={BRAND.muted} />}
                  />

                  <Input
                    testID="signup-password-input"
                    label="Password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showSignupPassword}
                    showPasswordToggle
                    isPasswordVisible={showSignupPassword}
                    onTogglePassword={() => setShowSignupPassword(!showSignupPassword)}
                    autoComplete="new-password"
                    textContentType="newPassword"
                    containerClassName="mb-5"
                    leadingIcon={<Lock size={16} color={BRAND.muted} />}
                  />

                  <Button
                    testID="signup-next-button"
                    title="Continue to Location"
                    onPress={() => {
                      if (validateStep1()) setSignupStep(1);
                    }}
                    fullWidth
                  />
                </View>
              )}

              {/* STEP 1: Location & Service Details */}
              {signupStep === 1 && (
                <View>
                  <Text className="text-xs font-semibold text-gray-700 mb-1.5">
                    City of Operation
                  </Text>
                  <View className="mb-4">
                    <Select options={PakistaniCities} value={city} onChange={setCity} />
                  </View>

                  {role === 'provider' ? (
                    <View className="mb-4">
                      <Text className="text-xs font-semibold text-gray-700 mb-2">
                        Select Your Trade Specialty
                      </Text>
                      <View className="flex-row flex-wrap gap-2 mb-4">
                        {SPECIALTIES.slice(0, 8).map((spec) => (
                          <Chip
                            key={spec}
                            label={spec}
                            selected={category === spec}
                            onPress={() => setCategory(spec)}
                          />
                        ))}
                      </View>

                      <Input
                        label="Hourly Base Rate (PKR)"
                        placeholder="e.g. 800"
                        value={basePrice}
                        onChangeText={setBasePrice}
                        keyboardType="numeric"
                        containerClassName="mb-3"
                        leadingIcon={<Text className="text-xs font-bold text-gray-500">Rs.</Text>}
                      />

                      <Input
                        label="Professional Bio"
                        placeholder="Highlight your trade experience and skills..."
                        value={bio}
                        onChangeText={setBio}
                        multiline
                        numberOfLines={3}
                        containerClassName="mb-3"
                      />
                    </View>
                  ) : null}

                  <Text className="text-xs font-semibold text-gray-700 mb-1.5">
                    Pin Location on Map
                  </Text>
                  <MapSelector
                    value={coordinates}
                    onChange={setCoordinates}
                    city={city}
                    className="mb-5"
                  />

                  <View className="flex-row gap-3">
                    <Button
                      testID="signup-back-button"
                      title="Back"
                      variant="secondary"
                      onPress={() => setSignupStep(0)}
                      className="flex-1"
                    />
                    <Button
                      testID="signup-next-button"
                      title="Next: Review"
                      onPress={() => {
                        if (validateStep2()) setSignupStep(2);
                      }}
                      className="flex-1"
                    />
                  </View>
                </View>
              )}

              {/* STEP 2: Profile Photo & Final Review */}
              {signupStep === 2 && (
                <View>
                  <View className="items-center mb-5">
                    <Pressable onPress={pickPhoto} className="relative">
                      {photoUri ? (
                        <Avatar
                          src={photoUri}
                          name={name || 'U'}
                          className="h-24 w-24 rounded-full border-2 border-primary"
                        />
                      ) : (
                        <View className="h-24 w-24 rounded-full items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50">
                          <Camera size={28} color={BRAND.muted} />
                        </View>
                      )}
                      <View className="absolute bottom-0 right-0 p-1.5 rounded-full bg-primary border-2 border-white">
                        <Sparkles size={12} color="#FFFFFF" />
                      </View>
                    </Pressable>
                    <Pressable onPress={pickPhoto} className="mt-2">
                      <Text className="text-xs font-semibold text-primary">
                        {photoUri ? 'Change Photo' : 'Add Profile Photo (Optional)'}
                      </Text>
                    </Pressable>
                  </View>

                  <View className="bg-gray-50 rounded-xl p-4 border border-gray-200 mb-5">
                    <Text className="text-xs font-bold text-gray-800 mb-2">
                      Account Summary
                    </Text>
                    <View className="gap-1.5">
                      <View className="flex-row justify-between">
                        <Text className="text-xs text-gray-500">Account Type:</Text>
                        <Text className="text-xs font-semibold text-gray-900 capitalize">
                          {role === 'customer' ? 'Client' : 'Service Provider'}
                        </Text>
                      </View>
                      <View className="flex-row justify-between">
                        <Text className="text-xs text-gray-500">Name:</Text>
                        <Text className="text-xs font-semibold text-gray-900">{name}</Text>
                      </View>
                      <View className="flex-row justify-between">
                        <Text className="text-xs text-gray-500">City:</Text>
                        <Text className="text-xs font-semibold text-gray-900">{city}</Text>
                      </View>
                      {role === 'provider' ? (
                        <>
                          <View className="flex-row justify-between">
                            <Text className="text-xs text-gray-500">Specialty:</Text>
                            <Text className="text-xs font-semibold text-primary">{category}</Text>
                          </View>
                          <View className="flex-row justify-between">
                            <Text className="text-xs text-gray-500">Rate:</Text>
                            <Text className="text-xs font-semibold text-gray-900">PKR {basePrice}/hr</Text>
                          </View>
                        </>
                      ) : null}
                    </View>
                  </View>

                  <View className="flex-row gap-3">
                    <Button
                      title="Back"
                      variant="secondary"
                      onPress={() => setSignupStep(1)}
                      className="flex-1"
                    />
                    <Button
                      testID="signup-submit-button"
                      title="Complete Signup"
                      onPress={handleSignupSubmit}
                      loading={loading}
                      className="flex-1"
                    />
                  </View>
                </View>
              )}
            </View>
          )}

          </View>

          {isLogin && (
            <View className="mt-5">
              <View className="mb-4 flex-row items-center">
                <View className="h-px flex-1 bg-gray-200" />
                <Text className="mx-3 text-xs font-medium text-gray-400">or continue with</Text>
                <View className="h-px flex-1 bg-gray-200" />
              </View>

              <View className="flex-row gap-3">
                <View className="flex-1">
                  <GoogleButton
                    testID="auth-google-button"
                    onPress={() => handleOAuthSignIn('google')}
                    label="Google"
                    loading={loading}
                  />
                </View>
                <View className="flex-1">
                  <Pressable
                    testID="auth-facebook-button"
                    onPress={() => handleOAuthSignIn('facebook')}
                    disabled={loading}
                    accessibilityRole="button"
                    accessibilityLabel="Facebook"
                    className={`min-h-[50px] w-full flex-row items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-3 shadow-xs ${
                      loading ? 'opacity-50' : 'active:opacity-80'
                    }`}
                  >
                    <View className="h-5 w-5 items-center justify-center rounded-full bg-[#1877F2]">
                      <Text className="text-xs font-extrabold text-white">f</Text>
                    </View>
                    <Text className="text-sm font-semibold text-gray-800">Facebook</Text>
                  </Pressable>
                </View>
              </View>

              {showDemoLogin && (
                <View className="mt-3">
                  <Button
                    testID="auth-demo-button"
                    title="Quick Demo"
                    variant="outline"
                    onPress={async () => {
                        setError(null);
                        setLoading(true);
                        try {
                          try {
                            await signIn('testuser@khidmat.app', 'Test123456!');
                          } catch {
                            await signUp(
                              'testuser@khidmat.app',
                              'Test123456!',
                              'Test User',
                              '+923001234567',
                              'Lahore',
                              'customer',
                              { lat: 31.5204, lng: 74.3587 }
                            );
                          }
                          router.replace('/');
                        } catch (e: any) {
                          setError(e.message || 'Could not log in with test account.');
                        } finally {
                          setLoading(false);
                        }
                      }}
                      fullWidth
                    />
                  </View>
                )}
            </View>
          )}

          {/* Switch Login / Signup Footer */}
          <Pressable
            testID="auth-switch-button"
            onPress={() => {
              setIsLogin(!isLogin);
              setError(null);
              setSignupStep(0);
            }}
            className="mt-5 items-center py-2"
          >
            <Text className="text-xs font-medium text-gray-500">
              {isLogin ? 'New to Khidmat? ' : 'Already registered? '}
              <Text className="font-bold text-primary">
                {isLogin ? 'Create account' : 'Sign in'}
              </Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
