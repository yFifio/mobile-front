import { useCallback, useEffect, useState } from 'react';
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
import { api, type ProductItem } from '../lib/api';
import { useCart } from '../hooks/useCart';

const COLORS = {
  background: '#f8f9fa',
  foreground: '#1a1a1a',
  primary: '#2563eb',
  primaryLight: '#dbeafe',
  secondary: '#059669',
  accent: '#dc2626',
  muted: '#6b7280',
  card: '#ffffff',
  border: '#e5e7eb',
};

export const ProductsScreen = () => {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'digital' | 'physical'>('digital');
  const [searchQuery, setSearchQuery] = useState('');

  const addItem = useCart((state) => state.addItem);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await Promise.race([
        api.listProducts(),
        new Promise<never>((_, reject) => {
          setTimeout(() => {
            reject(new Error('Tempo de resposta excedido ao carregar produtos.'));
          }, 10000);
        }),
      ]);
      const allProducts = response.data || [];
      const filtered = allProducts.filter((p) => p.category === activeTab);
      setProducts(filtered);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar produtos.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddToCart = (product: ProductItem) => {
    addItem(product as any);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Todos os Produtos</Text>
        <Text style={styles.headerSubtitle}>{filteredProducts.length} itens</Text>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar..."
          placeholderTextColor={COLORS.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filters/Tabs */}
      <View style={styles.tabsContainer}>
        <Pressable
          style={[
            styles.tab,
            activeTab === 'digital' && styles.tabActive,
          ]}
          onPress={() => setActiveTab('digital')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'digital' && styles.tabTextActive,
          ]}>
            📱 E-books & Digitais
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.tab,
            activeTab === 'physical' && styles.tabActive,
          ]}
          onPress={() => setActiveTab('physical')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'physical' && styles.tabTextActive,
          ]}>
            📦 Físicos
          </Text>
        </Pressable>
      </View>

      {/* Error */}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.grid}
          contentContainerStyle={styles.gridContent}
          renderItem={({ item }) => {
            const discount = item.discount_percent || 0;


            return (
              <View style={styles.productWrapper}>
                <Pressable
                  style={styles.productCard}
                  onPress={() => handleAddToCart(item)}
                >
                  {item.image_url ? (
                    <Image
                      source={{ uri: item.image_url }}
                      style={styles.productImage}
                    />
                  ) : (
                    <View style={styles.placeholderImage}>
                      <Text style={styles.placeholderText}>
                        {item.category === 'digital' ? '📱' : '📦'}
                      </Text>
                    </View>
                  )}
                  
                  {discount > 0 && (
                    <View style={styles.discountBadge}>
                      <Text style={styles.discountBadgeText}>-{discount}%</Text>
                    </View>
                  )}

                  <View style={styles.productInfo}>
                    <Text style={styles.productName} numberOfLines={2}>
                      {item.name}
                    </Text>
                    
                    <View style={styles.priceContainer}>
                      {discount > 0 ? (
                        <>
                          <Text style={styles.originalPrice}>
                            R$ {Number(item.price || 0).toFixed(2)}
                          </Text>
                          <Text style={styles.productPrice}>
                            R$ {(Number(item.price || 0) * (1 - discount / 100)).toFixed(2)}
                          </Text>
                        </>
                      ) : (
                        <Text style={styles.productPrice}>
                          R$ {Number(item.price || 0).toFixed(2)}
                        </Text>
                      )}
                    </View>

                    <Pressable
                      style={styles.addButton}
                      onPress={() => handleAddToCart(item)}
                    >
                      <Text style={styles.addButtonIcon}>+</Text>
                      <Text style={styles.addButtonText}>Adicionar</Text>
                    </Pressable>
                  </View>
                </Pressable>
              </View>
            );
          }}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyText}>Nenhum produto encontrado</Text>
          <Text style={styles.emptySubtext}>Tente outra busca ou categoria</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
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
  searchBox: {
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
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: COLORS.foreground,
    fontSize: 14,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.muted,
  },
  tabTextActive: {
    color: COLORS.primary,
  },
  error: {
    color: COLORS.accent,
    paddingHorizontal: 16,
    paddingVertical: 8,
    textAlign: 'center',
    fontSize: 13,
  },
  gridContent: {
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  grid: {
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  productWrapper: {
    width: '48%',
    marginHorizontal: '1%',
  },
  productCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  productImage: {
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
    fontSize: 36,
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
  discountBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.foreground,
    lineHeight: 16,
  },
  priceContainer: {
    marginTop: 8,
  },
  originalPrice: {
    fontSize: 11,
    color: COLORS.muted,
    textDecorationLine: 'line-through',
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    marginHorizontal: 12,
    marginBottom: 12,
    gap: 4,
  },
  addButtonIcon: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 13,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    color: COLORS.foreground,
    fontSize: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 4,
  },
});
