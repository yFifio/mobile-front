import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../types/navigation';
import { useAllProducts, useCategories } from '../hooks/useProducts';
import { useCart } from '../hooks/useCart';
import type { Product } from '../types';

type Props = NativeStackScreenProps<HomeStackParamList, 'Home'>;

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  primary: '#d946ef',
  primaryDim: 'rgba(217,70,239,0.15)',
  accent: '#22d3ee',
  accentDim: 'rgba(34,211,238,0.15)',
  text: '#f5f5f5',
  muted: '#9ca3af',
  danger: '#ef4444',
  card: '#252540',
  green: '#22c55e',
  greenDim: 'rgba(34,197,94,0.15)',
};

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// ─── Sub-componentes ──────────────────────────────────────────────────────────

const ProductCard = ({
  item,
  onView,
  onAdd,
  isAdding,
}: {
  item: Product;
  onView: (p: Product) => void;
  onAdd: (p: Product) => void;
  isAdding: boolean;
}) => {
  const finalPrice = item.discount_percent
    ? item.price * (1 - item.discount_percent / 100)
    : item.price;

  return (
    <View style={styles.card}>
      <Pressable onPress={() => onView(item)}>
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={styles.cardImage} resizeMode="cover" />
        ) : (
          <View style={styles.cardImagePlaceholder}>
            <MaterialCommunityIcons
              name={item.category === 'digital' ? 'cellphone' : 'package-variant-closed'}
              size={36}
              color={C.muted}
            />
          </View>
        )}

        {item.discount_percent ? (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{item.discount_percent}%</Text>
          </View>
        ) : null}

        {item.is_featured ? (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredBadgeText}>⭐</Text>
          </View>
        ) : null}
      </Pressable>

      <View style={styles.cardBody}>
        <Text style={styles.cardName} numberOfLines={2}>{item.name}</Text>
        <View style={styles.cardPriceRow}>
          <Text style={styles.cardPrice}>{BRL.format(finalPrice)}</Text>
          {item.discount_percent ? (
            <Text style={styles.cardOriginalPrice}>{BRL.format(item.price)}</Text>
          ) : null}
        </View>
      </View>

      <Pressable
        style={[styles.cardAction, isAdding && styles.cardActionAdding]}
        onPress={() => onAdd(item)}
        disabled={isAdding}
      >
        {isAdding ? (
          <View style={styles.cardActionLoading}>
            <ActivityIndicator size="small" color="#fff" />
            <Text numberOfLines={1} style={[styles.cardActionText, styles.cardActionLoadingText]}>
              Adicionando
            </Text>
          </View>
        ) : (
          <Text style={styles.cardActionText}>Adicionar</Text>
        )}
      </Pressable>
    </View>
  );
};

// ─── Tela ─────────────────────────────────────────────────────────────────────

