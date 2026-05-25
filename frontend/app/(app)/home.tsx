import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { Screen } from '../../components/Screen';
import { spacing, typography, useThemeColors } from '../../theme';

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const colors = useThemeColors();
  const [logoutLoading, setLogoutLoading] = useState(false);

  const username = user?.email?.split('@')[0] ?? null;

  async function handleLogout() {
    setLogoutLoading(true);
    await logout();
  }

  return (
    <Screen scroll={false} padded>
      <Stack.Screen
        options={{
          title: 'Home',
          headerShown: true,
          headerRight: () => (
            <View style={styles.headerRight}>
              <Pressable
                onPress={() => router.push('/(app)/profile')}
                style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                accessibilityLabel="My Profile"
                accessibilityRole="button"
              >
                <Ionicons name="person-outline" size={24} color={colors.text} />
              </Pressable>

              <Pressable
                onPress={handleLogout}
                disabled={logoutLoading}
                style={({ pressed }) => [
                  styles.iconButton,
                  (pressed || logoutLoading) && styles.pressed,
                ]}
                accessibilityLabel="Sign Out"
                accessibilityRole="button"
              >
                {logoutLoading ? (
                  <ActivityIndicator size="small" color={colors.text} />
                ) : (
                  <Ionicons name="log-out-outline" size={24} color={colors.text} />
                )}
              </Pressable>
            </View>
          ),
        }}
      />

      <View style={styles.container}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>Welcome,</Text>
        {username == null ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : (
          <Text
            style={[styles.username, { color: colors.text }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {username}
          </Text>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginRight: spacing.xs,
  },
  iconButton: {
    padding: spacing.sm,
    borderRadius: 8,
  },
  pressed: { opacity: 0.5 },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: typography.fontSize.xl, marginBottom: spacing.sm },
  username: {
    fontSize: typography.fontSize.xxxl,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
  },
  loader: { marginTop: spacing.sm },
});
