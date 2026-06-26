import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from './lib/supabase';

export default function Index() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const router = useRouter();

  async function handleSignIn() {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    
    if (error) {
      Alert.alert('Sign In Error', error.message);
      return;
    }
    router.replace('/dashboard'); 
  }

  async function handleSignUp() {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      Alert.alert('Sign Up Error', error.message);
    } else {
      Alert.alert('Success', 'Account created! Please check your email.');
    }
  }

  return (
    <View style={styles.backgroundContainer}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.container}
      >
        <View style={styles.centerContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Good day</Text>
            <Text style={styles.subtitle}>Sign in to access your dashboard</Text>
          </View>

          <View style={styles.form}>
            <TextInput 
              placeholder="Work Email" 
              placeholderTextColor="#9CA3AF"
              onChangeText={setEmail} 
              style={styles.input} 
              autoCapitalize="none"
              keyboardType="email-address"
            />
            
            {/* Password input container matched to match email input dimensions */}
            <View style={styles.passwordContainer}>
              <TextInput 
                placeholder="Password" 
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!passwordVisible} 
                onChangeText={setPassword} 
                style={styles.passwordInput} 
              />
              <TouchableOpacity 
                style={styles.eyeIcon} 
                onPress={() => setPasswordVisible(!passwordVisible)}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name={passwordVisible ? "eye-outline" : "eye-off-outline"} 
                  size={22} 
                  color="#9CA3AF" 
                />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              style={[styles.button, loading && { opacity: 0.7 }]} 
              onPress={handleSignIn}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign In</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={handleSignUp}>
              <Text style={styles.secondaryButtonText}>Create an Account</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.footerLink}>
            <Text style={styles.footerText}>Need help? Contact IT Support</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  backgroundContainer: { 
    flex: 1, 
    backgroundColor: '#F3F4F6', 
    justifyContent: 'center' 
  },
  container: { 
    flex: 1, 
    justifyContent: 'center',
    padding: 24 
  },
  centerContent: {
    width: '100%',
    maxWidth: 400, 
    alignSelf: 'center' 
  },
  header: { marginBottom: 40, alignItems: 'center' }, 
  title: { fontSize: 32, fontWeight: '800', color: '#111827', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#6B7280', textAlign: 'center' },
  form: { gap: 16 },
  input: { 
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB', 
    padding: 16, borderRadius: 12, fontSize: 16, elevation: 2 
  },
  // FIXED: Standardized height wrapper to match the basic TextInput configuration layout bounds
  passwordContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF', 
    borderWidth: 1, 
    borderColor: '#E5E7EB',
    borderRadius: 12, 
    elevation: 2,
    alignItems: 'center',
    height: 58
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16, 
    fontSize: 16,
    color: '#111827',
    height: '100%'
  },
  eyeIcon: {
    paddingHorizontal: 16,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: { backgroundColor: '#2563EB', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  secondaryButton: { padding: 18, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB' },
  secondaryButtonText: { color: '#374151', fontSize: 16, fontWeight: '600' },
  footerLink: { marginTop: 24, alignItems: 'center' },
  footerText: { color: '#6B7280', fontSize: 14 }
});