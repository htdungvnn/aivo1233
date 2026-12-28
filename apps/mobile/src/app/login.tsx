import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AivoColors } from '@/constants/aivo-theme';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function GoogleIcon() {
  return (
    <View style={styles.iconWrap}>
      <Text style={styles.googleG}>G</Text>
    </View>
  );
}

function FacebookIcon() {
  return (
    <View style={[styles.iconWrap, styles.facebookIcon]}>
      <Text style={styles.facebookF}>f</Text>
    </View>
  );
}

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const handleSendOtp = () => {
    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Please enter a valid email address.');
      setFeedback(null);
      return;
    }

    setError(null);
    setSending(true);
    // No auth endpoint yet — preserve the approved Stitch confirmation behavior.
    setTimeout(() => {
      setSending(false);
      setFeedback(`Verification code sent to ${trimmed}`);
    }, 600);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          bounces={false}>
          <View style={styles.content}>
            {/* Brand header */}
            <View style={styles.brand}>
              <View style={styles.logoBox}>
                <View style={styles.logoMark}>
                  <View style={styles.logoOuter} />
                  <View style={styles.logoInner} />
                </View>
              </View>
              <Text style={styles.title}>Welcome to AIVO</Text>
              <Text style={styles.subtitle}>
                Personalized fitness, nutrition, and AI wellness.
              </Text>
            </View>

            {/* Social sign-in */}
            <View style={styles.social}>
              <Pressable
                style={({ pressed }) => [styles.socialButton, pressed && styles.pressed]}
                onPress={() => setError('Google sign-in is not configured yet.')}
                accessibilityRole="button">
                <GoogleIcon />
                <Text style={styles.socialLabel}>Continue with Google</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.socialButton, pressed && styles.pressed]}
                onPress={() => setError('Facebook sign-in is not configured yet.')}
                accessibilityRole="button">
                <FacebookIcon />
                <Text style={styles.socialLabel}>Continue with Facebook</Text>
              </Pressable>
            </View>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Email OTP form */}
            <View style={styles.form}>
              <Text style={styles.label}>Email address</Text>
              <TextInput
                style={[styles.input, error && styles.inputError]}
                placeholder="name@example.com"
                placeholderTextColor={AivoColors.outline}
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  if (error) setError(null);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                accessibilityLabel="Email address"
                returnKeyType="send"
                onSubmitEditing={handleSendOtp}
              />
              {error && <Text style={styles.errorText}>{error}</Text>}

              <Pressable
                style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
                onPress={handleSendOtp}
                disabled={sending}
                accessibilityRole="button">
                <Text style={styles.primaryButtonLabel}>
                  {sending ? 'Sending...' : 'Send OTP'}
                </Text>
              </Pressable>

              {feedback && <Text style={styles.feedback}>{feedback}</Text>}
            </View>
          </View>

          {/* Legal note */}
          <Text style={styles.legal}>
            By continuing, you agree to our{' '}
            <Text style={styles.legalLink}>Terms</Text> &amp;{' '}
            <Text style={styles.legalLink}>Privacy Policy</Text>.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: {
    flex: 1,
    backgroundColor: AivoColors.surface,
  },
  container: {
    flexGrow: 1,
    maxWidth: 448,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 32,
    justifyContent: 'space-between',
  },
  content: {
    width: '100%',
  },
  brand: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: AivoColors.surfaceVariant,
    backgroundColor: AivoColors.surfaceLowest,
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMark: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoOuter: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftWidth: 22,
    borderRightWidth: 22,
    borderBottomWidth: 44,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: AivoColors.primaryContainer,
  },
  logoInner: {
    position: 'absolute',
    bottom: 1,
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderBottomWidth: 24,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: AivoColors.surfaceLowest,
  },
  title: {
    fontFamily: 'Manrope',
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.42,
    fontWeight: '700',
    color: AivoColors.onSurface,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: AivoColors.onSurfaceVariant,
    maxWidth: 320,
    textAlign: 'center',
  },
  social: {
    gap: 12,
  },
  socialButton: {
    height: 56,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: AivoColors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: AivoColors.surfaceVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleG: {
    fontSize: 19,
    fontWeight: '700',
    color: '#4285F4',
  },
  facebookIcon: {
    backgroundColor: '#1877F2',
    borderRadius: 10,
    width: 20,
    height: 20,
  },
  facebookF: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 18,
  },
  socialLabel: {
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.28,
    fontWeight: '600',
    color: AivoColors.onSurface,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 28,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: AivoColors.surfaceVariant,
  },
  dividerText: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    fontWeight: '600',
    color: AivoColors.outline,
    paddingHorizontal: 16,
  },
  form: {
    gap: 16,
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.28,
    fontWeight: '600',
    color: AivoColors.onSurface,
    marginBottom: 8,
  },
  input: {
    height: 56,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: AivoColors.surfaceLowest,
    borderWidth: 1,
    borderColor: AivoColors.surfaceVariant,
    color: AivoColors.onSurface,
    fontSize: 16,
    lineHeight: 24,
  },
  inputError: {
    borderColor: AivoColors.error,
  },
  errorText: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: AivoColors.error,
  },
  primaryButton: {
    height: 56,
    marginTop: 4,
    borderRadius: 8,
    backgroundColor: AivoColors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonLabel: {
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.28,
    fontWeight: '600',
    color: AivoColors.onSurface,
  },
  feedback: {
    fontSize: 14,
    lineHeight: 20,
    color: AivoColors.primary,
    textAlign: 'center',
    marginTop: 4,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  legal: {
    fontSize: 14,
    lineHeight: 20,
    color: AivoColors.outline,
    textAlign: 'center',
    paddingTop: 32,
    paddingBottom: 8,
  },
  legalLink: {
    color: AivoColors.onSurfaceVariant,
    textDecorationLine: 'underline',
    textDecorationColor: AivoColors.onSurfaceVariant,
  },
});
