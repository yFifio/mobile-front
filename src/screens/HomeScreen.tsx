import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, View, Image } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { api, type ProductItem } from '../lib/api';
import { useCart } from '../hooks/useCart';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const COLORS = {
  background: '#f8f9fa',
  foreground: '#1a1a1a',
  border: '#e5e7eb',
  primary: '#2563eb',
  primaryLight: '#dbeafe',
  secondary: '#059669',
  accent: '#dc2626',
  muted: '#6b7280',
  card: '#ffffff',
};

export const HomeScreen = ({ navigation }: Props) => {
  const [featuredProducts, setFeaturedProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  const addItem = useCart((state) => state.addItem);
  const getTotalItems = useCart((state) => state.getTotalItems);

  const testConnection = useCallback(async () => {
    setLoading(true);
    try {
      await api.getHealth();
      const response = await api.listProducts();
      const featured = (response.data || []).filter((p) => p.is_featured);
      setFeaturedProducts(featured.slice(0, 6));
    } catch (error) {
      setFeaturedProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    testConnection();
  }, [testConnection]);

  const handleAddToCart = (product: ProductItem) => {
    addItem(product as any);
  };

  const handleViewProducts = () => {
    navigation.getParent()?.navigate('ProductsTab' as never);
  };

  const handleViewCart = () => {
    navigation.getParent()?.navigate('CartTab' as never);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Colorir & Brincar</Text>
          <Text style={styles.headerSubtitle}>Compre com confiança</Text>
        </View>
        <Pressable
          style={styles.cartBadge}
          onPress={handleViewCart}
        >
          <Text style={styles.cartIcon}>🛒</Text>
          {getTotalItems() > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{getTotalItems()}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Search Bar */}
      <Pressable
        style={styles.searchBar}
        onPress={handleViewProducts}
      >
        <Text style={styles.searchIcon}>🔍</Text>
        <Text style={styles.searchPlaceholder}>Buscar produtos...</Text>
      </Pressable>

      {/* Banner Categories */}
      <View style={styles.categoriesContainer}>
        <Pressable 
          style={[styles.categoryBanner, styles.categoryDigital]}
          onPress={handleViewProducts}
        >
          <Text style={styles.categoryEmoji}>📱</Text>
          <Text style={styles.categoryTitle}>E-books & Digitais</Text>
          <Text style={styles.categoryCount}>50+ produtos</Text>
        </Pressable>
        <Pressable 
          style={[styles.categoryBanner, styles.categoryPhysical]}
          onPress={handleViewProducts}
        >
          <Text style={styles.categoryEmoji}>📦</Text>
          <Text style={styles.categoryTitle}>Produtos Físicos</Text>
          <Text style={styles.categoryCount}>30+ produtos</Text>
        </Pressable>
      </View>

      {/* Featured Section */}
      {!loading && featuredProducts.length > 0 && (
        <View style={styles.featuredSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>⭐ Em Destaque</Text>
            <Pressable onPress={handleViewProducts}>
              <Text style={styles.seeAllText}>Ver Tudo →</Text>
            </Pressable>
          </View>

          <FlatList
            horizontal
            scrollEnabled={false}
            data={featuredProducts.slice(0, 3)}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.featuredList}
            renderItem={({ item }) => (
              <Pressable
                style={styles.featuredCard}
                onPress={() => handleAddToCart(item)}
              >
                {item.image_url ? (
                  <Image
                    source={{ uri: item.image_url }}
                    style={styles.featuredImage}
                  />
                ) : (
                  <View style={styles.placeholderImage}>
                    <Text style={styles.placeholderText}>
                      {item.category === 'digital' ? '📱' : '📦'}
                    </Text>
                  </View>
                )}
                {item.discount_percent ? (
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>-{item.discount_percent}%</Text>
                  </View>
                ) : null}
                <View style={styles.featuredCardContent}>
                  <Text style={styles.featuredCardName} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={styles.featuredCardPrice}>
                    R$ {Number(item.price || 0).toFixed(2)}
                  </Text>
                </View>
              </Pressable>
            )}
          />
        </View>
      )}

      {/* New Arrivals Section */}
      <View style={styles.newArrivalsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🆕 Novidades</Text>
          <Pressable onPress={handleViewProducts}>
            <Text style={styles.seeAllText}>Ver Tudo →</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        ) : (
          <FlatList
            horizontal
            scrollEnabled={false}
            data={featuredProducts.slice(3, 6)}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.featuredList}
            renderItem={({ item }) => (
              <Pressable
                style={styles.featuredCard}
                onPress={() => handleAddToCart(item)}
              >
                {item.image_url ? (
                  <Image
                    source={{ uri: item.image_url }}
                    style={styles.featuredImage}
                  />
                ) : (
                  <View style={styles.placeholderImage}>
                    <Text style={styles.placeholderText}>
                      {item.category === 'digital' ? '📱' : '📦'}
                    </Text>
                  </View>
                )}
                {item.discount_percent ? (
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>-{item.discount_percent}%</Text>
                  </View>
                ) : null}
                <View style={styles.featuredCardContent}>
                  <Text style={styles.featuredCardName} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={styles.featuredCardPrice}>
                    R$ {Number(item.price || 0).toFixed(2)}
                  </Text>
                </View>
              </Pressable>
            )}
          />
        )}
      </View>

      {/* CTA Section */}
      <View style={styles.ctaSection}>
        <Text style={styles.ctaTitle}>Não encontrou o que procura?</Text>
        <Pressable
          style={styles.ctaButton}
          onPress={handleViewProducts}
        >
          <Text style={styles.ctaButtonText}>Explorar Catálogo Completo</Text>
        </Pressable>
      </View>

      {/* Footer Space */}
      <View style={styles.footer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.foreground,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  cartBadge: {
    position: 'relative',
  },
  cartIcon: {
    fontSize: 32,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: COLORS.accent,
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchPlaceholder: {
    color: COLORS.muted,
    fontSize: 14,
  },
  categoriesContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 20,
  },
  categoryBanner: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 110,
  },
  categoryDigital: {
    backgroundColor: '#dbeafe',
  },
  categoryPhysical: {
    backgroundColor: '#dcfce7',
  },
  categoryEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.foreground,
    textAlign: 'center',
  },
  categoryCount: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },
  featuredSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  newArrivalsSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.foreground,
  },
  seeAllText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  featuredList: {
    gap: 12,
  },
  featuredCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    width: 160,
    height: 240,
  },
  featuredImage: {
    width: '100%',
    height: 140,
    backgroundColor: '#f0f0f0',
  },
  placeholderImage: {
    width: '100%',
    height: 140,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 48,
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  discountText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  featuredCardContent: {
    padding: 12,
  },
  featuredCardName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.foreground,
    lineHeight: 16,
  },
  featuredCardPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 8,
  },
  loaderContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  ctaSection: {
    marginHorizontal: 16,
    marginBottom: 24,
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.foreground,
    marginBottom: 12,
    textAlign: 'center',
  },
  ctaButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  ctaButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    height: 20,
  },
});

