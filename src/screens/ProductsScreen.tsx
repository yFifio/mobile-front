import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ProductsStackParamList } from '../types/navigation';
import { useProducts, useCategories } from '../hooks/useProducts';
import { useCart } from '../hooks/useCart';
import type { Product } from '../types';

type Props = NativeStackScreenProps<ProductsStackParamList, 'Products'>;

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  primary: '#d946ef',
  accent: '#22d3ee',
  text: '#f5f5f5',
  muted: '#9ca3af',
  danger: '#ef4444',
  card: '#252540',
  green: '#22c55e',
};

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// ─── Tela ─────────────────────────────────────────────────────────────────────

export const ProductsScreen = ({ route, navigation }: Props) => {
  const initialTab = (route.params as { tab?: 'digital' | 'physical' } | undefined)?.tab ?? 'digital';

  const [activeTab, setActiveTab] = useState<'digital' | 'physical'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [addingProductId, setAddingProductId] = useState<number | null>(null);

  const { data: products, isLoading, error, refetch } = useProducts(activeTab);
  const { data: categories } = useCategories();

  useFocusEffect(
    React.useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const addItem = useCart((state) => state.addItem);

  // Categorias de livro vindas dos produtos e da API, sem duplicatas
  const bookCategories = useMemo(() => {
    const fromApi = categories.map((c) => c.name);
    const fromProducts = products
      .map((p) => p.book_category?.trim())
      .filter((c): c is string => Boolean(c));
    return Array.from(new Set([...fromApi, ...fromProducts]));
  }, [categories, products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategory === 'all' || p.book_category === selectedCategory;
      const matchSearch =
        !searchQuery.trim() || p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleTabChange = (tab: 'digital' | 'physical') => {
    setActiveTab(tab);
    setSelectedCategory('all');
    setSearchQuery('');
  };

  const handleAddToCart = (product: Product) => {
    if (addingProductId === product.id) return;
    setAddingProductId(product.id);
    setTimeout(() => {
      addItem(product);
      setAddingProductId(null);
    }, 180);
  };

  // ─── Render item de produto ────────────────────────────────────────────────

  const renderProduct = ({ item }: { item: Product }) => {
    const discount = item.discount_percent ?? 0;
    const finalPrice = item.price * (1 - discount / 100);
    const isAdding = addingProductId === item.id;

    return (
      <View style={styles.productWrapper}>
        <View style={styles.productCard}>
          <Pressable onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}>
            {/* Imagem */}
            {item.image_url ? (
              <Image source={{ uri: item.image_url }} style={styles.productImage} resizeMode="cover" />
            ) : (
              <View style={styles.productImagePlaceholder}>
                <MaterialCommunityIcons
                  name={item.category === 'digital' ? 'cellphone' : 'package-variant-closed'}
                  size={34}
                  color={C.muted}
                />
              </View>
            )}

            {/* Badges */}
            {discount > 0 ? (
              <View style={styles.discountBadge}>
                <Text style={styles.discountBadgeText}>-{discount}%</Text>
              </View>
            ) : null}
            {item.is_featured ? (
              <View style={styles.starBadge}>
                <Text style={{ fontSize: 10 }}>⭐</Text>
              </View>
            ) : null}

            {/* Info */}
            <View style={styles.productInfo}>
              <View style={styles.productTop}>
                <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                <Text
                  style={[styles.bookCategory, !item.book_category && styles.bookCategoryHidden]}
                  numberOfLines={1}
                >
                  {item.book_category || 'Categoria'}
                </Text>
              </View>
              <View style={styles.priceRow}>
                <Text style={styles.finalPrice}>{BRL.format(finalPrice)}</Text>
                {discount > 0 ? (
                  <Text style={styles.originalPrice}>{BRL.format(item.price)}</Text>
                ) : null}
              </View>
            </View>
          </Pressable>

          {/* Botão */}
          <Pressable
            style={[styles.addBtn, isAdding && styles.addBtnAdding]}
            onPress={() => handleAddToCart(item)}
            disabled={isAdding}
          >
            {isAdding ? (
              <View style={styles.addBtnLoadingRow}>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={styles.addBtnText}>Adicionando...</Text>
              </View>
            ) : (
              <Text style={styles.addBtnText}>+ Carrinho</Text>
            )}
          </Pressable>
        </View>
      </View>
    );
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>

        {/* Cabeçalho */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Produtos</Text>
            {!isLoading ? (
              <Text style={styles.headerSub}>
                {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Busca */}
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar produtos..."
            placeholderTextColor={C.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')}>
              <Text style={styles.clearBtn}>✕</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Tabs Digital / Físico */}
        <View style={styles.tabs}>
          {(['digital', 'physical'] as const).map((tab) => (
            <Pressable
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => handleTabChange(tab)}
            >
              <View style={styles.tabContent}>
                <MaterialCommunityIcons
                  name={tab === 'digital' ? 'cellphone' : 'package-variant-closed'}
                  size={16}
                  color={activeTab === tab ? '#fff' : C.muted}
                />
                <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                  {tab === 'digital' ? 'Digitais' : 'Físicos'}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Filtro de categoria de livro */}
        {bookCategories.length > 0 ? (
          <View style={styles.chipRow}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipContent}
            >
              {['all', ...bookCategories].map((cat) => (
                <Pressable
                  key={cat}
                  style={[styles.chip, selectedCategory === cat && styles.chipActive]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={[styles.chipText, selectedCategory === cat && styles.chipTextActive]}
                  >
                    {cat === 'all' ? 'Todas' : cat}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* Erro */}
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error.message}</Text>
            <Pressable onPress={refetch} style={styles.retryBtn}>
              <Text style={styles.retryText}>Tentar novamente</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Lista de produtos */}
        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator color={C.primary} size="large" />
            <Text style={styles.loadingText}>Carregando produtos...</Text>
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.center}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyTitle}>Nenhum produto encontrado</Text>
            <Text style={styles.emptySub}>Tente outra busca ou categoria</Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={renderProduct}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

// ─── Estilos ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  container: { flex: 1, backgroundColor: C.bg },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    paddingBottom: 6,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: C.text },
  headerSub: { fontSize: 12, color: C.muted, marginTop: 4 },

  // Search
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: C.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  searchIcon: { fontSize: 15, marginRight: 8 },
  searchInput: { flex: 1, color: C.text, fontSize: 14 },
  clearBtn: { color: C.muted, fontSize: 16, paddingHorizontal: 4 },

  // Tabs
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: C.surface,
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: C.border,
    gap: 8,
  },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  tabContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  tabActive: { backgroundColor: C.primary },
  tabText: { fontSize: 13, fontWeight: '600', color: C.muted },
  tabTextActive: { color: '#fff' },

  // Chips
  chipRow: { height: 48, marginBottom: 8, justifyContent: 'center' },
  chipContent: { paddingHorizontal: 16, gap: 8, alignItems: 'center', flexGrow: 1 },
  chip: {
    paddingHorizontal: 12,
    height: 36,
    backgroundColor: C.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { color: C.muted, fontSize: 13, lineHeight: 16, includeFontPadding: false },
  chipTextActive: { color: '#fff', fontWeight: '600' },

  // Error
  errorBox: { alignItems: 'center', padding: 12 },
  errorText: { color: C.danger, fontSize: 13, textAlign: 'center' },
  retryBtn: { marginTop: 6, paddingHorizontal: 20, paddingVertical: 14, backgroundColor: C.surface, borderRadius: 8 },
  retryText: { color: C.primary, fontWeight: '600' },

  // Center states
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingText: { color: C.muted, fontSize: 14 },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { color: C.text, fontSize: 16, fontWeight: '700' },
  emptySub: { color: C.muted, fontSize: 13 },

  // Product grid
  listContent: { paddingHorizontal: 16, paddingTop: 0, paddingBottom: 24, gap: 12 },
  row: { justifyContent: 'space-between', marginBottom: 0 },
  productWrapper: { width: '48%' },
  productCard: {
    backgroundColor: C.card,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: 'column',
    height: 300,
  },
  productImage: { width: '100%', height: 130 },
  productImagePlaceholder: {
    width: '100%',
    height: 130,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: C.danger,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  discountBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  starBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  productInfo: { padding: 10, height: 84, justifyContent: 'space-between' },
  productTop: { minHeight: 34, justifyContent: 'flex-start' },
  productName: { fontSize: 12, fontWeight: '600', color: C.text, lineHeight: 16, minHeight: 16 },
  bookCategory: { fontSize: 10, color: C.muted, marginTop: 4, minHeight: 14 },
  bookCategoryHidden: { opacity: 0 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 20 },
  finalPrice: { fontSize: 13, fontWeight: '700', color: C.primary },
  originalPrice: { fontSize: 11, color: C.muted, textDecorationLine: 'line-through' },
  addBtn: {
    backgroundColor: C.primary,
    marginHorizontal: 10,
    marginBottom: 10,
    marginTop: 6,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    minHeight: 36,
  },
  addBtnAdding: { opacity: 0.82 },
  addBtnLoadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
});
