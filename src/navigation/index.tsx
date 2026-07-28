import React from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useAuth } from '../hooks/useAuth';

import { HomeScreen } from '../screens/HomeScreen';
import { ProductsScreen } from '../screens/ProductsScreen';
import { CartScreen } from '../screens/CartScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';

import {
  RootStackParamList,
  AuthStackParamList,
  AppTabParamList,
  HomeStackParamList,
  ProductsStackParamList,
  CartStackParamList,
  ProfileStackParamList,
} from '../types/navigation';

// ─── Stacks ───────────────────────────────────────────────────────────────────

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppTabs = createBottomTabNavigator<AppTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const ProductsStack = createNativeStackNavigator<ProductsStackParamList>();
const CartStack = createNativeStackNavigator<CartStackParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

// ─── Opções de header compartilhadas ──────────────────────────────────────────

const sharedHeaderOptions: NativeStackNavigationOptions = {
  headerStyle: { backgroundColor: '#2d2d44' },
  headerTintColor: '#f5f5f5',
  headerTitleStyle: { fontWeight: '700' },
};

// ─── AuthNavigator ────────────────────────────────────────────────────────────

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
  </AuthStack.Navigator>
);

// ─── Stacks filhos das tabs ───────────────────────────────────────────────────

const HomeNavigator = () => (
  <HomeStack.Navigator screenOptions={{ headerShown: false }}>
    <HomeStack.Screen name="Home" component={HomeScreen} />
  </HomeStack.Navigator>
);

const ProductsNavigator = () => (
  <ProductsStack.Navigator
    screenOptions={{ ...sharedHeaderOptions, headerTitle: 'Produtos' }}
  >
    <ProductsStack.Screen name="Products" component={ProductsScreen} />
  </ProductsStack.Navigator>
);

const CartNavigator = () => (
  <CartStack.Navigator
    screenOptions={{ ...sharedHeaderOptions, headerTitle: 'Carrinho' }}
  >
    <CartStack.Screen name="Cart" component={CartScreen} />
  </CartStack.Navigator>
);

const ProfileNavigator = () => (
  <ProfileStack.Navigator
    screenOptions={{ ...sharedHeaderOptions, headerTitle: 'Perfil' }}
  >
    <ProfileStack.Screen name="Profile" component={ProfileScreen} />
  </ProfileStack.Navigator>
);

// ─── AppNavigator (Bottom Tabs) ───────────────────────────────────────────────

const AppNavigator = () => (
  <AppTabs.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: '#2d2d44',
        borderTopColor: '#3d3d5c',
        borderTopWidth: 1,
      },
      tabBarActiveTintColor: '#d946ef',
      tabBarInactiveTintColor: '#888',
    }}
  >
    <AppTabs.Screen
      name="HomeTab"
      component={HomeNavigator}
      options={{ tabBarLabel: 'Início' }}
    />
    <AppTabs.Screen
      name="ProductsTab"
      component={ProductsNavigator}
      options={{ tabBarLabel: 'Produtos' }}
    />
    <AppTabs.Screen
      name="CartTab"
      component={CartNavigator}
      options={{ tabBarLabel: 'Carrinho' }}
    />
    <AppTabs.Screen
      name="ProfileTab"
      component={ProfileNavigator}
      options={{ tabBarLabel: 'Perfil' }}
    />
  </AppTabs.Navigator>
);

// ─── Splash / loading ─────────────────────────────────────────────────────────

const SplashScreen = () => (
  <View style={styles.splash}>
    <ActivityIndicator size="large" color="#d946ef" />
  </View>
);

// ─── RootNavigator ────────────────────────────────────────────────────────────
// A troca de stack (Auth ↔ App) é feita automaticamente ao mudar `user`.
// Não há redirecionamento explícito — o React Navigation gerencia a animação.

export const Navigation = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {user === null ? (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <RootStack.Screen name="App" component={AppNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

// ─── Estilos ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
