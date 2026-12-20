import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform } from 'react-native';

const HomeScreen = ({ route, navigation }) => {
  const user = route?.params?.user || null;
  const tokens = route?.params?.tokens || null;

  const handleLogout = () => {
    navigation.setParams({ user: null, tokens: null });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Navigation Top Bar */}
      <View style={styles.navbar}>
        <TouchableOpacity 
          style={styles.logoContainer}
          onPress={() => navigation.navigate('Home', { user, tokens })}
        >
          <Text style={styles.logoIcon}>💻</Text>
          <Text style={styles.navTitle}>Smart PC Advisor</Text>
        </TouchableOpacity>
        
        <View style={styles.navLinks}>
          <TouchableOpacity style={styles.activeNavLink}>
            <Text style={styles.activeNavLinkText}>Home</Text>
          </TouchableOpacity>

          {user ? (
            <>
              <TouchableOpacity 
                style={styles.navLink}
                onPress={() => navigation.navigate('Dashboard', { user, tokens })}
              >
                <Text style={styles.navLinkText}>Dashboard</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.logoutBtnText}>Logout</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity 
              style={styles.navLink}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.navLinkText}>Login</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Professional Hero Section */}
        <View style={styles.heroCard}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>
              {user ? `👋 Welcome back, ${user.name}` : '⚡ Diploma IT Project Solution'}
            </Text>
          </View>
          
          <Text style={styles.heroTitle}>Smart PC Build Advisor</Text>
          <Text style={styles.heroSubtitle}>
            Build smarter. Choose compatible PC components with confidence.
          </Text>

          <Text style={styles.heroDescription}>
            An intelligent assistant designed to help enthusiasts, students, and professionals configure high-performance custom PCs with zero compatibility issues.
          </Text>

          {/* Main Action Buttons */}
          <View style={styles.buttonRow}>
            {user ? (
              <TouchableOpacity 
                style={styles.primaryButton} 
                onPress={() => navigation.navigate('Dashboard', { user, tokens })}
                activeOpacity={0.8}
              >
                <Text style={styles.primaryButtonText}>Go to Dashboard →</Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity 
                  style={styles.primaryButton} 
                  onPress={() => navigation.navigate('Login')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.primaryButtonText}>Get Started →</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.secondaryButton} 
                  onPress={() => navigation.navigate('Login')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.secondaryButtonText}>Login</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Feature Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Key Features</Text>
          <Text style={styles.sectionSubtitle}>Everything you need to plan & build your dream rig</Text>
        </View>

        {/* 4 Feature Cards Grid */}
        <View style={styles.featuresGrid}>
          {/* Feature 1 */}
          <View style={styles.featureCard}>
            <View style={[styles.iconContainer, { backgroundColor: '#eff6ff' }]}>
              <Text style={styles.featureIcon}>🧠</Text>
            </View>
            <Text style={styles.featureTitle}>Smart PC Recommendations</Text>
            <Text style={styles.featureText}>
              Tailored component recommendations matched specifically to your budget, workload, and gaming demands.
            </Text>
          </View>

          {/* Feature 2 */}
          <View style={styles.featureCard}>
            <View style={[styles.iconContainer, { backgroundColor: '#f0fdf4' }]}>
              <Text style={styles.featureIcon}>⚡</Text>
            </View>
            <Text style={styles.featureTitle}>Compatibility Checker</Text>
            <Text style={styles.featureText}>
              Real-time socket, form factor, clearance, and RAM speed verification to eliminate setup errors.
            </Text>
          </View>

          {/* Feature 3 */}
          <View style={styles.featureCard}>
            <View style={[styles.iconContainer, { backgroundColor: '#fefce8' }]}>
              <Text style={styles.featureIcon}>🔋</Text>
            </View>
            <Text style={styles.featureTitle}>Power Calculator</Text>
            <Text style={styles.featureText}>
              Accurate total wattage consumption estimation and 80+ efficiency PSU rating suggestions.
            </Text>
          </View>

          {/* Feature 4 */}
          <View style={styles.featureCard}>
            <View style={[styles.iconContainer, { backgroundColor: '#faf5ff' }]}>
              <Text style={styles.featureIcon}>🖥️</Text>
            </View>
            <Text style={styles.featureTitle}>Virtual Assembly Guide</Text>
            <Text style={styles.featureText}>
              Interactive step-by-step visual assembly walkthrough for seamless step-by-step hardware assembly.
            </Text>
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
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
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
    marginRight: 8,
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
  logoutBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fef2f2',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#fca5a5',
  },
  logoutBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#dc2626',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
    maxWidth: 900,
    width: '100%',
    alignSelf: 'center',
  },
  heroCard: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 24,
    marginBottom: 28,
    elevation: 4,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 16,
  },
  heroBadgeText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 8,
    lineHeight: 34,
  },
  heroSubtitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#38bdf8',
    marginBottom: 12,
    lineHeight: 22,
  },
  heroDescription: {
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 20,
    marginBottom: 24,
  },
  buttonRow: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#0284c7',
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#475569',
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#cbd5e1',
    fontSize: 15,
    fontWeight: '700',
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  featuresGrid: {
    gap: 16,
  },
  featureCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  featureIcon: {
    fontSize: 22,
  },
  featureTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  featureText: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
});

export default HomeScreen;
