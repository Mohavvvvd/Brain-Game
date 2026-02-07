import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import SpeedyGame from './pages/SpeedyGame';
import MemoryGame from './pages/MemoryGame';
import ReflexGame from './pages/ReflexGame';
import { RootStackParamList } from './types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

function App(): React.JSX.Element {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Landing"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Landing" component={LandingPage} />
        <Stack.Screen name="About" component={AboutPage} />
        <Stack.Screen name="SpeedyGame" component={SpeedyGame} />
        <Stack.Screen name="MemoryGame" component={MemoryGame} />
        <Stack.Screen name="ReflexGame" component={ReflexGame} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;