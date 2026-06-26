import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      {/* Login */}
      <Stack.Screen
        name="index"
        options={{ headerShown: false }}
      />

      {/* Dashboard */}
      <Stack.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          headerTitleAlign: 'center',
          headerShadowVisible: false,
        }}
      />

     

      {/* Face Verification */}
      <Stack.Screen
        name="face-verification"
        options={{
          title: 'Verification',
        }}
      />

      {/* Admin */}
      <Stack.Screen
        name="admin"
        options={{
          title: 'Admin',
        }}
      />

      {/* Attendance Report */}
      <Stack.Screen
        name="AdminReport"
        options={{
          title: 'Attendance Report',
          headerTitleAlign: 'center',
        }}
      />

      {/* User Management */}
      <Stack.Screen
        name="UserManagement"
        options={{
          title: 'User Management',
          headerTitleAlign: 'center',
        }}
      />
    </Stack>
  );
}