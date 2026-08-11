import React from 'react';
import { ActivityIndicator, View, StyleSheet, Text, Pressable } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useAuth } from '../hooks/useAuth';

import { HomeScreen } from '../screens/HomeScreen';
import { ProductsScreen } from '../screens/ProductsScreen';
import { ProductDetailScreen } from '../screens/ProductDetailScreen';
import { CartScreen } from '../screens/CartScreen';
import { CheckoutScreen } from '../screens/CheckoutScreen';
import { OrderSuccessScreen } from '../screens/OrderSuccessScreen';
import { MyOrdersScreen } from '../screens/MyOrdersScreen';
import { MyDownloadsScreen } from '../screens/MyDownloadsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ProfilePersonalDataScreen } from '../screens/ProfilePersonalDataScreen';
import { ProfilePasswordScreen } from '../screens/ProfilePasswordScreen';
import { ProfileFavoritesScreen } from '../screens/ProfileFavoritesScreen';
import { ProfileNotificationsScreen } from '../screens/ProfileNotificationsScreen';
import { ProfileTermsScreen } from '../screens/ProfileTermsScreen';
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
  <AuthStack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
  </AuthStack.Navigator>
);

// ─── Stacks filhos das tabs ───────────────────────────────────────────────────

const HomeNavigator = () => (
  <HomeStack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
    <HomeStack.Screen name="Home" component={HomeScreen} />
    <HomeStack.Screen name="ProductDetail" component={ProductDetailScreen} />
  </HomeStack.Navigator>
);

const ProductsNavigator = () => (
  <ProductsStack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
    <ProductsStack.Screen name="Products" component={ProductsScreen} />
    <ProductsStack.Screen name="ProductDetail" component={ProductDetailScreen} />
  </ProductsStack.Navigator>
);

const CartNavigator = () => (
  <CartStack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
    <CartStack.Screen name="Cart" component={CartScreen} />
    <CartStack.Screen name="Checkout" component={CheckoutScreen} />
    <CartStack.Screen name="OrderSuccess" component={OrderSuccessScreen} />
  </CartStack.Navigator>
);

const OrdersNavigator = () => (
  <OrdersStack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
    <OrdersStack.Screen name="MyOrders" component={MyOrdersScreen} />
    <OrdersStack.Screen name="MyDownloads" component={MyDownloadsScreen} />
  </OrdersStack.Navigator>
);

const ProfileNavigator = () => (
  <ProfileStack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
    <ProfileStack.Screen name="Profile" component={ProfileScreen} />
    <ProfileStack.Screen name="ProfilePersonalData" component={ProfilePersonalDataScreen} />
    <ProfileStack.Screen name="ProfilePassword" component={ProfilePasswordScreen} />
    <ProfileStack.Screen name="ProfileFavorites" component={ProfileFavoritesScreen} />
    <ProfileStack.Screen name="ProfileNotifications" component={ProfileNotificationsScreen} />
    <ProfileStack.Screen name="ProfileTerms" component={ProfileTermsScreen} />
  </ProfileStack.Navigator>
);

