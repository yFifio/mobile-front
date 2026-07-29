import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdminStackParamList } from '../types/navigation';
import { apiRequest } from '../lib/api';
import type { Product } from '../types';

type Props = NativeStackScreenProps<AdminStackParamList, 'AdminProductForm'>;

type Category = {
  id: number;
  name: string;
};

type CategoryResponse = Category[] | { data?: Category[] };

const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
};

export const ProductFormScreen = ({ route, navigation }: Props) => {
  const productId = route.params?.productId;
  const isEdit = useMemo(() => Boolean(productId), [productId]);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('0');
  const [categoryType, setCategoryType] = useState<'digital' | 'physical'>('digital');
  const [categoryId, setCategoryId] = useState<string>('');
  const [bookCategory, setBookCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [ageRange, setAgeRange] = useState('');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadBase = async () => {
      try {
        const categoryRes = await apiRequest<CategoryResponse>('/categories');
        const list = Array.isArray(categoryRes) ? categoryRes : (categoryRes.data || []);
        if (mounted) setCategories(list);
      } catch {
        if (mounted) setCategories([]);
      }
    };

    const loadProduct = async () => {
      if (!productId) return;
      try {
        const data = await apiRequest<Product>(`/products/${productId}`);
        if (!mounted) return;

        setName(data.name || '');
        setDescription(data.description || '');
        setPrice(String(Number(data.price || 0)));
        setCategoryType((data.category as 'digital' | 'physical') || 'digital');
        setCategoryId(data.categoryId ? String(data.categoryId) : '');
        setBookCategory(data.book_category || '');
        setImageUrl(data.image_url || '');
        setAgeRange(data.age_range || '');
        setDiscountPercent(String(Number(data.discount_percent || 0)));
        setIsActive(data.is_active !== false);
        setIsFeatured(Boolean(data.is_featured));
      } catch (error) {
        Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao carregar produto.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    Promise.all([loadBase(), loadProduct()]).finally(() => {
      if (!productId && mounted) setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, [productId]);

  const submit = async () => {
    const normalizedName = name.trim();
    const numericPrice = Number(price.replace(',', '.'));
    const numericDiscount = Number(discountPercent.replace(',', '.'));

    if (!normalizedName) {
      Alert.alert('Validação', 'Nome do produto é obrigatório.');
      return;
    }

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      Alert.alert('Validação', 'Preço inválido.');
      return;
    }

    if (!Number.isFinite(numericDiscount) || numericDiscount < 0 || numericDiscount > 100) {
      Alert.alert('Validação', 'Desconto deve ser entre 0 e 100.');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: normalizedName,
        description: description.trim() || null,
        price: numericPrice,
        category: categoryType,
        categoryId: categoryId ? Number(categoryId) : null,
        book_category: bookCategory.trim() || null,
        image_url: imageUrl.trim() || null,
        age_range: ageRange.trim() || null,
        discount_percent: numericDiscount,
        is_active: isActive,
        is_featured: isFeatured,
      };

      if (isEdit && productId) {
        await apiRequest(`/products/${productId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      Alert.alert('Sucesso', isEdit ? 'Produto atualizado.' : 'Produto criado.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao salvar produto.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          <Text style={styles.title}>{isEdit ? 'Editar Produto' : 'Novo Produto'}</Text>
          <Text style={styles.subtitle}>Preencha os dados do produto.</Text>

          {loading ? (
            <View style={styles.loaderWrap}><ActivityIndicator size="large" color={C.primary} /></View>
          ) : (
            <View style={styles.formCard}>
              <Text style={styles.label}>Nome *</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Nome" placeholderTextColor={C.muted} />

              <Text style={styles.label}>Descrição</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Descrição"
                placeholderTextColor={C.muted}
                multiline
              />

              <Text style={styles.label}>Preço *</Text>
              <TextInput
                style={styles.input}
                value={price}
                onChangeText={setPrice}
                placeholder="0.00"
                placeholderTextColor={C.muted}
                keyboardType="decimal-pad"
              />

              <Text style={styles.label}>Tipo</Text>
              <View style={styles.inlineRow}>
                <Pressable
                  style={[styles.typeBtn, categoryType === 'digital' && styles.typeBtnActive]}
                  onPress={() => setCategoryType('digital')}
                >
                  <Text style={[styles.typeBtnText, categoryType === 'digital' && styles.typeBtnTextActive]}>Digital</Text>
                </Pressable>
                <Pressable
                  style={[styles.typeBtn, categoryType === 'physical' && styles.typeBtnActive]}
                  onPress={() => setCategoryType('physical')}
                >
                  <Text style={[styles.typeBtnText, categoryType === 'physical' && styles.typeBtnTextActive]}>Físico</Text>
                </Pressable>
              </View>

              <Text style={styles.label}>Category ID</Text>
              <TextInput
                style={styles.input}
                value={categoryId}
                onChangeText={setCategoryId}
                placeholder={categories.length ? `Ex: ${categories[0].id}` : 'ID da categoria'}
                placeholderTextColor={C.muted}
                keyboardType="numeric"
              />

              <Text style={styles.label}>Categoria do Livro</Text>
              <TextInput style={styles.input} value={bookCategory} onChangeText={setBookCategory} placeholder="Ex: Educação Infantil" placeholderTextColor={C.muted} />

              <Text style={styles.label}>URL da Imagem</Text>
              <TextInput
                style={styles.input}
                value={imageUrl}
                onChangeText={setImageUrl}
                placeholder="https://..."
                placeholderTextColor={C.muted}
                autoCapitalize="none"
              />

              <Text style={styles.label}>Faixa Etária</Text>
              <TextInput style={styles.input} value={ageRange} onChangeText={setAgeRange} placeholder="Ex: 4-8 anos" placeholderTextColor={C.muted} />

              <Text style={styles.label}>Desconto (%)</Text>
              <TextInput
                style={styles.input}
                value={discountPercent}
                onChangeText={setDiscountPercent}
                placeholder="0"
                placeholderTextColor={C.muted}
                keyboardType="number-pad"
              />

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Produto ativo</Text>
                <Switch value={isActive} onValueChange={setIsActive} />
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Produto em destaque</Text>
                <Switch value={isFeatured} onValueChange={setIsFeatured} />
              </View>

              <Pressable style={[styles.saveBtn, saving && styles.disabled]} onPress={submit} disabled={saving}>
                <Text style={styles.saveBtnText}>{saving ? 'Salvando...' : 'Salvar Produto'}</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: C.bg },
  content: { paddingHorizontal: 16, paddingTop: 0, paddingBottom: 28 },
  title: { color: C.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: C.muted, fontSize: 12, marginTop: 2, marginBottom: 16 },
  loaderWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 240 },
  formCard: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 12,
  },
  label: { color: C.text, fontSize: 13, fontWeight: '700', marginBottom: 6, marginTop: 2 },
  input: {
    backgroundColor: '#252540',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    color: C.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  inlineRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  typeBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#252540',
  },
  typeBtnActive: {
    borderColor: C.primary,
    backgroundColor: 'rgba(217,70,239,0.15)',
  },
  typeBtnText: { color: C.muted, fontWeight: '700', fontSize: 13 },
  typeBtnTextActive: { color: C.primary },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  switchLabel: { color: C.text, fontSize: 13, fontWeight: '600' },
  saveBtn: {
    backgroundColor: C.primary,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 4,
  },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  disabled: { opacity: 0.6 },
});
