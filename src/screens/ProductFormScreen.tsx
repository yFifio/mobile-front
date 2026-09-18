import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdminStackParamList } from '../types/navigation';
import { apiRequest } from '../lib/api';
import { digitsOnly, formatAgeRange } from '../lib/masks';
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

const toRelativeUploadPath = (value: string | null): string | null => {
  if (!value) return null;

  const marker = '/uploads/';
  const markerIndex = value.indexOf(marker);
  if (markerIndex >= 0) {
    return value.slice(markerIndex);
  }

  return value;
};

const uriToBase64 = async (uri: string): Promise<string> => {
  try {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return base64;
  } catch (error) {
    console.error('Erro ao converter URI para base64:', error);
    throw new Error(`Falha ao processar imagem: ${error instanceof Error ? error.message : 'Desconhecido'}`);
  }
};

export const ProductFormScreen = ({ route, navigation }: Props) => {
  const productId = route.params?.productId;
  const isEdit = useMemo(() => Boolean(productId), [productId]);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [showCategoryOptions, setShowCategoryOptions] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('0');
  const [categoryType, setCategoryType] = useState<'digital' | 'physical'>('digital');
  const [categoryId, setCategoryId] = useState<string>('');
  const [bookCategory, setBookCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [ageRange, setAgeRange] = useState('');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  const handlePriceChange = (value: string) => setPrice(value.replace(/[^0-9.,]/g, ''));
  const handleAgeRangeChange = (value: string) => setAgeRange(formatAgeRange(value));

  const selectedCategoryName = useMemo(() => {
    const selectedId = Number(categoryId);
    if (!selectedId) return '';
    return categories.find((item) => item.id === selectedId)?.name || '';
  }, [categories, categoryId]);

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
        setPrice(String(Number(data.price || 0)).replace('.', ','));
        setCategoryType((data.category as 'digital' | 'physical') || 'digital');
        setCategoryId(data.categoryId ? String(data.categoryId) : '');
        setBookCategory(data.book_category || '');
        setImageUrl(data.image_url || '');
        setImageUri(data.image_url || null);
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

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão necessária', 'Permita o acesso à galeria para enviar a imagem.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsEditing: true,
        base64: false, // Desabilita base64 para evitar problemas de performance
        exif: false,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        const imageUri = result.assets[0].uri;
        
        // Valida se a URI é válida antes de usar
        if (imageUri && imageUri.length > 0) {
          setImageUri(imageUri);
          setImageUrl('');
        } else {
          Alert.alert('Erro', 'Não conseguiu ler a imagem. Tente novamente.');
        }
      }
    } catch (error) {
      console.error('Erro ao selecionar imagem:', error);
      Alert.alert('Erro', 'Falha ao selecionar imagem. Verifique as permissões.');
    }
  };

  const uploadImageIfNeeded = async (): Promise<string | null> => {
    if (!imageUri) return imageUrl.trim() || null;

    if (imageUri.startsWith('http://') || imageUri.startsWith('https://')) {
      return imageUri;
    }

    try {
      const extension = imageUri.split('.').pop()?.toLowerCase() || 'jpg';
      const mimeType = extension === 'png' ? 'image/png' : extension === 'webp' ? 'image/webp' : 'image/jpeg';
      const filename = `product-${Date.now()}.${extension}`;

      // Converte para base64
      const base64String = await uriToBase64(imageUri);
      
      // Valida tamanho (base64 é ~1.33x maior que binário)
      const estimatedSize = (base64String.length * 3) / 4;
      if (estimatedSize > 10 * 1024 * 1024) {
        throw new Error('Imagem muito grande. Máximo 10MB.');
      }

      // Envia como JSON com base64 (compatível com React Native)
      const uploadRes = await apiRequest<{ image_url: string }>('/uploads/products/base64', {
        method: 'POST',
        body: JSON.stringify({
          filename,
          base64: base64String,
          mimeType,
        }),
      });

      return toRelativeUploadPath(uploadRes.image_url);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Falha ao fazer upload da imagem';
      throw new Error(errorMsg);
    }
  };

  const submit = async () => {
    const normalizedName = name.trim();
    const normalizedPrice = price.replace(/\./g, '').replace(',', '.');
    const numericPrice = Number(normalizedPrice);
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
      const categoryIdNum = categoryId ? Number(categoryId) : null;
      const uploadedImageUrl = toRelativeUploadPath(await uploadImageIfNeeded());
      const payload = {
        name: normalizedName,
        description: description.trim() || null,
        price: numericPrice,
        category: categoryType,
        ...(categoryIdNum && categoryIdNum > 0 ? { categoryId: categoryIdNum } : {}),
        book_category: bookCategory.trim() || null,
        image_url: uploadedImageUrl,
        pdf_url: null,
        pdf_file_name: null,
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
      // Força o parent screen a recarregar antes de voltar
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation.getParent() as any)?.setParams({ refreshTimestamp: Date.now() });
      // Pequeno delay para garantir que a mudança de params foi registrada
      setTimeout(() => {
        navigation.goBack();
      }, 100);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Falha ao salvar produto.';
      console.error('[ProductFormScreen] Save error:', errorMsg);
      Alert.alert('Erro ao salvar', errorMsg);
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
                onChangeText={handlePriceChange}
                placeholder="0,00"
                placeholderTextColor={C.muted}
                keyboardType="decimal-pad"
                maxLength={10}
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

              <Text style={styles.label}>Categoria</Text>
              <Pressable
                style={styles.selectTrigger}
                onPress={() => setShowCategoryOptions((prev) => !prev)}
              >
                <Text
                  style={[
                    styles.selectTriggerText,
                    !selectedCategoryName && styles.selectPlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {selectedCategoryName || 'Selecione uma categoria'}
                </Text>
                <Text style={styles.selectChevron}>{showCategoryOptions ? '▴' : '▾'}</Text>
              </Pressable>

              {showCategoryOptions && (
                <View style={styles.optionsList}>
                  <Pressable
                    style={styles.optionRow}
                    onPress={() => {
                      setCategoryId('');
                      setShowCategoryOptions(false);
                    }}
                  >
                    <Text style={styles.optionText}>Sem categoria</Text>
                  </Pressable>

                  {categories.map((cat) => (
                    <Pressable
                      key={cat.id}
                      style={styles.optionRow}
                      onPress={() => {
                        setCategoryId(String(cat.id));
                        setShowCategoryOptions(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          String(cat.id) === categoryId && styles.optionTextActive,
                        ]}
                      >
                        {cat.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}

              <Text style={styles.label}>Categoria do Livro</Text>
              <TextInput style={styles.input} value={bookCategory} onChangeText={setBookCategory} placeholder="Ex: Educação Infantil" placeholderTextColor={C.muted} />

              <Text style={styles.label}>Imagem do Produto</Text>
              <Pressable style={styles.uploadBtn} onPress={pickImage}>
                <Text style={styles.uploadBtnText}>{imageUri ? 'Trocar Imagem' : 'Selecionar Imagem'}</Text>
              </Pressable>
              {imageUri ? <Image source={{ uri: imageUri }} style={styles.previewImage} /> : null}

              <Text style={styles.label}>Faixa Etária</Text>
              <TextInput style={styles.input} value={ageRange} onChangeText={handleAgeRangeChange} placeholder="Ex: 4-8 anos" placeholderTextColor={C.muted} maxLength={4} keyboardType="numeric" />

              <Text style={styles.label}>Desconto (%)</Text>
              <TextInput
                style={styles.input}
                value={discountPercent}
                onChangeText={(value) => setDiscountPercent(value.replace(/\D/g, '').slice(0, 3))}
                placeholder="0"
                placeholderTextColor={C.muted}
                keyboardType="number-pad"
                maxLength={3}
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
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  title: { color: C.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: C.muted, fontSize: 12, marginTop: 6, marginBottom: 10 },
  loaderWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 240 },
  formCard: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 12,
  },
  label: { color: C.text, fontSize: 13, fontWeight: '700', marginBottom: 10, marginTop: 6 },
  input: {
    backgroundColor: '#252540',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    color: C.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 6,
  },
  selectTrigger: {
    backgroundColor: '#252540',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectTriggerText: { color: C.text, fontSize: 14, flex: 1, paddingRight: 8 },
  selectPlaceholder: { color: C.muted },
  selectChevron: { color: C.muted, fontSize: 12 },
  optionsList: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    backgroundColor: '#252540',
    marginBottom: 6,
    overflow: 'hidden',
  },
  optionRow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  optionText: { color: C.text, fontSize: 13 },
  optionTextActive: { color: C.primary, fontWeight: '700' },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  inlineRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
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
  uploadBtn: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#252540',
    marginBottom: 6,
  },
  uploadBtnText: { color: C.text, fontWeight: '700', fontSize: 13 },
  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    marginBottom: 6,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  switchLabel: { color: C.text, fontSize: 13, fontWeight: '600' },
  saveBtn: {
    backgroundColor: C.primary,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
    marginTop: 10,
  },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  disabled: { opacity: 0.6 },
});
