import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CartStackParamList } from '../types/navigation';
import { apiRequest } from '../lib/api';

type Props = NativeStackScreenProps<CartStackParamList, 'OrderSuccess'>;

type PaymentStatusResponse = {
  order_status?: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  latest_webhook?: {
    mercado_pago_status?: string;
    mercado_pago_id?: string;
    payer_email?: string;
    amount?: number;
  };
};

const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  primary: '#d946ef',
  text: '#f5f5f5',
  muted: '#9ca3af',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
};

export const OrderSuccessScreen = ({ route, navigation }: Props) => {
  const { orderId } = route.params;
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [status, setStatus] = useState<PaymentStatusResponse | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      await apiRequest(`/orders/${orderId}/sync-payment`).catch(() => null);
      const data = await apiRequest<PaymentStatusResponse>(`/orders/${orderId}/payment-status`);
      setStatus(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const ui = useMemo(() => {
    const mpStatus = status?.latest_webhook?.mercado_pago_status;
    const orderStatus = status?.order_status;

    if (mpStatus === 'approved' || orderStatus === 'paid' || orderStatus === 'delivered') {
      return { icon: '✅', title: 'Pedido confirmado', text: 'Pagamento aprovado e pedido processado.', color: C.success };
    }
    if (mpStatus === 'pending' || orderStatus === 'pending') {
      return { icon: '⏳', title: 'Pagamento em análise', text: 'Seu pedido foi criado e está aguardando confirmação.', color: C.warning };
    }
    return { icon: '❌', title: 'Status indisponível', text: 'Não foi possível confirmar o status do pagamento.', color: C.danger };
  }, [status]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={C.primary} />
            <Text style={styles.subtle}>Buscando status do pedido...</Text>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={[styles.icon, { color: ui.color }]}>{ui.icon}</Text>
            <Text style={styles.title}>{ui.title}</Text>
            <Text style={styles.subtitle}>{ui.text}</Text>

            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>Pedido</Text>
              <Text style={styles.metaValue}>#{orderId}</Text>
              <Text style={styles.metaSmall}>Status interno: {status?.order_status || 'indefinido'}</Text>
            </View>

            <Pressable
              style={[styles.btnSecondary, refreshing && styles.disabled]}
              onPress={() => {
                setRefreshing(true);
                fetchStatus();
              }}
              disabled={refreshing}
            >
              <Text style={styles.btnSecondaryText}>{refreshing ? 'Atualizando...' : 'Atualizar Status'}</Text>
            </Pressable>

            <View style={styles.row}>
              <Pressable style={styles.btnPrimary} onPress={() => navigation.navigate('Cart')}>
                <Text style={styles.btnPrimaryText}>Voltar ao Carrinho</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  container: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 16, paddingVertical: 12, justifyContent: 'center' },
  center: { alignItems: 'center', gap: 10 },
  subtle: { color: C.muted },
  card: {
    backgroundColor: C.surface,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
  },
  icon: { fontSize: 42, marginBottom: 8 },
  title: { color: C.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: C.muted, fontSize: 14, textAlign: 'center', marginTop: 8, marginBottom: 14 },
  metaBox: {
    width: '100%',
    backgroundColor: '#252540',
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  metaLabel: { color: C.muted, fontSize: 12 },
  metaValue: { color: C.text, fontSize: 18, fontWeight: '800', marginTop: 2 },
  metaSmall: { color: C.muted, fontSize: 12, marginTop: 4 },
  btnSecondary: {
    width: '100%',
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#252540',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  btnSecondaryText: { color: C.text, fontWeight: '700' },
  row: { width: '100%', flexDirection: 'row', gap: 8 },
  btnPrimary: {
    flex: 1,
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnPrimaryText: { color: '#fff', fontWeight: '800' },
  disabled: { opacity: 0.6 },
});
