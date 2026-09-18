import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdminStackParamList } from '../types/navigation';
import { apiRequest } from '../lib/api';

type Props = NativeStackScreenProps<AdminStackParamList, 'AdminDashboard'>;

type ProductApi = {
  id: number;
  is_active?: boolean;
};

type OrderApi = {
  id: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  total_price: number;
};

type ProductsResponse = ProductApi[] | { data?: ProductApi[] };
type OrdersResponse = OrderApi[] | { data?: OrderApi[]; rows?: OrderApi[] };

const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
  success: '#22c55e',
  warning: '#f59e0b',
};

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const AdminDashboardScreen = ({ navigation }: Props) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [orders, setOrders] = useState<OrderApi[]>([]);
  const [products, setProducts] = useState<ProductApi[]>([]);

  const loadData = useCallback(async () => {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        apiRequest<OrdersResponse>('/orders'),
        apiRequest<ProductsResponse>('/products'),
      ]);

      const orderList = Array.isArray(ordersRes)
        ? ordersRes
        : (ordersRes.data || ordersRes.rows || []);

      const productList = Array.isArray(productsRes)
        ? productsRes
        : (productsRes.data || []);

      setOrders(orderList);
      setProducts(productList);
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  // Carrega dados iniciais
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      await loadData();
      if (mounted) setLoading(false);
    };

    load();
    return () => {
      mounted = false;
    };
  }, [loadData]);

  // Polling automático a cada 10 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      loadData();
    }, 10000);

    // Também atualiza quando a tela volta ao foco
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [loadData, navigation]);

  const metrics = useMemo(() => {
    const totalSales = orders
      .filter((o) => o.status === 'paid' || o.status === 'delivered')
      .reduce((acc, o) => acc + Number(o.total_price || 0), 0);

    const pendingOrders = orders.filter((o) => o.status === 'pending').length;
    const activeProducts = products.filter((p) => p.is_active !== false).length;

    return { totalSales, pendingOrders, activeProducts };
  }, [orders, products]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView 
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={handleRefresh}
            tintColor={C.primary}
          />
        }
      >
        <View style={styles.centerBlock}>
          <Text style={styles.title}>Painel Administrativo</Text>
          <Text style={styles.subtitle}>Resumo rápido da operação</Text>

          {loading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator size="large" color={C.primary} />
            </View>
          ) : (
            <View style={styles.cardsWrap}>
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Total de Vendas</Text>
                <Text style={[styles.cardValue, { color: C.success }]}>{BRL.format(metrics.totalSales)}</Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.cardLabel}>Pedidos Pendentes</Text>
                <Text style={[styles.cardValue, { color: C.warning }]}>{metrics.pendingOrders}</Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.cardLabel}>Produtos Ativos</Text>
                <Text style={[styles.cardValue, { color: C.primary }]}>{metrics.activeProducts}</Text>
              </View>
            </View>
          )}

          <View style={styles.actionsWrap}>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => navigation.navigate('AdminProductList')}
            >
              <Text style={styles.primaryBtnText}>Gerenciar Produtos</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => navigation.navigate('AdminCategoryList')}
            >
              <Text style={styles.secondaryBtnText}>Gerenciar Categorias</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => navigation.navigate('AdminOrders')}
            >
              <Text style={styles.secondaryBtnText}>Gerenciar Pedidos</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => navigation.navigate('AdminCoupons')}
            >
              <Text style={styles.secondaryBtnText}>Gerenciar Cupons</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  container: { flexGrow: 1, backgroundColor: C.bg, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  centerBlock: { flex: 1, justifyContent: 'center' },
  title: { color: C.text, fontSize: 26, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: C.muted, fontSize: 13, marginTop: 6, marginBottom: 10, textAlign: 'center' },
  loaderWrap: { paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  cardsWrap: { gap: 10, alignSelf: 'stretch' },
  card: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 14,
  },
  cardLabel: { color: C.muted, fontSize: 12, marginBottom: 6 },
  cardValue: { color: C.text, fontSize: 28, fontWeight: '800' },
  actionsWrap: { marginTop: 10, alignSelf: 'stretch' },
  primaryBtn: {
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  secondaryBtn: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#252540',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryBtnText: { color: C.text, fontWeight: '800', fontSize: 15 },
});
