import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform } from 'react-native';

const Captcha = ({ captchaText, onRefresh, loading }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>CAPTCHA Verification</Text>
      <View style={styles.captchaBoxContainer}>
        <View style={styles.captchaDisplayBox}>
          {/* Decorative background noise lines styling */}
          <View style={styles.decorLine1} />
          <View style={styles.decorLine2} />
          <Text style={styles.captchaText}>
            {captchaText ? captchaText : '7K9P2'}
          </Text>
        </View>
        
        <TouchableOpacity 
          style={styles.refreshButton} 
          onPress={onRefresh}
          disabled={loading}
          activeOpacity={0.7}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#0284c7" />
          ) : (
            <Text style={styles.refreshButtonText}>🔄 Refresh</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  captchaBoxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  captchaDisplayBox: {
    flex: 1,
    height: 48,
    backgroundColor: '#0f172a',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#38bdf8',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginRight: 10,
    overflow: 'hidden',
  },
  decorLine1: {
    position: 'absolute',
    width: '120%',
    height: 2,
    backgroundColor: 'rgba(56, 189, 248, 0.3)',
    transform: [{ rotate: '-12deg' }],
  },
  decorLine2: {
    position: 'absolute',
    width: '120%',
    height: 2,
    backgroundColor: 'rgba(244, 63, 94, 0.3)',
    transform: [{ rotate: '15deg' }],
  },
  captchaText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#38bdf8',
    letterSpacing: 8,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    textShadowColor: 'rgba(56, 189, 248, 0.6)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  refreshButton: {
    paddingHorizontal: 14,
    height: 48,
    backgroundColor: '#e0f2fe',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bae6fd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0284c7',
  },
});

export default Captcha;
