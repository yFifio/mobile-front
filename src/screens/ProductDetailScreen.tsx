import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProductsStackParamList } from '../types/navigation';
import { useProduct } from '../hooks/useProducts';
import { useCart } from '../hooks/useCart';
import type { Product } from '../types';

type Props = NativeStackScreenProps<ProductsStackParamList, 'ProductDetail'>;

const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  primary: '#d946ef',
  accent: '#22d3ee',
  text: '#f5f5f5',
  muted: '#9ca3af',
};

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const ProductDetailScreen = ({ route, navigation }: Props) => {
  const { productId } = route.params;
  const { data: product, isLoading, error, refetch } = useProduct(productId);
  const addItem = useCart((state) => state.addItem);
  const [isAdding, setIsAdding] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      refetch();
      return undefined;
    }, [refetch]),
  );

  const discount = product?.discount_percent ?? 0;
  const finalPrice = useMemo(() => {
    if (!product) return 0;
    return product.price * (1 - discount / 100);
  }, [discount, product]);

  const handleAdd = () => {
    if (!product || isAdding) return;
    setIsAdding(true);
    setTimeout(() => {
      addItem(product);
      setIsAdding(false);
    }, 180);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator color={C.primary} size="large" />
          <Text style={styles.muted}>Carregando produto...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.title}>Produto não encontrado</Text>
          <Text style={styles.muted}>Não foi possível carregar este item.</Text>
          <Pressable style={styles.primaryBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.primaryBtnText}>Voltar</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const categoryLabel = product.category === 'digital' ? 'Digital' : 'Físico';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={18} color={C.text} />
          <Text style={styles.backText}>Voltar</Text>
        </Pressable>

        <View style={styles.card}>
          <View style={styles.imageWrap}>
            {product.image_url ? (
              <Image source={{ uri: product.image_url }} style={styles.image} resizeMode="cover" />
            ) : (
              <View style={styles.placeholder}>
                <MaterialCommunityIcons
                  name={product.category === 'digital' ? 'cellphone' : 'package-variant-closed'}
                  size={60}
                  color={C.muted}
                />
              </View>
            )}

            {discount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>-{discount}%</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.body}>
            <View style={styles.tagsRow}>
              <View style={styles.tag}><Text style={styles.tagText}>{categoryLabel}</Text></View>
              {product.book_category ? (
                <View style={styles.tagAlt}><Text style={styles.tagText}>{product.book_category}</Text></View>
              ) : null}
            </View>

            <Text style={styles.title}>{product.name}</Text>

            <View style={styles.priceRow}>
              {discount > 0 ? <Text style={styles.oldPrice}>{BRL.format(product.price)}</Text> : null}
              <Text style={styles.price}>{BRL.format(finalPrice || product.price)}</Text>
            </View>

            <Text style={styles.description}>
              {product.description || 'Sem descrição adicional cadastrada para este produto.'}
            </Text>

            <Pressable style={[styles.primaryBtn, isAdding && styles.disabled]} onPress={handleAdd}>
              <Text style={styles.primaryBtnText}>{isAdding ? 'Adicionando...' : 'Adicionar ao carrinho'}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  container: { padding: 16, paddingBottom: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  muted: { color: C.muted, textAlign: 'center' },
  title: { color: C.text, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  backText: { color: C.text, fontWeight: '700' },
  card: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
  imageWrap: { aspectRatio: 1, backgroundColor: '#202033', position: 'relative' },
  image: { width: '100%', height: '100%' },
  placeholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  badge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: C.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  body: { padding: 16, gap: 14 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { backgroundColor: 'rgba(217,70,239,0.16)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  tagAlt: { backgroundColor: 'rgba(34,211,238,0.16)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  tagText: { color: C.text, fontSize: 12, fontWeight: '700' },
  priceRow: { gap: 4 },
  oldPrice: { color: C.muted, textDecorationLine: 'line-through' },
  price: { color: C.primary, fontSize: 24, fontWeight: '800' },
  description: { color: C.text, lineHeight: 20 },
  primaryBtn: {
    marginTop: 2,
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontWeight: '800' },
  disabled: { opacity: 0.75 },
});
