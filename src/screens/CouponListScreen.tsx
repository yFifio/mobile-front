import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdminStackParamList } from '../types/navigation';
import { apiRequest } from '../lib/api';

type Props = NativeStackScreenProps<AdminStackParamList, 'AdminCoupons'>;

type Coupon = {
  id: number;
  code: string;
  discount: number;
};

type CouponResponse =
  | Coupon[]
  | {
      data?: Coupon[];
      total?: number;
      limit?: number;
      offset?: number;
    };

const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
  danger: '#ef4444',
};

export const CouponListScreen = ({ navigation }: Props) => {
  const [loading, setLoading] = useState(true);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  const fetchCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<CouponResponse>('/coupons?limit=200&offset=0');
      const list = Array.isArray(res) ? res : (res.data || []);
      setCoupons(list);
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao carregar cupons.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchCoupons);
    return unsubscribe;
  }, [fetchCoupons, navigation]);

  const deleteCoupon = (coupon: Coupon) => {
    Alert.alert('Excluir cupom', `Deseja excluir ${coupon.code}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiRequest(`/coupons/${coupon.id}`, { method: 'DELETE' });
            setCoupons((prev) => prev.filter((item) => item.id !== coupon.id));
          } catch (error) {
            Alert.alert('Erro', error instanceof Error ? error.message : 'Não foi possível excluir.');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Cupons</Text>
            <Text style={styles.subtitle}>{coupons.length} cupom(ns)</Text>
          </View>
          <Pressable style={styles.addBtn} onPress={() => navigation.navigate('AdminCouponForm')}>
            <Text style={styles.addBtnText}>+ Novo</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.center}><ActivityIndicator size="large" color={C.primary} /></View>
        ) : (
          <FlatList
            data={coupons}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<Text style={styles.empty}>Nenhum cupom cadastrado.</Text>}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardInfo}>
                  <Text style={styles.code}>{item.code}</Text>
                  <Text style={styles.discount}>{Number(item.discount)}% OFF</Text>
                </View>

                <View style={styles.actions}>
                  <Pressable
                    style={styles.editBtn}
                    onPress={() => navigation.navigate('AdminCouponForm', { couponId: item.id })}
                  >
                    <Text style={styles.editText}>Editar</Text>
                  </Pressable>
                  <Pressable style={styles.deleteBtn} onPress={() => deleteCoupon(item)}>
                    <Text style={styles.deleteText}>Excluir</Text>
                  </Pressable>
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
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: C.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: C.muted, fontSize: 12, marginTop: 6 },
  addBtn: {
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  addBtnText: { color: '#fff', fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingTop: 8, gap: 10 },
  empty: { color: C.muted, textAlign: 'center', marginTop: 30 },
  card: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardInfo: { flex: 1 },
  code: { color: C.text, fontSize: 16, fontWeight: '800' },
  discount: { color: C.muted, fontSize: 12, marginTop: 6 },
  actions: { flexDirection: 'row', gap: 8 },
  editBtn: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#252540',
  },
  editText: { color: C.text, fontWeight: '700', fontSize: 12 },
  deleteBtn: {
    borderWidth: 1,
    borderColor: C.danger,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  deleteText: { color: C.danger, fontWeight: '700', fontSize: 12 },
});
