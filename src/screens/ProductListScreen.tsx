import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdminStackParamList } from '../types/navigation';
import { apiRequest } from '../lib/api';
import type { Product } from '../types';

type Props = NativeStackScreenProps<AdminStackParamList, 'AdminProductList'>;

type ProductResponse =
  | Product[]
  | {
      data?: Product[];
      rows?: Product[];
      total?: number;
      page?: number;
      totalPages?: number;
    };

const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
  danger: '#ef4444',
  success: '#22c55e',
};

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const ProductListScreen = ({ navigation, route }: Props) => {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<ProductResponse>('/products?page=1&limit=200');
      const list = Array.isArray(res) ? res : (res.data || res.rows || []);
      setProducts(list);
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao carregar produtos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchProducts);
    return unsubscribe;
  }, [fetchProducts, navigation]);

  // Recarrega quando volta do formulário
  useEffect(() => {
    if (route && route.params && route.params.refreshTimestamp) {
      fetchProducts();
    }
  }, [route, fetchProducts]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter((p) => {
      return (
        p.name.toLowerCase().includes(query) ||
        (p.book_category || '').toLowerCase().includes(query) ||
        (p.category || '').toLowerCase().includes(query)
      );
    });
  }, [products, search]);

  const handleDelete = (product: Product) => {
    Alert.alert('Excluir produto', `Deseja excluir "${product.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            const result = await apiRequest<{ action?: 'deleted' | 'deactivated'; success?: boolean }>(
              `/products/${product.id}`,
              { method: 'DELETE' },
            );

            // Recarrega a lista após deletar
            await fetchProducts();

            if (result?.action === 'deactivated') {
              Alert.alert('Produto desativado', 'Este produto foi desativado por possuir vínculos.');
            }
          } catch (error) {
            Alert.alert('Erro', error instanceof Error ? error.message : 'Não foi possível excluir produto.');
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
            <Text style={styles.title}>Produtos</Text>
            <Text style={styles.subtitle}>{filtered.length} produto(s)</Text>
          </View>
          <Pressable style={styles.addBtn} onPress={() => navigation.navigate('AdminProductForm')}>
            <Text style={styles.addBtnText}>+ Novo</Text>
          </Pressable>
        </View>

        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nome, categoria ou tipo..."
          placeholderTextColor={C.muted}
          value={search}
          onChangeText={setSearch}
        />

        {loading ? (
          <View style={styles.center}><ActivityIndicator size="large" color={C.primary} /></View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<Text style={styles.empty}>Nenhum produto encontrado.</Text>}
            renderItem={({ item }) => {
              const active = item.is_active !== false;
              return (
                <View style={styles.card}>
                  <View style={styles.cardLeft}>
                    {item.image_url ? (
                      <Image source={{ uri: item.image_url }} style={styles.image} />
                    ) : (
                      <View style={styles.placeholder}>
                        <MaterialCommunityIcons name="package-variant-closed" size={22} color={C.muted} />
                      </View>
                    )}

                    <View style={styles.info}>
                      <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                      <Text style={styles.meta}>
                        {(item.category || 'sem tipo').toUpperCase()} • {item.book_category || 'sem categoria'}
                      </Text>
                      <Text style={styles.price}>{BRL.format(Number(item.price || 0))}</Text>
                      <View style={styles.badgesRow}>
                        <View style={[styles.badge, { borderColor: active ? C.success : C.danger }]}>
                          <Text style={[styles.badgeText, { color: active ? C.success : C.danger }]}>
                            {active ? 'ATIVO' : 'INATIVO'}
                          </Text>
                        </View>
                        {item.is_featured ? (
                          <View style={[styles.badge, { borderColor: C.primary }]}>
                            <Text style={[styles.badgeText, { color: C.primary }]}>DESTAQUE</Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                  </View>

                  <View style={styles.actions}>
                    <Pressable
                      style={styles.editBtn}
                      onPress={() => navigation.navigate('AdminProductForm', { productId: item.id })}
                    >
                      <Text style={styles.editText}>Editar</Text>
                    </Pressable>
                    <Pressable style={styles.deleteBtn} onPress={() => handleDelete(item)}>
                      <Text style={styles.deleteText}>Excluir</Text>
                    </Pressable>
                  </View>
                </View>
              );
            }}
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
  searchInput: {
    marginTop: 6,
    marginBottom: 6,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    color: C.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingTop: 8, paddingBottom: 12, gap: 10 },
  empty: { color: C.muted, textAlign: 'center', marginTop: 30 },
  card: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 12,
  },
  cardLeft: { flexDirection: 'row', gap: 10 },
  image: { width: 64, height: 64, borderRadius: 8, backgroundColor: '#252540' },
  placeholder: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: '#252540',
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  name: { color: C.text, fontSize: 14, fontWeight: '700' },
  meta: { color: C.muted, fontSize: 11, marginTop: 6 },
  price: { color: C.text, fontSize: 13, fontWeight: '700', marginTop: 10 },
  badgesRow: { flexDirection: 'row', gap: 6, marginTop: 6 },
  badge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  badgeText: { fontSize: 10, fontWeight: '700' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 6 },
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
