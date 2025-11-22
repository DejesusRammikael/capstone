import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomePage from '../pages/HomePage';
import Schedule from '../pages/Schedule';
import Profile from '../pages/Profile';
import { Text } from 'react-native';

const Tab = createBottomTabNavigator();

const AppTabs = () => {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Home" component={HomePage} options={{ tabBarIcon: () => <Text>🏠</Text> }} />
      <Tab.Screen name="Schedule" component={Schedule} options={{ tabBarIcon: () => <Text>📅</Text> }} />
      <Tab.Screen name="Profile" component={Profile} options={{ tabBarIcon: () => <Text>👤</Text> }} />
    </Tab.Navigator>
  );
};

export default AppTabs;
