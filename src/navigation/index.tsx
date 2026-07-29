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
import { CheckoutScreen } from '../screens/CheckoutScreen';
import { OrderSuccessScreen } from '../screens/OrderSuccessScreen';
import { MyOrdersScreen } from '../screens/MyOrdersScreen';
import { MyDownloadsScreen } from '../screens/MyDownloadsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { AdminDashboardScreen } from '../screens/AdminDashboardScreen';
import { CategoryListScreen } from '../screens/CategoryListScreen';
import { CategoryFormScreen } from '../screens/CategoryFormScreen';
import { ProductListScreen } from '../screens/ProductListScreen';
import { ProductFormScreen } from '../screens/ProductFormScreen';
import { AdminOrdersScreen } from '../screens/AdminOrdersScreen';
import { CouponListScreen } from '../screens/CouponListScreen';
import { CouponFormScreen } from '../screens/CouponFormScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';

import {
  RootStackParamList,
  AuthStackParamList,
  AppTabParamList,
  HomeStackParamList,
  ProductsStackParamList,
  CartStackParamList,
  OrdersStackParamList,
  ProfileStackParamList,
  AdminStackParamList,
} from '../types/navigation';

// ─── Stacks ───────────────────────────────────────────────────────────────────

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppTabs = createBottomTabNavigator<AppTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const ProductsStack = createNativeStackNavigator<ProductsStackParamList>();
const CartStack = createNativeStackNavigator<CartStackParamList>();
const OrdersStack = createNativeStackNavigator<OrdersStackParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();
const AdminStack = createNativeStackNavigator<AdminStackParamList>();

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
    <CartStack.Screen
      name="Checkout"
      component={CheckoutScreen}
      options={{ ...sharedHeaderOptions, headerTitle: 'Checkout' }}
    />
    <CartStack.Screen
      name="OrderSuccess"
      component={OrderSuccessScreen}
      options={{ ...sharedHeaderOptions, headerTitle: 'Pedido concluído' }}
    />
  </CartStack.Navigator>
);

const OrdersNavigator = () => (
  <OrdersStack.Navigator
    screenOptions={{ ...sharedHeaderOptions, headerTitle: 'Meus pedidos' }}
  >
    <OrdersStack.Screen
      name="MyOrders"
      component={MyOrdersScreen}
      options={{ ...sharedHeaderOptions, headerTitle: 'Meus Pedidos' }}
    />
    <OrdersStack.Screen
      name="MyDownloads"
      component={MyDownloadsScreen}
      options={{ ...sharedHeaderOptions, headerTitle: 'Meus Downloads' }}
    />
  </OrdersStack.Navigator>
);

const ProfileNavigator = () => (
  <ProfileStack.Navigator
    screenOptions={{ ...sharedHeaderOptions, headerTitle: 'Perfil' }}
  >
    <ProfileStack.Screen name="Profile" component={ProfileScreen} />
  </ProfileStack.Navigator>
);

const AdminNavigator = () => (
  <AdminStack.Navigator
    screenOptions={{ ...sharedHeaderOptions, headerTitle: 'Painel Admin' }}
  >
    <AdminStack.Screen
      name="AdminDashboard"
      component={AdminDashboardScreen}
      options={{ ...sharedHeaderOptions, headerTitle: 'Dashboard Admin' }}
    />
    <AdminStack.Screen
      name="AdminCategoryList"
      component={CategoryListScreen}
      options={{ ...sharedHeaderOptions, headerTitle: 'Categorias' }}
    />
    <AdminStack.Screen
      name="AdminCategoryForm"
      component={CategoryFormScreen}
      options={{ ...sharedHeaderOptions, headerTitle: 'Formulário de Categoria' }}
    />
    <AdminStack.Screen
      name="AdminProductList"
      component={ProductListScreen}
      options={{ ...sharedHeaderOptions, headerTitle: 'Produtos' }}
    />
    <AdminStack.Screen
      name="AdminProductForm"
      component={ProductFormScreen}
      options={{ ...sharedHeaderOptions, headerTitle: 'Formulário de Produto' }}
    />
    <AdminStack.Screen
      name="AdminOrders"
      component={AdminOrdersScreen}
      options={{ ...sharedHeaderOptions, headerTitle: 'Pedidos' }}
    />
    <AdminStack.Screen
      name="AdminCoupons"
      component={CouponListScreen}
      options={{ ...sharedHeaderOptions, headerTitle: 'Cupons' }}
    />
    <AdminStack.Screen
      name="AdminCouponForm"
      component={CouponFormScreen}
      options={{ ...sharedHeaderOptions, headerTitle: 'Formulário de Cupom' }}
    />
  </AdminStack.Navigator>
);

// ─── AppNavigator (Bottom Tabs) ───────────────────────────────────────────────

const AppNavigator = ({ isAdmin }: { isAdmin: boolean }) => (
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
      name="OrdersTab"
      component={OrdersNavigator}
      options={{ tabBarLabel: 'Pedidos' }}
    />
    <AppTabs.Screen
      name="ProfileTab"
      component={ProfileNavigator}
      options={{ tabBarLabel: 'Perfil' }}
    />
    {isAdmin && (
      <AppTabs.Screen
        name="AdminTab"
        component={AdminNavigator}
        options={{ tabBarLabel: 'Admin' }}
      />
    )}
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
  const { user, isAdmin, isLoading } = useAuth();

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {user === null ? (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <RootStack.Screen name="App" children={() => <AppNavigator isAdmin={isAdmin} />} />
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
