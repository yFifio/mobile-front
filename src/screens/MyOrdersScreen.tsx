import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OrdersStackParamList } from '../types/navigation';
import { apiRequest } from '../lib/api';
import { useAuth } from '../hooks/useAuth';

type Props = NativeStackScreenProps<OrdersStackParamList, 'MyOrders'>;

type ApiOrderItem = {
  id: number | string;
  product_name: string;
  quantity: number;
  price_at_purchase: number;
  products?: {
    category?: 'digital' | 'physical' | null;
    image_url?: string | null;
  } | null;
};

type ApiOrder = {
  id: number | string;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  total_price: number;
  created_at?: string;
  createdAt?: string;
  order_items: ApiOrderItem[];
};

const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
};

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const STATUS_LABEL: Record<ApiOrder['status'], string> = {
  pending: 'Aguardando pagamento',
  paid: 'Pago',
  shipped: 'Enviado',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
};

export const MyOrdersScreen = ({ navigation }: Props) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [orders, setOrders] = useState<ApiOrder[]>([]);

  const extractOrderDate = (order: ApiOrder) => order.created_at || order.createdAt || '';

  const fetchOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const data = await apiRequest<ApiOrder[] | { data?: ApiOrder[]; rows?: ApiOrder[]; orders?: ApiOrder[] }>(
        '/orders',
      );
      const list = Array.isArray(data) ? data : data.data || data.rows || data.orders || [];
      setOrders(list);
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao carregar pedidos.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(useCallback(() => {
    fetchOrders();
  }, [fetchOrders]));

  useEffect(() => {
    if (!user) {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  const hasOrders = orders.length > 0;

  const summary = useMemo(() => {
    const total = orders.length;
    const paid = orders.filter((o) => o.status === 'paid' || o.status === 'delivered').length;
    return { total, paid };
  }, [orders]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}><ActivityIndicator size="large" color={C.primary} /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Meus Pedidos</Text>
          <Text style={styles.subtitle}>{summary.total} pedidos • {summary.paid} concluídos</Text>
        </View>

        {!hasOrders ? (
          <View style={styles.center}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyTitle}>Nenhum pedido ainda</Text>
            <Pressable style={styles.cta} onPress={() => navigation.goBack()}>
              <Text style={styles.ctaText}>Voltar à loja</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={orders}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOrders(); }} />}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.rowBetween}>
                  <Text style={styles.orderId}>Pedido #{item.id}</Text>
                  <Text style={styles.status}>{STATUS_LABEL[item.status]}</Text>
                </View>
                <Text style={styles.date}>Criado em {new Date(extractOrderDate(item)).toLocaleDateString('pt-BR')}</Text>

                <View style={styles.itemsWrap}>
                  {item.order_items?.slice(0, 3).map((orderItem) => (
                    <View key={String(orderItem.id)} style={styles.itemRow}>
                      {orderItem.products?.image_url ? (
                        <Image source={{ uri: orderItem.products.image_url }} style={styles.thumb} />
                      ) : (
                        <View style={styles.thumbPlaceholder}><Text>📘</Text></View>
                      )}
                      <View style={styles.itemInfo}>
                        <Text style={styles.itemName} numberOfLines={1}>{orderItem.product_name}</Text>
                        <Text style={styles.itemMeta}>Qtd: {orderItem.quantity}</Text>
                      </View>
                    </View>
                  ))}
                </View>

                <View style={styles.rowBetween}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalValue}>{BRL.format(item.total_price)}</Text>
                </View>
              </View>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  container: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  header: { paddingHorizontal: 16, paddingVertical: 14 },
  title: { color: C.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: C.muted, fontSize: 12, marginTop: 1 },
  emptyIcon: { fontSize: 46 },
  emptyTitle: { color: C.text, fontSize: 16, fontWeight: '700' },
  cta: { backgroundColor: C.primary, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10, marginTop: 6 },
  ctaText: { color: '#fff', fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, gap: 10 },
  card: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderId: { color: C.text, fontWeight: '800', fontSize: 15 },
  status: { color: C.primary, fontSize: 12, fontWeight: '600' },
  date: { color: C.muted, fontSize: 12, marginTop: 6 },
  itemsWrap: { marginTop: 6, marginBottom: 6, gap: 8 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  thumb: { width: 38, height: 38, borderRadius: 6 },
  thumbPlaceholder: {
    width: 38,
    height: 38,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#252540',
    borderWidth: 1,
    borderColor: C.border,
  },
  itemInfo: { flex: 1 },
  itemName: { color: C.text, fontSize: 13, fontWeight: '600' },
  itemMeta: { color: C.muted, fontSize: 11, marginTop: 1 },
  totalLabel: { color: C.muted, fontSize: 13 },
  totalValue: { color: C.text, fontSize: 15, fontWeight: '800' },
});
