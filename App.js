import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { AppProvider, useApp } from './src/context/AppContext';
import { colors } from './src/theme';

import OnboardingScreen from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';
import CustomAmountScreen from './src/screens/CustomAmountScreen';
import EditEntryScreen from './src/screens/EditEntryScreen';
import GlassSettingsScreen from './src/screens/GlassSettingsScreen';
import EditGlassScreen from './src/screens/EditGlassScreen';
import DayDetailScreen from './src/screens/DayDetailScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import StreakScreen from './src/screens/StreakScreen';
import ReminderSettingsScreen from './src/screens/ReminderSettingsScreen';
import GoalSettingsScreen from './src/screens/GoalSettingsScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();

// Extend DefaultTheme (never build a navigation theme from scratch).
const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    primary: colors.teal,
    border: colors.border,
  },
};

function LoadingView() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background,
      }}
    >
      <ActivityIndicator size="large" color={colors.teal} />
      <Text style={{ marginTop: 14, fontSize: 16, color: colors.textSoft }}>
        Sproutlyra
      </Text>
    </View>
  );
}

function RootNavigator() {
  const app = useApp();
  if (!app?.ready) return <LoadingView />;

  const onboarded = app?.appData?.settings?.onboardingCompleted === true;

  return (
    <Stack.Navigator
      initialRouteName={onboarded ? 'Home' : 'Onboarding'}
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '600' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="Onboarding"
        component={OnboardingScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="CustomAmount"
        component={CustomAmountScreen}
        options={{ title: 'Custom Amount' }}
      />
      <Stack.Screen
        name="EditEntry"
        component={EditEntryScreen}
        options={{ title: 'Water Entry' }}
      />
      <Stack.Screen
        name="GlassSettings"
        component={GlassSettingsScreen}
        options={{ title: 'Glasses' }}
      />
      <Stack.Screen name="EditGlass" component={EditGlassScreen} options={{ title: 'Glass' }} />
      <Stack.Screen
        name="DayDetail"
        component={DayDetailScreen}
        options={{ title: 'Daily Garden' }}
      />
      <Stack.Screen
        name="History"
        component={HistoryScreen}
        options={{ title: 'Garden History' }}
      />
      <Stack.Screen name="Streak" component={StreakScreen} options={{ title: 'Streak' }} />
      <Stack.Screen
        name="ReminderSettings"
        component={ReminderSettingsScreen}
        options={{ title: 'In-App Reminders' }}
      />
      <Stack.Screen
        name="GoalSettings"
        component={GoalSettingsScreen}
        options={{ title: 'Daily Goal' }}
      />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="dark" backgroundColor={colors.background} />
          <RootNavigator />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
