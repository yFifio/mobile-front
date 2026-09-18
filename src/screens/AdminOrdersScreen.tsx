import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdminStackParamList } from '../types/navigation';
import { apiRequest } from '../lib/api';

type Props = NativeStackScreenProps<AdminStackParamList, 'AdminOrders'>;

type Status = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

type OrderItem = {
  id: number | string;
  product_name: string;
  quantity: number;
};

type Order = {
  id: number | string;
  customer_email: string;
  customer_name?: string | null;
  total_price: number;
  status: Status;
  created_at: string;
  order_items?: OrderItem[];
};

type OrdersResponse = Order[] | { data?: Order[]; rows?: Order[] };

const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
  danger: '#ef4444',
  warning: '#f59e0b',
  success: '#22c55e',
};

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const FILTERS: Array<{ key: 'all' | Status; label: string }> = [
  { key: 'all', label: 'Todos' },
  { key: 'pending', label: 'Pendentes' },
  { key: 'paid', label: 'Pagos' },
  { key: 'shipped', label: 'Enviados' },
  { key: 'delivered', label: 'Entregues' },
  { key: 'cancelled', label: 'Cancelados' },
];

const STATUS_LABEL: Record<Status, string> = {
  pending: 'Pendente',
  paid: 'Pago',
  shipped: 'Enviado',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
};

const STATUS_COLOR: Record<Status, string> = {
  pending: C.warning,
  paid: C.primary,
  shipped: '#60a5fa',
  delivered: C.success,
  cancelled: C.danger,
};

export const AdminOrdersScreen = ({ navigation }: Props) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | Status>('all');

  const fetchOrders = useCallback(async () => {
    try {
      const res = await apiRequest<OrdersResponse>('/orders');
      const list = Array.isArray(res) ? res : (res.data || res.rows || []);
      setOrders(list);
    } catch (error) {
      console.error('Erro ao carregar pedidos:', error);
      Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao carregar pedidos.');
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  }, [fetchOrders]);

  // Carrega dados iniciais
  useEffect(() => {
    const load = async () => {
      await fetchOrders();
      setLoading(false);
    };
    load();
  }, [fetchOrders]);

  // Polling automático a cada 10 segundos + atualização ao focar
  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrders();
    }, 10000);

    const unsubscribe = navigation.addListener('focus', () => {
      fetchOrders();
    });

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [fetchOrders, navigation]);

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return orders;
    return orders.filter((order) => order.status === activeFilter);
  }, [activeFilter, orders]);

  const updateStatus = async (orderId: number | string, current: Status, next: Status) => {
    if (current === next) return;

    try {
      await apiRequest(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: next }),
      });

      setOrders((prev) =>
        prev.map((item) => (String(item.id) === String(orderId) ? { ...item, status: next } : item)),
      );
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao atualizar status.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Pedidos</Text>
        <Text style={styles.subtitle}>{filtered.length} pedido(s)</Text>

        <View style={styles.filtersWrap}>
          {FILTERS.map((filter) => (
            <Pressable
              key={filter.key}
              style={[styles.filterChip, activeFilter === filter.key && styles.filterChipActive]}
              onPress={() => setActiveFilter(filter.key)}
            >
              <Text style={[styles.filterChipText, activeFilter === filter.key && styles.filterChipTextActive]}>
                {filter.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {loading ? (
          <View style={styles.center}><ActivityIndicator size="large" color={C.primary} /></View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl 
                refreshing={refreshing} 
                onRefresh={handleRefresh}
                tintColor={C.primary}
              />
            }
            ListEmptyComponent={<Text style={styles.empty}>Nenhum pedido neste filtro.</Text>}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.rowBetween}>
                  <Text style={styles.orderId}>Pedido #{item.id}</Text>
                  <Text style={[styles.statusLabel, { color: STATUS_COLOR[item.status] }]}>
                    {STATUS_LABEL[item.status]}
                  </Text>
                </View>

                <Text style={styles.meta}>
                  {item.customer_name || 'Cliente'} • {item.customer_email}
                </Text>
                <Text style={styles.meta}>
                  {new Date(item.created_at).toLocaleDateString('pt-BR')} • {BRL.format(Number(item.total_price || 0))}
                </Text>

                <View style={styles.itemsWrap}>
                  {(item.order_items || []).slice(0, 2).map((orderItem) => (
                    <Text key={String(orderItem.id)} style={styles.itemLine} numberOfLines={1}>
                      • {orderItem.product_name} x{orderItem.quantity}
                    </Text>
                  ))}
                </View>

                <View style={styles.statusButtonsWrap}>
                  {(['pending', 'paid', 'shipped', 'delivered', 'cancelled'] as Status[]).map((status) => (
                    <Pressable
                      key={status}
                      style={[
                        styles.statusBtn,
                        item.status === status && { borderColor: STATUS_COLOR[status], backgroundColor: '#252540' },
                      ]}
                      onPress={() => updateStatus(item.id, item.status, status)}
                    >
                      <Text
                        style={[
                          styles.statusBtnText,
                          item.status === status && { color: STATUS_COLOR[status] },
                        ]}
                      >
                        {STATUS_LABEL[status]}
                      </Text>
                    </Pressable>
                  ))}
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
  container: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  title: { color: C.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: C.muted, fontSize: 12, marginTop: 6, marginBottom: 6 },
  filtersWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 6 },
  filterChip: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#252540',
  },
  filterChipActive: { borderColor: C.primary, backgroundColor: 'rgba(217,70,239,0.15)' },
  filterChipText: { color: C.muted, fontSize: 12, fontWeight: '700' },
  filterChipTextActive: { color: C.primary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingBottom: 12, gap: 10 },
  empty: { color: C.muted, textAlign: 'center', marginTop: 30 },
  card: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 12,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderId: { color: C.text, fontSize: 15, fontWeight: '800' },
  statusLabel: { fontSize: 12, fontWeight: '800' },
  meta: { color: C.muted, fontSize: 12, marginTop: 6 },
  itemsWrap: { marginTop: 6, marginBottom: 6 },
  itemLine: { color: C.text, fontSize: 12 },
  statusButtonsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  statusBtn: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  statusBtnText: { color: C.muted, fontSize: 11, fontWeight: '700' },
});
