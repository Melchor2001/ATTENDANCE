import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { supabase } from './lib/supabase';

export default function Settings() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    async function getUserDetails() {
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        setUserEmail(data.user.email ?? 'No Email Found');
      }
    }
    getUserDetails();
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      router.replace('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Background Decorative Tech Shapes */}
      <View style={styles.circleDecoration1} />
      <View style={styles.circleDecoration2} />

      {/* Styled Modern Header Bar */}
     

      <View style={styles.container}>
        
        {/* SECTION 1: User Profile Details Card */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Account Profiles</Text>
          <Ionicons name="person-outline" size={16} color="#7f8c8d" />
        </View>

        <View style={styles.detailCard}>
          <View style={[styles.iconBox, { backgroundColor: '#e8f0fe' }]}>
            <Ionicons name="shield-checkmark" size={24} color="#2563EB" />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.detailCardTitle}>Authorized Identity</Text>
            <Text style={styles.detailCardValue} numberOfLines={1}>{userEmail || 'Fetching user identity...'}</Text>
          </View>
        </View>

        {/* SECTION 2: System Metadata Details Card */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Application Metrics</Text>
          <Ionicons name="hardware-chip-outline" size={16} color="#7f8c8d" />
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>System Module</Text>
            <Text style={styles.infoValue}>Core Ledger V1.0.4</Text>
          </View>
          <View style={styles.infoLineSeparator} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Biometric Engine</Text>
            <Text style={styles.infoValue}>Expo-Camera Native</Text>
          </View>
          <View style={styles.infoLineSeparator} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Cloud Storage</Text>
            <Text style={styles.infoValue}>Supabase Infrastructure</Text>
          </View>
        </View>

        {/* SECTION 3: Account Actions Layout */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Session Actions</Text>
          <Ionicons name="power-outline" size={16} color="#7f8c8d" />
        </View>
        
        {/* Modern Glassmorphism Logout Card */}
        <TouchableOpacity style={styles.logoutCard} onPress={handleLogout} activeOpacity={0.8}>
          <View style={[styles.iconBox, { backgroundColor: '#fdeded' }]}>
            <Ionicons name="log-out-outline" size={24} color="#e74c3c" />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.logoutText}>Log Out Account</Text>
            <Text style={styles.cardDescription}>Securely end your active session and return to login</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#b2bec3" />
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f7f6' },
  
  // Background Graphic Effects
  circleDecoration1: {
    position: 'absolute', top: -50, right: -50, width: 250, height: 250,
    borderRadius: 125, backgroundColor: '#eef2f7', opacity: 0.7, zIndex: -1
  },
  circleDecoration2: {
    position: 'absolute', bottom: -50, left: -80, width: 200, height: 200,
    borderRadius: 100, backgroundColor: '#edf2fa', opacity: 0.5, zIndex: -1
  },

  // Header Bar Visuals
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 24, 
    paddingVertical: 20, 
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderBottomWidth: 1, 
    borderColor: 'rgba(0, 0, 0, 0.05)',
  },
  backBtn: { marginRight: 15, padding: 4 },
  headerTitle: { fontSize: 20, fontFamily: 'serif', fontWeight: 'bold', color: '#1a252f', letterSpacing: 0.5 },
  
  // Body Layout Container
  container: { padding: 24, gap: 4 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#2c3e50', letterSpacing: 0.5, textTransform: 'uppercase' },
  
  // Profile Detail Card Structure
  detailCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)', 
    padding: 16, 
    borderRadius: 20, 
    flexDirection: 'row', 
    alignItems: 'center',
    shadowColor: '#1e3c72', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.04, 
    shadowRadius: 12, 
    elevation: 3,
    borderWidth: 1, 
    borderColor: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4
  },
  detailCardTitle: { fontSize: 14, fontWeight: '700', color: '#2c3e50' },
  detailCardValue: { fontSize: 13, color: '#7f8c8d', marginTop: 2, fontWeight: '500' },

  // System Metadata Info Block Card
  infoCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)', 
    padding: 20, 
    borderRadius: 20, 
    shadowColor: '#1e3c72', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.04, 
    shadowRadius: 12, 
    elevation: 3,
    borderWidth: 1, 
    borderColor: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
    gap: 12
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: { fontSize: 13, fontWeight: '600', color: '#7f8c8d' },
  infoValue: { fontSize: 13, fontWeight: '700', color: '#2c3e50', fontFamily: 'monospace' },
  infoLineSeparator: { height: 1, backgroundColor: 'rgba(0, 0, 0, 0.04)' },

  // Modern Glassmorphism Card Matching the Dashboard
  logoutCard: { 
    backgroundColor: 'rgba(255, 255, 255, 0.9)', 
    padding: 18, 
    borderRadius: 20, 
    flexDirection: 'row', 
    alignItems: 'center',
    shadowColor: '#1e3c72', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.04, 
    shadowRadius: 12, 
    elevation: 3,
    borderWidth: 1, 
    borderColor: 'rgba(255, 255, 255, 0.8)'
  },
  iconBox: { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  cardContent: { flex: 1, gap: 3 },
  logoutText: { fontSize: 15, fontWeight: '700', color: '#c0392b' },
  cardDescription: { fontSize: 11, color: '#95a5a6', lineHeight: 15 }
});