import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView, 
  ActivityIndicator, 
  Alert,
  Platform 
} from 'react-native';
import Captcha from '../components/Captcha';
import { fetchCaptcha, loginUser, registerUser } from '../services/api';
import { validateLoginForm } from '../utils/validation';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('user@example.com');
  const [password, setPassword] = useState('user_password');
  const [captchaInput, setCaptchaInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // CAPTCHA State
  const [captchaData, setCaptchaData] = useState({ captcha_key: '', captcha_text: '' });
  const [captchaLoading, setCaptchaLoading] = useState(false);
  
  // Login State & Error Messages
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Mode toggle (Login vs Register)
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [regName, setRegName] = useState('');

  useEffect(() => {
    loadCaptcha();
  }, []);

  const loadCaptcha = async () => {
    setCaptchaLoading(true);
    setErrorMessage('');
    const data = await fetchCaptcha();
    setCaptchaData(data);
    setCaptchaLoading(false);
  };

  const handleLogin = async () => {
    setErrorMessage('');
    setSuccessMessage('');

    // 1. Client side validation
    const validation = validateLoginForm({ email, password, captcha: captchaInput });
    if (!validation.isValid) {
      setErrorMessage(validation.message);
      return;
    }

    setLoading(true);

    // 2. Call Django REST API
    const result = await loginUser({
      email: email.trim(),
      password: password,
      captcha: captchaInput.trim(),
      captcha_key: captchaData.captcha_key,
    });

    setLoading(false);

    if (result.success) {
      setSuccessMessage('Login Successful! Redirecting to Home...');
      setTimeout(() => {
        navigation.navigate('Home', {
          user: result.data.user,
          tokens: { access: result.data.access, refresh: result.data.refresh },
        });
      }, 500);
    } else {
      setErrorMessage(result.error);
      // Automatically refresh CAPTCHA on error
      loadCaptcha();
    }
  };

  const handleRegister = async () => {
    setErrorMessage('');
    setSuccessMessage('');

    if (!email || !password || !regName) {
      setErrorMessage('Please enter all required fields');
      return;
    }

    setLoading(true);
    const result = await registerUser({
      email: email.trim(),
      name: regName.trim(),
      password: password,
    });
    setLoading(false);

    if (result.success) {
      setSuccessMessage('Registration successful! Redirecting to Home...');
      setTimeout(() => {
        navigation.navigate('Home', {
          user: result.data.user,
          tokens: { access: result.data.access, refresh: result.data.refresh },
        });
      }, 500);
    } else {
      setErrorMessage(result.error);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert('Forgot Password', 'Instructions to reset your password have been sent to your email address.');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Navigation Top Bar */}
      <View style={styles.navbar}>
        <TouchableOpacity 
          style={styles.logoContainer}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.logoIcon}>💻</Text>
          <Text style={styles.navTitle}>Smart PC Advisor</Text>
        </TouchableOpacity>
        <View style={styles.navLinks}>
          <TouchableOpacity 
            style={styles.navLink}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.navLinkText}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.activeNavLink}>
            <Text style={styles.activeNavLinkText}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {isRegisterMode ? 'Create Account' : 'Welcome Back'}
          </Text>
          <Text style={styles.cardSubtitle}>
            {isRegisterMode 
              ? 'Join Smart PC Build Advisor to start customizing your rig' 
              : 'Sign in to access your saved builds and virtual assembly guide'}
          </Text>

          {/* Dynamic Error Banner */}
          {errorMessage ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorBoxText}>⚠️ {errorMessage}</Text>
            </View>
          ) : null}

          {/* Dynamic Success Banner */}
          {successMessage ? (
            <View style={styles.successBox}>
              <Text style={styles.successBoxText}>✅ {successMessage}</Text>
            </View>
          ) : null}

          {/* Full Name field for registration */}
          {isRegisterMode && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                style={styles.textInput}
                placeholder="John Doe"
                placeholderTextColor="#94a3b8"
                value={regName}
                onChangeText={setRegName}
                autoCapitalize="words"
              />
            </View>
          )}

          {/* Email Input Field */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address</Text>
            <TextInput
              style={styles.textInput}
              placeholder="user@example.com"
              placeholderTextColor="#94a3b8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Password Input Field with Show/Hide Toggle */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.passwordWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter password"
                placeholderTextColor="#94a3b8"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity 
                style={styles.eyeButton} 
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
              >
                <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* CAPTCHA Widget (only for Login mode) */}
          {!isRegisterMode && (
            <>
              <Captcha 
                captchaText={captchaData.captcha_text} 
                onRefresh={loadCaptcha} 
                loading={captchaLoading} 
              />

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Enter CAPTCHA Code</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter code shown above (e.g. 7K9P2)"
                  placeholderTextColor="#94a3b8"
                  value={captchaInput}
                  onChangeText={setCaptchaInput}
                  autoCapitalize="characters"
                  autoCorrect={false}
                />
              </View>
            </>
          )}

          {/* Action Button */}
          <TouchableOpacity 
            style={styles.submitButton} 
            onPress={isRegisterMode ? handleRegister : handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.submitButtonText}>
                {isRegisterMode ? 'Register Account' : 'Sign In'}
              </Text>
            )}
          </TouchableOpacity>

          {/* Footer Action Links */}
          <View style={styles.footerLinksContainer}>
            {!isRegisterMode && (
              <TouchableOpacity onPress={handleForgotPassword} style={styles.footerLink}>
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity 
              onPress={() => {
                setIsRegisterMode(!isRegisterMode);
                setErrorMessage('');
                setSuccessMessage('');
              }} 
              style={styles.footerLink}
            >
              <Text style={styles.toggleModeText}>
                {isRegisterMode 
                  ? 'Already have an account? Login' 
                  : "Don't have an account? Register"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    minHeight: Platform.OS === 'web' ? '100vh' : undefined,
  },
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoIcon: {
    fontSize: 22,
    marginRight: 8,
  },
  navTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  navLinks: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeNavLink: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#e0f2fe',
    borderRadius: 6,
  },
  activeNavLinkText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0284c7',
  },
  navLink: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  navLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 20,
    lineHeight: 20,
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorBoxText: {
    color: '#dc2626',
    fontSize: 14,
    fontWeight: '600',
  },
  successBox: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#86efac',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  successBoxText: {
    color: '#16a34a',
    fontSize: 14,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  textInput: {
    height: 48,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#0f172a',
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 14,
  },
  passwordInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: '#0f172a',
  },
  eyeButton: {
    padding: 6,
  },
  eyeIcon: {
    fontSize: 18,
  },
  submitButton: {
    backgroundColor: '#0284c7',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    elevation: 2,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  footerLinksContainer: {
    marginTop: 20,
    alignItems: 'center',
    gap: 12,
  },
  footerLink: {
    paddingVertical: 4,
  },
  forgotPasswordText: {
    color: '#0284c7',
    fontSize: 14,
    fontWeight: '600',
  },
  toggleModeText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;
