import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { supabase } from './lib/supabase';

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function fetchUsers() {
      try {
        setLoading(true);
        const { data, error } = await supabase.from('profiles').select('*');
        
        if (!mounted) return;

        if (error) {
          Alert.alert("Database Error", "Could not fetch users: " + error.message);
          console.error("Supabase Profile Error: ", error.message);
        } else {
          setUsers(data || []);
        }
      } catch (e: any) {
        if (mounted) {
          Alert.alert("Network Error", e?.message || "An unexpected system failure occurred.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchUsers();
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1a2a6c" />
        <Text style={styles.loadingText}>Fetching registration vectors...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Registered Users</Text>
      <FlatList
        data={users}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.boldText}>{item.email || "No Registered Email"}</Text>
            <Text style={styles.subText}>Role: {item.role || 'student'}</Text>
            <Text style={styles.idText}>UID: {item.id}</Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No users found in profiles table.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  loadingText: { marginTop: 10, fontSize: 14, color: '#666', fontWeight: '500' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#1a2a6c' },
  card: { padding: 15, backgroundColor: '#fff', marginBottom: 10, borderRadius: 8, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 1.41 },
  boldText: { fontWeight: 'bold', fontSize: 16, color: '#333' },
  subText: { fontSize: 13, color: '#1a2a6c', fontWeight: '600', marginTop: 3 },
  idText: { fontSize: 11, color: '#999', marginTop: 5, fontFamily: 'monospace' },
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyText: { color: '#888', fontSize: 15, textAlign: 'center' }
});