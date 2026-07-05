import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, KeyboardAvoidingView, Platform, Dimensions, ImageBackground } from 'react-native';
import auth from '@react-native-firebase/auth';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

type LoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;

interface Props {
  navigation: LoginScreenNavigationProp;
}

export default function LoginScreen({ navigation }: Props) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [verificationId, setVerificationId] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePhoneChange = (text: string) => {
    let cleaned = text.replace(/(?!^\+)[^\d]/g, '');
    if (cleaned.length > 0 && !cleaned.startsWith('+')) {
      if (cleaned.startsWith('91')) {
        cleaned = '+' + cleaned;
      } else {
        cleaned = '+91' + cleaned;
      }
    }
    let formatted = cleaned;
    if (cleaned.length > 3) {
      formatted = cleaned.slice(0, 3) + ' ' + cleaned.slice(3);
    }
    if (cleaned.length > 8) {
      formatted = formatted.slice(0, 9) + ' ' + cleaned.slice(8);
    }
    setPhoneNumber(formatted);
  };

  const sendVerification = async () => {
    const strippedNumber = phoneNumber.replace(/\s+/g, '');
    if (!strippedNumber || strippedNumber.length < 10) {
      Alert.alert('Invalid Number', 'Please enter a valid phone number');
      return;
    }
    try {
      setLoading(true);
      const confirmation = await auth().signInWithPhoneNumber(strippedNumber);
      setConfirmationResult(confirmation);
      setVerificationId('verification-in-progress'); 
    } catch (err: any) {
      Alert.alert('Error', err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const confirmCode = async () => {
    try {
      setLoading(true);
      await confirmationResult.confirm(verificationCode);
      navigation.replace('Home');
    } catch (err: any) {
      Alert.alert('Error', 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground 
      source={{ uri: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80' }} 
      style={styles.container}
    >
      {/* Dark Overlay for better readability */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(15, 15, 19, 0.75)' }]} />
      
      {/* Dynamic Background Gradient overlay */}
      <LinearGradient
        colors={['rgba(26, 16, 31, 0.6)', 'rgba(15, 15, 19, 0.9)', '#0f0f13']}
        style={{ position: 'absolute', top: 0, left: 0, bottom: 0, right: 0 }}
      />
      
      {/* Decorative Orbs */}
      <View style={styles.orbTop} />
      <View style={styles.orbBottom} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.inner}>
        
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoIcon}>👑</Text>
          </View>
          <Text style={styles.logo}>Rajat Kumar</Text>
          <Text style={styles.subtitle}>Welcome back!</Text>
        </View>

        <View style={styles.formContainer}>
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.01)']}
            style={styles.formGradient}
          >
            {!verificationId ? (
              <>
                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+91 12345 67890"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  autoFocus
                  autoComplete="tel"
                  keyboardType="number-pad"
                  textContentType="telephoneNumber"
                  onChangeText={handlePhoneChange}
                  value={phoneNumber}
                  maxLength={15}
                  selectionColor="#ff3b30"
                  textAlign="center"
                />
                <TouchableOpacity activeOpacity={0.8} onPress={sendVerification} disabled={loading}>
                  <LinearGradient
                    colors={['#ff4b4b', '#ff2b55']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.button}
                  >
                    <Text style={styles.buttonText}>{loading ? 'Sending...' : 'Continue'}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.label}>Enter Verification Code</Text>
                <Text style={styles.subLabel}>Sent to {phoneNumber}</Text>
                <TextInput
                  style={[styles.input, styles.otpInput]}
                  placeholder="123456"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  autoFocus
                  keyboardType="number-pad"
                  onChangeText={setVerificationCode}
                  value={verificationCode}
                  maxLength={6}
                  selectionColor="#ff3b30"
                  textAlign="center"
                />
                <TouchableOpacity activeOpacity={0.8} onPress={confirmCode} disabled={loading}>
                  <LinearGradient
                    colors={['#ff4b4b', '#ff2b55']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.button}
                  >
                    <Text style={styles.buttonText}>{loading ? 'Verifying...' : 'Login'}</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity style={styles.textButton} onPress={() => setVerificationId('')}>
                  <Text style={styles.textButtonText}>Change Phone Number</Text>
                </TouchableOpacity>
              </>
            )}
          </LinearGradient>
        </View>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f13',
  },
  orbTop: {
    position: 'absolute',
    top: -100,
    left: -50,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#ff3b30',
    opacity: 0.15,
    filter: 'blur(50px)',
  },
  orbBottom: {
    position: 'absolute',
    bottom: -100,
    right: -50,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#9a30ff',
    opacity: 0.1,
    filter: 'blur(40px)',
  },
  inner: {
    flex: 1,
    padding: 24,
    justifyContent: 'center', // Centers vertically
    zIndex: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40, // Reduced margin to center nicely
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.2)',
  },
  logoIcon: {
    fontSize: 40,
  },
  logo: {
    fontSize: 42,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 8,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  formContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  formGradient: {
    padding: 24,
  },
  label: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  subLabel: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    marginBottom: 16,
    marginTop: -8,
  },
  input: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    color: '#ffffff',
    fontSize: 18,
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  otpInput: {
    fontSize: 24,
    letterSpacing: 4,
    fontWeight: 'bold',
  },
  button: {
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#ff3b30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  textButton: {
    marginTop: 20,
    alignItems: 'center',
    padding: 10,
  },
  textButtonText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    fontWeight: '600',
  },
});
