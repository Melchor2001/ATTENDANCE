import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { supabase } from './lib/supabase';

export default function Dashboard() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkRole() {
      setLoading(true);
      const { data } = await supabase.auth.getUser();
      const user = data?.user;

      if (user) {
        setUserEmail(user.email ?? 'No Email Found');
        if (user.email === 'admin@smartattendance.edu') {
          setIsAdmin(true);
        }
      } else {
        router.replace('/');
      }
      setLoading(false);
    }
    checkRole();
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#1e3c72" /></View>;

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Background Decorative Tech Shapes */}
      <View style={styles.circleDecoration1} />
      <View style={styles.circleDecoration2} />

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Smart Attendance</Text>
          <Text style={styles.subtitle}>Welcome to SMART ATTENDANCE, {userEmail}</Text>
        </View>
        
        {/* Actions Menu */}
        <View style={styles.menu}>
          {isAdmin ? (
            <>
              {/* Admin Header Section */}
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeader}>Admin Command Center</Text>
                <TouchableOpacity style={styles.settingsTouchable} onPress={() => router.push('/settings')}>
                  <Ionicons name="settings-outline" size={20} color="#2563EB" />
                </TouchableOpacity>
              </View>

              {/* Card 1: Reports */}
              <TouchableOpacity style={styles.card} onPress={() => router.push('/AdminReport')}>
                <View style={[styles.iconBox, { backgroundColor: '#e8f0fe' }]}>
                  <Ionicons name="document-text" size={24} color="#2563EB" />
                </View>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>View Attendance Reports</Text>
                  <Text style={styles.cardDescription}>Generate and review detailed analytics data logs</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#b2bec3" />
              </TouchableOpacity>

              {/* Card 2: User Management */}
              <TouchableOpacity style={styles.card} onPress={() => router.push('/UserManagement')}>
                <View style={[styles.iconBox, { backgroundColor: '#fef3c7' }]}>
                  <Ionicons name="people" size={24} color="#F59E0B" />
                </View>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>Manage Registered Users</Text>
                  <Text style={styles.cardDescription}>View student profiles, manage access, and update rosters</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#b2bec3" />
              </TouchableOpacity>
            </>
          ) : (
            <>
              {/* Student Header Section - FIXED paths to clear unmatched route errors */}
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeader}>Student Actions</Text>
                <TouchableOpacity style={styles.settingsTouchable} onPress={() => router.push('/settings')}>
                  <Ionicons name="settings" size={20} color="#2563EB" />
                </TouchableOpacity>
              </View>

              {/* Student Verification Card */}
              <TouchableOpacity style={styles.card} onPress={() => router.push('/face-verification')}>
                <View style={[styles.iconBox, { backgroundColor: '#e6f4ea' }]}>
                  <Ionicons name="scan" size={24} color="#10B981" />
                </View>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>Verify Attendance</Text>
                  <Text style={styles.cardDescription}>Scan biometrics to confirm classroom ledger entry</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#b2bec3" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f7f6' },
  container: { padding: 24, paddingTop: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  circleDecoration1: {
    position: 'absolute', top: -50, right: -50, width: 250, height: 250,
    borderRadius: 125, backgroundColor: '#eef2f7', opacity: 0.7, zIndex: -1
  },
  circleDecoration2: {
    position: 'absolute', top: 200, left: -80, width: 200, height: 200,
    borderRadius: 100, backgroundColor: '#edf2fa', opacity: 0.5, zIndex: -1
  },
  headerContainer: { marginBottom: 35, alignItems: 'center' },
  title: { fontSize: 28, fontFamily: 'serif', fontWeight: 'bold', color: '#1a252f', textAlign: 'center', letterSpacing: 0.5 },
  subtitle: { fontSize: 13, color: '#7f8c8d', marginTop: 6, fontWeight: '500', textAlign: 'center' },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, marginTop: 10 },
  sectionHeader: { fontSize: 13, fontWeight: '700', color: '#2c3e50', letterSpacing: 0.5 },
  settingsTouchable: { padding: 4, borderRadius: 8 },
  menu: { gap: 18 },
  card: { 
    backgroundColor: 'rgba(255, 255, 255, 0.9)', padding: 18, borderRadius: 20, 
    flexDirection: 'row', alignItems: 'center',
    shadowColor: '#1e3c72', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 12, elevation: 3,
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.8)'
  },
  iconBox: { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  cardContent: { flex: 1, gap: 3 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#2c3e50' },
  cardDescription: { fontSize: 11, color: '#95a5a6', lineHeight: 15 }
});