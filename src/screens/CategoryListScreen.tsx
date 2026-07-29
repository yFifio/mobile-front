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

type Props = NativeStackScreenProps<AdminStackParamList, 'AdminCategoryList'>;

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
  danger: '#ef4444',
};

export const CategoryListScreen = ({ navigation, route }: Props) => {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<CategoryResponse>('/categories');
      const list = Array.isArray(res) ? res : (res.data || []);
      setCategories(list);
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao carregar categorias.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchCategories);
    return unsubscribe;
  }, [fetchCategories, navigation]);

  // Recarrega quando volta do formulário
  useEffect(() => {
    if (route && route.params && route.params.refreshTimestamp) {
      fetchCategories();
    }
  }, [route, fetchCategories]);

  const handleDelete = (id: number) => {
    Alert.alert('Excluir categoria', 'Tem certeza que deseja excluir esta categoria?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiRequest(`/categories/${id}`, { method: 'DELETE' });
            // Recarrega a lista após deletar
            await fetchCategories();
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
            <Text style={styles.title}>Categorias</Text>
            <Text style={styles.subtitle}>{categories.length} categoria(s)</Text>
          </View>
          <Pressable
            style={styles.addBtn}
            onPress={() => navigation.navigate('AdminCategoryForm')}
          >
            <Text style={styles.addBtnText}>+ Nova</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.center}><ActivityIndicator size="large" color={C.primary} /></View>
        ) : (
          <FlatList
            data={categories}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<Text style={styles.empty}>Nenhuma categoria cadastrada.</Text>}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.id}>ID #{item.id}</Text>
                </View>

                <View style={styles.actions}>
                  <Pressable
                    style={styles.editBtn}
                    onPress={() => navigation.navigate('AdminCategoryForm', { categoryId: item.id })}
                  >
                    <Text style={styles.editText}>Editar</Text>
                  </Pressable>
                  <Pressable style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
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
  cardContent: { flex: 1, paddingRight: 10 },
  name: { color: C.text, fontSize: 15, fontWeight: '700' },
  id: { color: C.muted, fontSize: 11, marginTop: 6 },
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
