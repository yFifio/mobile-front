import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCart } from '../hooks/useCart';
import { CartStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<CartStackParamList, 'Cart'>;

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

export const CartScreen = ({ navigation }: Props) => {
  const items = useCart((state) => state.items);
  const updateQuantity = useCart((state) => state.updateQuantity);
  const removeItem = useCart((state) => state.removeItem);
  const getTotalPrice = useCart((state) => state.getTotalPrice);
  const getTotalItems = useCart((state) => state.getTotalItems);
  const clearCart = useCart((state) => state.clearCart);

  const validItems = items.filter((item) => item?.product);

  const formatPrice = (price: number | undefined) => {
    if (price === undefined || price === null || Number.isNaN(Number(price))) {
      return 'R$ 0,00';
    }
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(Number(price));
  };

  const totalPrice = getTotalPrice();

  if (validItems.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Seu carrinho está vazio</Text>
          <Text style={styles.emptyText}>
            Adicione produtos para começar suas compras
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Seu Carrinho</Text>
        <Text style={styles.headerSubtitle}>{getTotalItems()} produto(s)</Text>
      </View>

      {/* Items List */}
      <FlatList
        data={validItems}
        keyExtractor={(item) => item.product.id.toString()}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const discount = item.product.discount_percent || 0;
          const price = Number(item.product.price) || 0;
          const unitPrice = price * (1 - discount / 100);
          const subtotal = unitPrice * item.quantity;

          return (
            <View style={styles.cartItem}>
              {item.product.image_url ? (
                <Image
                  source={{ uri: item.product.image_url }}
                  style={styles.itemImage}
                />
              ) : (
                <View style={styles.placeholderImage}>
                  <Text style={styles.placeholderText}>
                    {item.product.category === 'digital' ? '📱' : '📦'}
                  </Text>
                </View>
              )}

              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>{item.product.name}</Text>
                
                <View style={styles.priceRow}>
                  {discount > 0 ? (
                    <>
                      <Text style={styles.itemOriginalPrice}>
                        R$ {price.toFixed(2)}
                      </Text>
                      <Text style={styles.itemPrice}>{formatPrice(unitPrice)}</Text>
                    </>
                  ) : (
                    <Text style={styles.itemPrice}>{formatPrice(unitPrice)}</Text>
                  )}
                  <Text style={styles.itemSubtotal}>{formatPrice(subtotal)}</Text>
                </View>

                <View style={styles.quantityControl}>
                  <Pressable
                    style={styles.quantityButton}
                    onPress={() =>
                      updateQuantity(item.product.id, item.quantity - 1)
                    }
                  >
                    <Text style={styles.quantityButtonText}>−</Text>
                  </Pressable>
                  <Text style={styles.quantity}>{item.quantity}</Text>
                  <Pressable
                    style={styles.quantityButton}
                    onPress={() =>
                      updateQuantity(item.product.id, item.quantity + 1)
                    }
                  >
                    <Text style={styles.quantityButtonText}>+</Text>
                  </Pressable>
                  
                  <Pressable
                    style={styles.removeButton}
                    onPress={() => removeItem(item.product.id)}
                  >
                    <Text style={styles.removeIcon}>🗑️</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        }}
      />

      {/* Summary Footer */}
      <View style={styles.footer}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal ({getTotalItems()} itens)</Text>
          <Text style={styles.summaryValue}>{formatPrice(totalPrice)}</Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Entrega</Text>
          <Text style={[styles.summaryValue, {color: COLORS.secondary}]}>Grátis</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatPrice(totalPrice)}</Text>
        </View>

        <Pressable style={styles.checkoutButton} onPress={() => navigation.navigate('Checkout')}>
          <Text style={styles.checkoutText}>
            Ir para Checkout
          </Text>
        </Pressable>

        <Pressable
          style={styles.continueShopping}
          onPress={clearCart}
        >
          <Text style={styles.clearText}>Limpar Carrinho</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.foreground,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 6,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 6,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.foreground,
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.muted,
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 6,
    alignItems: 'flex-start',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 10,
    backgroundColor: '#f0f0f0',
  },
  placeholderImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  placeholderText: {
    fontSize: 28,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.foreground,
    marginBottom: 6,
    lineHeight: 16,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  itemOriginalPrice: {
    fontSize: 11,
    color: COLORS.muted,
    textDecorationLine: 'line-through',
  },
  itemSubtotal: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.muted,
    marginLeft: 'auto',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quantityButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 4,
    minWidth: 32,
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.foreground,
  },
  quantity: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.foreground,
    minWidth: 32,
    textAlign: 'center',
  },
  removeButton: {
    padding: 12,
  },
  removeIcon: {
    fontSize: 16,
  },
  footer: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  summaryLabel: {
    fontSize: 13,
    color: COLORS.muted,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.foreground,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 8,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.foreground,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  checkoutButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 6,
  },
  checkoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
  continueShopping: {
    borderWidth: 2,
    borderColor: COLORS.accent,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  clearText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.accent,
  },
});
