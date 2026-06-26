import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useRef } from 'react';
import { Alert, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { logAttendance } from './lib/attendanceService';
import { supabase } from './lib/supabase';

export default function FaceVerification() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const router = useRouter();

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={[styles.container, styles.center]}>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleAttendance = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'User not logged in');
        return;
      }

      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.8 });
      if (!photo) throw new Error('Failed to take photo');

      // This is where the magic happens
      await logAttendance(user.id, photo.uri);

      // VALIDATION FEEDBACK
      Alert.alert(
        "Success!", 
        "Your attendance has been recorded successfully.",
        [
          { 
            text: "OK", 
            onPress: () => router.replace('/') // Return to home screen
          }
        ]
      );
      
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Could not log attendance');
    }
  };

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing="front" ref={cameraRef} />
      
      {/* Modern Bottom Controls Bar Overlay */}
      <SafeAreaView style={styles.bottomOverlay}>
        <Text style={styles.hintText}>Position your face inside the frame</Text>
        
        {/* Outer Ring Shutter Rim */}
        <View style={styles.shutterRing}>
          {/* Inner Interactive Trigger Circle Button */}
          <TouchableOpacity 
            style={styles.shutterButton} 
            onPress={handleAttendance}
            activeOpacity={0.8}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center', padding: 24 },
  
  // Custom Permission Button Styling
  permissionButton: { backgroundColor: '#2563EB', paddingVertical: 14, paddingHorizontal: 28, borderRadius: 14 },
  permissionButtonText: { color: '#FFF', fontWeight: '700', fontSize: 16 },

  // Bottom Control Overlay Layout Bar
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingTop: 20,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 20,
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3
  },
  
  // Premium Camera Shutter Button Mechanics
  shutterRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  shutterButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FFFFFF',
  },
});