export const HomeScreen = ({ navigation }: Props) => {
  const { digital, physical, featured, isLoading, refetch } = useAllProducts();
  const { data: categories, refetch: refetchCategories } = useCategories();

  useFocusEffect(
    React.useCallback(() => {
      refetch();
      refetchCategories();
    }, [refetch, refetchCategories]),
  );

  const addItem = useCart((state) => state.addItem);
  const [addingProductId, setAddingProductId] = useState<number | null>(null);

  const handleAddToCart = (product: Product) => {
    if (addingProductId === product.id) return;
    setAddingProductId(product.id);
    setTimeout(() => {
      addItem(product);
      setAddingProductId(null);
    }, 180);
  };

  const openProduct = (product: Product) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (navigation.getParent() as any)?.navigate('ProductsTab', {
      screen: 'ProductDetail',
      params: { productId: product.id },
    });
  };

  const goToProducts = (tab?: 'digital' | 'physical') => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (navigation.getParent() as any)?.navigate('ProductsTab', { tab });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

        {/* ── Header ──────────────────────────────────────────────────── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Colorir & Brincar</Text>
            <Text style={styles.headerSubtitle}>Livros para colorir e muito mais</Text>
          </View>
        </View>

        {/* ── Barra de busca (atalho para ProductsScreen) ─────────────── */}
        <Pressable style={styles.searchBar} onPress={() => goToProducts()}>
          <Text style={styles.searchIcon}>🔍</Text>
          <Text style={styles.searchPlaceholder}>Buscar produtos...</Text>
        </Pressable>

        {/* ── Banners de categoria com contagens reais ─────────────────── */}
        <View style={styles.banners}>
          <Pressable
            style={[styles.banner, { backgroundColor: C.primaryDim, borderColor: C.primary }]}
            onPress={() => goToProducts('digital')}
          >
            <MaterialCommunityIcons name="cellphone" size={28} color={C.text} style={styles.bannerIcon} />
            <Text style={styles.bannerTitle}>Digitais</Text>
            <Text style={styles.bannerCount}>
              {isLoading ? '...' : `${digital.length} produto${digital.length !== 1 ? 's' : ''}`}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.banner, { backgroundColor: C.accentDim, borderColor: C.accent }]}
            onPress={() => goToProducts('physical')}
          >
            <MaterialCommunityIcons name="package-variant-closed" size={28} color={C.text} style={styles.bannerIcon} />
            <Text style={styles.bannerTitle}>Físicos</Text>
            <Text style={styles.bannerCount}>
              {isLoading ? '...' : `${physical.length} produto${physical.length !== 1 ? 's' : ''}`}
            </Text>
          </Pressable>
        </View>

        {/* ── Categorias de livro ──────────────────────────────────────── */}
        {categories.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🏷️ Categorias</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {categories.map((cat) => (
                  <Pressable
                    key={cat.id}
                    style={styles.chip}
                    onPress={() => goToProducts()}
                  >
                    <Text
                      allowFontScaling={false}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={styles.chipText}
                    >
                      {cat.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* ── Em Destaque ──────────────────────────────────────────────── */}
        {isLoading ? (
          <View style={styles.loader}>
            <ActivityIndicator color={C.primary} />
            <Text style={styles.loaderText}>Carregando produtos...</Text>
          </View>
        ) : featured.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>⭐ Em Destaque</Text>
              <Pressable onPress={() => goToProducts()}>
                <Text style={styles.seeAll}>Ver tudo →</Text>
              </Pressable>
            </View>
            <FlatList
              horizontal
              data={featured}
              keyExtractor={(item) => `featured-${item.id}`}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hList}
              renderItem={({ item }) => (
                <ProductCard
                  item={item}
                  onView={openProduct}
                  onAdd={handleAddToCart}
                  isAdding={addingProductId === item.id}
                />
              )}
            />
          </View>
        ) : null}

        {/* ── Digitais recentes ────────────────────────────────────────── */}
        {!isLoading && digital.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleWithIcon}>
                <MaterialCommunityIcons name="cellphone" size={16} color={C.text} />
                <Text style={styles.sectionTitle}>Digitais</Text>
              </View>
              <Pressable onPress={() => goToProducts('digital')}>
                <Text style={styles.seeAll}>Ver tudo →</Text>
              </Pressable>
            </View>
            <FlatList
              horizontal
              data={digital.slice(0, 8)}
              keyExtractor={(item) => `digital-${item.id}`}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hList}
              renderItem={({ item }) => (
                <ProductCard
                  item={item}
                  onView={openProduct}
                  onAdd={handleAddToCart}
                  isAdding={addingProductId === item.id}
                />
              )}
            />
          </View>
        )}

        {/* ── Físicos recentes ─────────────────────────────────────────── */}
        {!isLoading && physical.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleWithIcon}>
                <MaterialCommunityIcons name="package-variant-closed" size={16} color={C.text} />
                <Text style={styles.sectionTitle}>Físicos</Text>
              </View>
              <Pressable onPress={() => goToProducts('physical')}>
                <Text style={styles.seeAll}>Ver tudo →</Text>
              </Pressable>
            </View>
            <FlatList
              horizontal
              data={physical.slice(0, 8)}
              keyExtractor={(item) => `physical-${item.id}`}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hList}
              renderItem={({ item }) => (
                <ProductCard
                  item={item}
                  onView={openProduct}
                  onAdd={handleAddToCart}
                  isAdding={addingProductId === item.id}
                />
              )}
            />
          </View>
        )}

        {/* ── CTA ──────────────────────────────────────────────────────── */}
        <Pressable style={styles.cta} onPress={() => goToProducts()}>
          <Text style={styles.ctaText}>🛍️  Ver Catálogo Completo</Text>
        </Pressable>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

// ─── Estilos ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg },
  container: { flex: 1, backgroundColor: C.bg },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: C.text },
  headerSubtitle: { fontSize: 12, color: C.muted, marginTop: 6 },

  // Search
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
    marginVertical: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: C.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchPlaceholder: { color: C.muted, fontSize: 14 },

  // Banners
  banners: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 10 },
  banner: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
    minHeight: 110,
    justifyContent: 'center',
  },
  bannerIcon: { marginBottom: 6 },
  bannerTitle: { fontSize: 14, fontWeight: '700', color: C.text },
  bannerCount: { fontSize: 11, color: C.muted, marginTop: 6 },

  // Sections
  section: { paddingHorizontal: 16, marginTop: 10 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitleWithIcon: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: C.text },
  seeAll: { fontSize: 13, color: C.primary, fontWeight: '600' },
  hList: { gap: 10 },

  // Chips de categoria
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    minHeight: 36,
    paddingVertical: 8,
    backgroundColor: C.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: 'center',
  },
  chipText: { color: C.text, fontSize: 13, lineHeight: 16, includeFontPadding: false },

  // Loader
  loader: { alignItems: 'center', paddingVertical: 40, gap: 10 },
  loaderText: { color: C.muted, fontSize: 14 },

  // Cards
  card: {
    width: 150,
    backgroundColor: C.card,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
  },
  cardImage: { width: '100%', height: 130 },
  cardImagePlaceholder: {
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
  discountText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  featuredBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  featuredBadgeText: { fontSize: 10 },
  cardBody: { padding: 10 },
  cardName: { fontSize: 12, fontWeight: '600', color: C.text, lineHeight: 16 },
  cardPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  cardPrice: { fontSize: 13, fontWeight: '700', color: C.primary },
  cardOriginalPrice: {
    fontSize: 11,
    color: C.muted,
    textDecorationLine: 'line-through',
  },
  cardAction: {
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    backgroundColor: C.primary,
    minHeight: 40,
  },
  cardActionAdding: { opacity: 0.82 },
  cardActionLoading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%' },
  cardActionText: { color: '#fff', fontWeight: '800', fontSize: 12, textAlign: 'center' },
  cardActionLoadingText: { flexShrink: 1 },

  // CTA
  cta: {
    marginHorizontal: 8,
    marginTop: 10,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  ctaText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

