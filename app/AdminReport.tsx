import * as Print from 'expo-print';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Modal, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { clearAllAttendanceLogs, deleteAttendanceLog, fetchAttendance, updateAttendanceStatus, type AttendanceRange, type AttendanceRow } from './lib/reportService';
import { supabase } from './lib/supabase';

const filters: Array<{ key: AttendanceRange; label: string }> = [
  { key: 'today', label: 'TODAY' },
  { key: '7days', label: '7 DAYS' },
  { key: 'all', label: 'ALL' },
];

export default function AdminReport() {
  const router = useRouter();
  const [range, setRange] = useState<AttendanceRange>('7days');
  const [logs, setLogs] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<AttendanceRow | null>(null);

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email !== 'admin@smartattendance.edu') {
        Alert.alert("Access Denied", "Unauthorized access.");
        router.replace('/'); 
      }
    }
    checkAdmin();
  }, []);

  async function loadData() {
    try {
      const rows = await fetchAttendance(range);
      setLogs(rows);
    } catch (e: any) {
      console.error('Error fetching logs:', e?.message || e);
    }
  }

  useEffect(() => {
    let mounted = true;
    async function run() {
      setLoading(true);
      try {
        const rows = await fetchAttendance(range);
        if (mounted) setLogs(rows);
      } catch (e: any) {
        console.error('Error fetching logs:', e?.message || e);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    run();
    return () => { mounted = false; };
  }, [range]);

  const totalCount = useMemo(() => logs.length, [logs]);

  const generatePdf = async () => {
    if (!logs.length) return;
    try {
      const tableRowsHtml = logs
        .map((row, index) => {
          const dateFormatted = new Date(row.timestamp).toLocaleString();
          const currentStatus = row.status || 'Present';
          const statusColor = currentStatus.toLowerCase() === 'late' ? '#ffc107' : '#28a745';

          return `
            <tr>
              <td>${index + 1}</td>
              <td style="font-family: monospace; color: #555;">${row.user_id}</td>
              <td>${dateFormatted}</td>
              <td style="color: ${statusColor}; font-weight: bold;">${currentStatus.toUpperCase()}</td>
            </tr>
          `;
        })
        .join('');

      const htmlTemplate = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Attendance Report</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; padding: 20px; }
            .header { background-color: #1a2a6c; padding: 20px; border-radius: 8px; color: white; text-align: center; margin-bottom: 25px; }
            .header h1 { margin: 0; font-size: 24px; letter-spacing: 1px; }
            .header p { margin: 5px 0 0 0; font-size: 14px; opacity: 0.9; }
            .meta-info { margin-bottom: 15px; font-size: 12px; color: #666; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #ddd; padding: 12px 8px; text-align: left; font-size: 12px; }
            th { background-color: #f5f5f5; color: #1a2a6c; font-weight: bold; }
            tr:nth-child(even) { background-color: #fafafa; }
            .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #aaa; border-top: 1px solid #eee; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>SMART ATTENDANCE MANAGEMENT SYSTEM</h1>
            <p>Administrative Activity Report Suite</p>
          </div>
          <div class="meta-info">
            <span>FILTER RANGE: ${range.toUpperCase()}</span><br/>
            <span>GENERATED ON: ${new Date().toLocaleString()}</span><br/>
            <span>TOTAL RECORD COUNT: ${logs.length}</span>
          </div>
          <table>
            <thead>
              <tr>
                <th style="width: 5%;">#</th>
                <th style="width: 45%;">User (UID Reference)</th>
                <th style="width: 35%;">Log Timestamp</th>
                <th style="width: 15%;">Ledger Status</th>
              </tr>
            </thead>
            <tbody>
              ${tableRowsHtml}
            </tbody>
          </table>
          <div class="footer">
            © 2026 Smart Attendance Core Systems. Internal Use Only Document Asset.
          </div>
        </body>
        </html>
      `;

      await Print.printAsync({ html: htmlTemplate });

    } catch (err: any) {
      Alert.alert("Export Error", err?.message || "Failed to generate report file container.");
    }
  };

  const handleOpenAudit = (item: AttendanceRow) => {
    if (item.image_url) {
      setSelectedLog(item);
    } else {
      Alert.alert("Audit Info", "No image evidence available for this entry.");
    }
  };

  const handleUpdateStatus = async (status: string) => {
    if (!selectedLog) return;
    try {
      await updateAttendanceStatus(selectedLog.id, status);
      Alert.alert("Success", `Status updated to ${status.toUpperCase()}.`);
      setSelectedLog(null);
      await loadData();
    } catch (err: any) {
      Alert.alert("Mutation Failed", err.message);
    }
  };

  const handleDeleteLog = () => {
    if (!selectedLog) return;
    Alert.alert(
      "Confirm Removal",
      "Are you sure you want to permanently delete this attendance record?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAttendanceLog(selectedLog.id, selectedLog.image_url);
              Alert.alert("Success", "Record deleted from ledger.");
              setSelectedLog(null);
              await loadData();
            } catch (err: any) {
              Alert.alert("Mutation Failed", err.message);
            }
          }
        }
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      "CRITICAL WARNING",
      "Are you absolutely sure you want to delete ALL attendance records? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Delete Everything",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Final Confirmation Required",
              "This will permanently wipe your entire database ledger. Proceed?",
              [
                { text: "Abort", style: "cancel" },
                {
                  text: "Wipe Ledger",
                  style: "destructive",
                  onPress: async () => {
                    try {
                      setLoading(true);
                      await clearAllAttendanceLogs();
                      Alert.alert("Success", "The attendance log ledger has been completely wiped.");
                      await loadData();
                    } catch (err: any) {
                      Alert.alert("System Error", err.message);
                    } finally {
                      setLoading(false);
                    }
                  }
                }
              ]
            );
          }
        }
      ]
    );
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#1e3c72" /></View>;

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Background Decorative Tech Shapes matching Dashboard layout context */}
      <View style={styles.circleDecoration1} />
      <View style={styles.circleDecoration2} />

      <View style={styles.container}>
        {/* Modern Interactive Summary Metrics Card */}
        <View style={styles.summaryCard}>
          <View style={styles.metricCircle}>
            <Text style={styles.summaryNumber}>{totalCount}</Text>
          </View>
          <View style={styles.metricLabelContainer}>
            <Text style={styles.summaryTitle}>Total Attendance Logs</Text>
            <Text style={styles.summarySubtitle}>Active Range: {range.toUpperCase()}</Text>
          </View>
        </View>

        {/* Clean Pill Segmented Filters Control Section */}
        <View style={styles.filterRow}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterTab, range === f.key && styles.filterTabActive]}
              onPress={() => setRange(f.key)}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterText, range === f.key && styles.filterTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Modern Action Layout Command Triggers */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.pdfButton} onPress={generatePdf} activeOpacity={0.8}>
            <Text style={styles.pdfButtonText}>Export PDF Report</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.clearAllButton} onPress={handleClearAll} activeOpacity={0.8}>
            <Text style={styles.clearAllButtonText}>Clear All Logs</Text>
          </TouchableOpacity>
        </View>

        {/* Dynamic Ledger Section List Header */}
        <Text style={styles.sectionHeader}>Activity Ledger Data Logs</Text>

        {/* Unified Glassmorphic Data Record Stream */}
        <FlatList
          data={logs}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => handleOpenAudit(item)} activeOpacity={0.7}>
              <View style={[styles.cardIndicatorStrip, item.status === 'Late' ? { backgroundColor: '#F59E0B' } : { backgroundColor: '#2563EB' }]} />
              <View style={styles.cardInfoContainer}>
                <View style={styles.cardRow}>
                  <Text style={styles.userIdText} numberOfLines={1}>UID: {item.user_id}</Text>
                  <View style={[styles.statusBadge, item.status === 'Late' ? styles.statusBadgeLate : styles.statusBadgePresent]}>
                    <Text style={[styles.statusBadgeText, item.status === 'Late' ? styles.statusTextLate : styles.statusTextPresent]}>
                      {(item.status || 'Present').toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={styles.timeText}>Logged: {new Date(item.timestamp).toLocaleString()}</Text>
                <Text style={styles.subText}>Tap to inspect biometric proof & resolve parameters</Text>
              </View>
            </TouchableOpacity>
          )}
        />

        {/* Enhanced Modern Audit Inspection Modal */}
        <Modal visible={!!selectedLog} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardContainer}>
              <Text style={styles.modalHeaderTitle}>Biometric Validation Audit</Text>
              <Text style={styles.modalHeaderSubtitle}>User Instance Asset Verification Platform</Text>

              {selectedLog?.image_url && (
                <View style={styles.imageFrameContainer}>
                  <Image source={{ uri: selectedLog.image_url }} style={styles.fullImage} />
                </View>
              )}
              
              <View style={styles.crudRow}>
                <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#F59E0B' }]} onPress={() => handleUpdateStatus('Late')} activeOpacity={0.8}>
                  <Text style={styles.actionButtonText}>MARK LATE</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#dc3545' }]} onPress={handleDeleteLog} activeOpacity={0.8}>
                  <Text style={styles.actionButtonText}>DELETE LOG</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedLog(null)} activeOpacity={0.8}>
                <Text style={styles.closeBtnText}>CLOSE REPORT AUDIT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f7f6' },
  container: { flex: 1, padding: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  // Decorative Background Blur Assets
  circleDecoration1: {
    position: 'absolute', top: -50, right: -50, width: 250, height: 250,
    borderRadius: 125, backgroundColor: '#eef2f7', opacity: 0.7, zIndex: -1
  },
  circleDecoration2: {
    position: 'absolute', bottom: 100, left: -80, width: 200, height: 200,
    borderRadius: 100, backgroundColor: '#edf2fa', opacity: 0.5, zIndex: -1
  },

  // Premium Header Dashboard Configuration Block
  summaryCard: { 
    backgroundColor: 'rgba(255, 255, 255, 0.95)', padding: 18, borderRadius: 24, 
    flexDirection: 'row', alignItems: 'center', marginBottom: 18,
    shadowColor: '#1e3c72', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3,
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.8)'
  },
  metricCircle: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: '#1e3c72',
    justifyContent: 'center', alignItems: 'center', marginRight: 16
  },
  summaryNumber: { color: '#fff', fontSize: 24, fontWeight: '800' },
  metricLabelContainer: { flex: 1 },
  summaryTitle: { fontSize: 16, fontWeight: '700', color: '#1a252f', fontFamily: 'serif' },
  summarySubtitle: { fontSize: 11, color: '#7f8c8d', marginTop: 2, fontWeight: '600' },

  // Customized Control Element Blocks
  filterRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  filterTab: { 
    paddingVertical: 10, borderRadius: 14, backgroundColor: 'rgba(255, 255, 255, 0.8)', 
    flex: 1, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0, 0, 0, 0.04)' 
  },
  filterTabActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  filterText: { fontSize: 11, fontWeight: '700', color: '#7f8c8d', letterSpacing: 0.5 },
  filterTextActive: { color: '#fff' },

  actionRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  pdfButton: { backgroundColor: '#2563EB', paddingVertical: 14, borderRadius: 16, alignItems: 'center', flex: 1 },
  pdfButtonText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  clearAllButton: { backgroundColor: '#fdeded', paddingVertical: 14, borderRadius: 16, alignItems: 'center', flex: 1 },
  clearAllButtonText: { color: '#c0392b', fontWeight: '700', fontSize: 13 },

  sectionHeader: { fontSize: 12, fontWeight: '700', color: '#2c3e50', letterSpacing: 0.5, marginBottom: 12, textTransform: 'uppercase' },

  // Streamlined Glassmorphic Card Containers
  card: { 
    backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: 18, marginBottom: 12,
    flexDirection: 'row', overflow: 'hidden', shadowColor: '#1e3c72', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03, shadowRadius: 8, elevation: 2, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.8)'
  },
  cardIndicatorStrip: { width: 6 },
  cardInfoContainer: { flex: 1, padding: 16 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  userIdText: { fontSize: 14, fontWeight: '700', color: '#2c3e50', flex: 1, marginRight: 10, fontFamily: 'monospace' },
  timeText: { fontSize: 12, color: '#7f8c8d', marginTop: 4, fontWeight: '500' },
  subText: { fontSize: 10, color: '#b2bec3', marginTop: 6, fontStyle: 'italic' },
  
  // Badges Status Matrix Configurations
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusBadgePresent: { backgroundColor: '#e6f4ea' },
  statusBadgeLate: { backgroundColor: '#fef3c7' },
  statusBadgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  statusTextPresent: { color: '#10B981' },
  statusTextLate: { color: '#F59E0B' },

  // Immersive Diagnostic Overlay Windows Layout Rules
  modalOverlay: { flex: 1, backgroundColor: 'rgba(26, 37, 47, 0.85)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalCardContainer: { 
    backgroundColor: '#fff', width: '100%', borderRadius: 28, padding: 24, 
    alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20 
  },
  modalHeaderTitle: { fontSize: 18, fontFamily: 'serif', fontWeight: 'bold', color: '#1a252f' },
  modalHeaderSubtitle: { fontSize: 11, color: '#95a5a6', marginTop: 4, fontWeight: '600', marginBottom: 18 },
  imageFrameContainer: { 
    width: '100%', height: 280, borderRadius: 20, overflow: 'hidden', 
    backgroundColor: '#f4f7f6', borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)', marginBottom: 20 
  },
  fullImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  crudRow: { flexDirection: 'row', width: '100%', gap: 12, marginBottom: 12 },
  actionButton: { flex: 1, paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  actionButtonText: { color: '#fff', fontWeight: '700', fontSize: 12, letterSpacing: 0.5 },
  closeBtn: { paddingVertical: 14, backgroundColor: '#edf2f7', borderRadius: 16, width: '100%', alignItems: 'center' },
  closeBtnText: { color: '#7f8c8d', fontWeight: '700', fontSize: 13, letterSpacing: 0.5 }
});