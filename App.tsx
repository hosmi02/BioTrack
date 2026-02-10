import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LabelsProvider } from './src/context/LabelsContext';
import { HomeScreen } from './src/screens/HomeScreen';
import { DetailScreen } from './src/screens/DetailScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { ButtonLabelsScreen } from './src/screens/ButtonLabelsScreen';
import type { EventType } from './src/types/events';

export type RootStackParamList = {
  Home: undefined;
  Detail: { type: EventType; timestamp: number };
  History: undefined;
  Settings: undefined;
  ButtonLabels: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <LabelsProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#f0f7f4' },
          }}
        >
          <Stack.Screen name="Home" component={HomeContainer} />
          <Stack.Screen name="Detail" component={DetailContainer} />
          <Stack.Screen name="History" component={HistoryContainer} />
          <Stack.Screen name="Settings" component={SettingsContainer} />
          <Stack.Screen name="ButtonLabels" component={ButtonLabelsContainer} />
        </Stack.Navigator>
      </NavigationContainer>
    </LabelsProvider>
  );
}

function HomeContainer({ navigation }: { navigation: any }) {
  return (
    <HomeScreen
      onNavigateToDetail={(type, timestamp) =>
        navigation.navigate('Detail', { type, timestamp })
      }
      onNavigateToHistory={() => navigation.navigate('History')}
      onNavigateToSettings={() => navigation.navigate('Settings')}
    />
  );
}

function DetailContainer({ navigation, route }: { navigation: any; route: any }) {
  const { type, timestamp } = route.params;
  return (
    <DetailScreen
      type={type}
      timestamp={timestamp}
      onSaved={() => navigation.navigate('Home')}
      onBack={() => navigation.goBack()}
    />
  );
}

function HistoryContainer({ navigation }: { navigation: any }) {
  return <HistoryScreen onBack={() => navigation.goBack()} />;
}

function SettingsContainer({ navigation }: { navigation: any }) {
  return (
    <SettingsScreen
      onBack={() => navigation.goBack()}
      onNavigateToButtonLabels={() => navigation.navigate('ButtonLabels')}
    />
  );
}

function ButtonLabelsContainer({ navigation }: { navigation: any }) {
  return (
    <ButtonLabelsScreen onBack={() => navigation.goBack()} />
  );
}
