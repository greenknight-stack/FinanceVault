// Powered by OnSpace.AI
import { AlertProvider } from '@/template';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { FinancialProvider } from '@/contexts/FinancialContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <AlertProvider>
      <SafeAreaProvider>
        <ThemeProvider>
          <FinancialProvider>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="add-bill" options={{ headerShown: false, presentation: 'modal' }} />
              <Stack.Screen name="add-category" options={{ headerShown: false, presentation: 'modal' }} />
              <Stack.Screen name="add-transaction" options={{ headerShown: false, presentation: 'modal' }} />
              <Stack.Screen name="budget-detail" options={{ headerShown: false, presentation: 'modal' }} />
              <Stack.Screen name="add-goal" options={{ headerShown: false, presentation: 'modal' }} />
              <Stack.Screen name="plaid-link" options={{ headerShown: false, presentation: 'modal' }} />
            </Stack>
          </FinancialProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </AlertProvider>
  );
}
