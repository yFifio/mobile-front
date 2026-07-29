import React, { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OrdersStackParamList } from '../types/navigation';
import { apiRequest } from '../lib/api';
import { useAuth } from '../hooks/useAuth';

type Props = NativeStackScreenProps<OrdersStackParamList, 'MyDownloads'>;

type DownloadItem = {
  id: string;
  orderId: number;
  productName: string;
  token: string;
};

type ApiOrderItem = {
  id: number | string;
  product_name: string;
  product_id: number | string | null;
  products?: { category?: 'digital' | 'physical' | null } | null;
};

type ApiOrder = {
  id: number | string;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  order_items: ApiOrderItem[];
};

const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
  success: '#22c55e',
};

export const MyDownloadsScreen = (_props: Props) => {
  const { user } = useAuth();
  const [items, setItems] = useState<DownloadItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const canDownloadStatuses = useMemo(() => new Set(['paid', 'delivered']), []);

  const loadDownloads = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await apiRequest<ApiOrder[] | { data?: ApiOrder[]; rows?: ApiOrder[] }>(`/orders?userId=${user.id}`);
      const list = Array.isArray(data) ? data : data.data || data.rows || [];

      const mapped: DownloadItem[] = [];
      for (const order of list) {
        if (!canDownloadStatuses.has(order.status)) continue;
        for (const item of order.order_items || []) {
          if (item.products?.category !== 'digital' || item.product_id == null) continue;
          mapped.push({
            id: `${order.id}_${item.id}`,
            orderId: Number(order.id),
            productName: item.product_name,
            token: `sim_${order.id}_${item.product_id}_${encodeURIComponent(item.product_name)}`,
          });
        }
      }
      setItems(mapped);
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao carregar downloads.');
    } finally {
      setLoading(false);
    }
  }, [canDownloadStatuses, user]);

  React.useEffect(() => {
    loadDownloads();
  }, [loadDownloads]);

  const handleDownload = async (download: DownloadItem) => {
    setDownloadingId(download.id);
    try {
      const result = await apiRequest<{ url?: string; fileName?: string; error?: string }>('/downloads/request', {
        method: 'POST',
        body: JSON.stringify({ token: download.token }),
      });

      if (!result.url) {
        throw new Error(result.error || 'URL de download não retornada.');
      }

      const canOpen = await Linking.canOpenURL(result.url);
      if (!canOpen) {
        Alert.alert('Download pronto', `Arquivo disponível: ${result.fileName || download.productName}`);
        return;
      }

      await Linking.openURL(result.url);
      Alert.alert('Download iniciado', result.fileName || download.productName);
    } catch (error) {
      Alert.alert('Erro no download', error instanceof Error ? error.message : 'Falha ao baixar.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Meus Downloads</Text>
          <Text style={styles.subtitle}>{loading ? 'Carregando...' : `${items.length} arquivo(s)`}</Text>
        </View>

        {items.length === 0 && !loading ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📥</Text>
            <Text style={styles.emptyTitle}>Nenhum download disponível</Text>
            <Text style={styles.emptyText}>Os arquivos digitais pagos aparecerão aqui.</Text>
            <Pressable style={styles.reloadBtn} onPress={loadDownloads}>
              <Text style={styles.reloadText}>Atualizar</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.rowBetween}>
                  <Text style={styles.productName} numberOfLines={2}>{item.productName}</Text>
                  <Text style={styles.badge}>Pedido #{item.orderId}</Text>
                </View>
                <Pressable
                  style={[styles.downloadBtn, downloadingId === item.id && styles.disabled]}
                  onPress={() => handleDownload(item)}
                  disabled={downloadingId === item.id}
                >
                  <Text style={styles.downloadText}>
                    {downloadingId === item.id ? 'Baixando...' : 'Baixar arquivo'}
                  </Text>
                </Pressable>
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
  header: { paddingHorizontal: 16, paddingVertical: 14 },
  title: { color: C.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: C.muted, fontSize: 12, marginTop: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  emptyIcon: { fontSize: 46, marginBottom: 6 },
  emptyTitle: { color: C.text, fontSize: 16, fontWeight: '700' },
  emptyText: { color: C.muted, fontSize: 13, textAlign: 'center', marginTop: 10, marginBottom: 6 },
  reloadBtn: { backgroundColor: C.primary, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 },
  reloadText: { color: '#fff', fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, gap: 10 },
  card: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  productName: { color: C.text, fontSize: 14, fontWeight: '700', flex: 1 },
  badge: { color: C.success, fontSize: 11, fontWeight: '700' },
  downloadBtn: {
    marginTop: 6,
    backgroundColor: C.primary,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  downloadText: { color: '#fff', fontWeight: '700' },
  disabled: { opacity: 0.6 },
});
