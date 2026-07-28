import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../screens/HomeScreen';
import { ProductsScreen } from '../screens/ProductsScreen';
import { CartScreen } from '../screens/CartScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { RootStackParamList } from '../types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

const HomeNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <Stack.Screen name="Home" component={HomeScreen} />
  </Stack.Navigator>
);

const ProductsNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      headerStyle: { backgroundColor: '#2d2d44' },
      headerTintColor: '#f5f5f5',
      headerTitleStyle: { fontWeight: '700' },
      headerTitle: 'Produtos',
    }}
  >
    <Stack.Screen name="Products" component={ProductsScreen} />
  </Stack.Navigator>
);

const CartNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      headerStyle: { backgroundColor: '#2d2d44' },
      headerTintColor: '#f5f5f5',
      headerTitleStyle: { fontWeight: '700' },
      headerTitle: 'Carrinho',
    }}
  >
    <Stack.Screen name="Cart" component={CartScreen} />
  </Stack.Navigator>
);

const ProfileNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      headerStyle: { backgroundColor: '#2d2d44' },
      headerTintColor: '#f5f5f5',
      headerTitleStyle: { fontWeight: '700' },
      headerTitle: 'Perfil',
    }}
  >
    <Stack.Screen name="Profile" component={ProfileScreen} />
  </Stack.Navigator>
);

export const Navigation = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: {
            backgroundColor: '#2d2d44',
            borderTopColor: '#3d3d5c',
            borderTopWidth: 1,
          },
          tabBarActiveTintColor: '#d946ef',
          tabBarInactiveTintColor: '#3d3d5c',
          headerShown: false,
        }}
      >
        <Tab.Screen
          name="HomeTab"
          component={HomeNavigator}
          options={{
            tabBarLabel: 'Home',
            tabBarIcon: () => null,
          }}
        />
        <Tab.Screen
          name="ProductsTab"
          component={ProductsNavigator}
          options={{
            tabBarLabel: 'Produtos',
            tabBarIcon: () => null,
          }}
        />
        <Tab.Screen
          name="CartTab"
          component={CartNavigator}
          options={{
            tabBarLabel: 'Carrinho',
            tabBarIcon: () => null,
          }}
        />
        <Tab.Screen
          name="ProfileTab"
          component={ProfileNavigator}
          options={{
            tabBarLabel: 'Perfil',
            tabBarIcon: () => null,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