const AdminNavigator = () => {
  const { isAdmin, canAccessAdmin, enterAdminView, returnToStore } = useAuth();

  if (!canAccessAdmin || !isAdmin) {
    return (
      <View style={styles.deniedWrap}>
        <Ionicons name={canAccessAdmin ? 'eye-off-outline' : 'lock-closed-outline'} size={52} color="#d946ef" />
        <Text style={styles.deniedTitle}>{canAccessAdmin ? 'Modo loja ativo' : 'Acesso restrito'}</Text>
        <Text style={styles.deniedDescription}>
          {canAccessAdmin
            ? 'Você está navegando como usuário comum. Entre no modo administrador para acessar este painel.'
            : 'Somente administradores podem acessar esta área do aplicativo.'}
        </Text>
        {canAccessAdmin ? (
          <Pressable style={styles.deniedPrimaryButton} onPress={enterAdminView}>
            <Text style={styles.deniedPrimaryButtonText}>Entrar no painel admin</Text>
          </Pressable>
        ) : null}
        <Pressable style={styles.deniedSecondaryButton} onPress={returnToStore}>
          <Text style={styles.deniedSecondaryButtonText}>Voltar para a loja</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <AdminStack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
      <AdminStack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
      <AdminStack.Screen name="AdminCategoryList" component={CategoryListScreen} />
      <AdminStack.Screen name="AdminCategoryForm" component={CategoryFormScreen} />
      <AdminStack.Screen name="AdminProductList" component={ProductListScreen} />
      <AdminStack.Screen name="AdminProductForm" component={ProductFormScreen} />
      <AdminStack.Screen name="AdminOrders" component={AdminOrdersScreen} />
      <AdminStack.Screen name="AdminCoupons" component={CouponListScreen} />
      <AdminStack.Screen name="AdminCouponForm" component={CouponFormScreen} />
    </AdminStack.Navigator>
  );
};

// ─── AppNavigator (Bottom Tabs) ───────────────────────────────────────────────

const AppNavigator = ({ isAdmin, canAccessAdmin }: { isAdmin: boolean; canAccessAdmin: boolean }) => (
  <AppTabs.Navigator
    id={undefined}
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: {
        backgroundColor: '#2d2d44',
        borderTopColor: '#3d3d5c',
        borderTopWidth: 1,
      },
      tabBarActiveTintColor: '#d946ef',
      tabBarInactiveTintColor: '#888',
      tabBarIcon: ({ color, size, focused }) => {
        let iconName: React.ComponentProps<typeof Ionicons>['name'] = 'ellipse-outline';

        switch (route.name) {
          case 'HomeTab':
            iconName = focused ? 'home' : 'home-outline';
            break;
          case 'ProductsTab':
            iconName = focused ? 'grid' : 'grid-outline';
            break;
          case 'CartTab':
            iconName = focused ? 'cart' : 'cart-outline';
            break;
          case 'OrdersTab':
            iconName = focused ? 'receipt' : 'receipt-outline';
            break;
          case 'ProfileTab':
            iconName = focused ? 'person' : 'person-outline';
            break;
          case 'AdminTab':
            iconName = focused ? 'settings' : 'settings-outline';
            break;
        }

        return <Ionicons name={iconName} size={size} color={color} />;
      },
    })}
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
    {canAccessAdmin && (
      <AppTabs.Screen
        name="AdminTab"
        component={AdminNavigator}
        options={{ tabBarLabel: 'Admin' }}
      />
    )}
  </AppTabs.Navigator>
);



const SplashScreen = () => (
  <View style={styles.splash}>
    <ActivityIndicator size="large" color="#d946ef" />
  </View>
);


export const Navigation = () => {
  const { user, isAdmin, canAccessAdmin, isLoading } = useAuth();

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
        {user === null ? (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <RootStack.Screen name="App" children={() => <AppNavigator isAdmin={isAdmin} canAccessAdmin={canAccessAdmin} />} />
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
  deniedWrap: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  deniedTextWrap: {
    height: 0,
    width: 0,
  },
  deniedTitle: {
    color: '#f5f5f5',
    fontSize: 24,
    fontWeight: '800',
    marginTop: 16,
    textAlign: 'center',
  },
  deniedDescription: {
    color: '#9ca3af',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 320,
  },
  deniedPrimaryButton: {
    marginTop: 18,
    backgroundColor: '#d946ef',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
  },
  deniedPrimaryButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  deniedSecondaryButton: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#3d3d5c',
    backgroundColor: '#252540',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
  },
  deniedSecondaryButtonText: {
    color: '#f5f5f5',
    fontWeight: '700',
  },
  deniedActions: {
    display: 'none',
  },
  fakeButton: {
    display: 'none',
  },
});
