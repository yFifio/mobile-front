import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdminStackParamList } from '../types/navigation';
import { apiRequest } from '../lib/api';

type Props = NativeStackScreenProps<AdminStackParamList, 'AdminCategoryForm'>;

type Category = {
  id: number;
  name: string;
};

const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
};

export const CategoryFormScreen = ({ route, navigation }: Props) => {
  const categoryId = route.params?.categoryId;
  const isEdit = useMemo(() => Boolean(categoryId), [categoryId]);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    if (!categoryId) return;

    let mounted = true;
    const load = async () => {
      try {
        const data = await apiRequest<Category>(`/categories/${categoryId}`);
        if (mounted) setName(data.name || '');
      } catch (error) {
        Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao carregar categoria.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [categoryId]);

  const submit = async () => {
    const normalizedName = name.trim();
    if (!normalizedName) {
      Alert.alert('Validação', 'Informe o nome da categoria.');
      return;
    }

    setSaving(true);
    try {
      if (isEdit && categoryId) {
        await apiRequest(`/categories/${categoryId}`, {
          method: 'PUT',
          body: JSON.stringify({ name: normalizedName }),
        });
      } else {
        await apiRequest('/categories', {
          method: 'POST',
          body: JSON.stringify({ name: normalizedName }),
        });
      }

      Alert.alert('Sucesso', isEdit ? 'Categoria atualizada.' : 'Categoria criada.');
      // Força o parent screen a recarregar antes de voltar
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation.getParent() as any)?.setParams({ refreshTimestamp: Date.now() });
      // Pequeño delay para garantir que a mudança de params foi registrada
      setTimeout(() => {
        navigation.goBack();
      }, 100);
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao salvar categoria.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.container}>
          <Text style={styles.title}>{isEdit ? 'Editar Categoria' : 'Nova Categoria'}</Text>
          <Text style={styles.subtitle}>Preencha os dados para salvar.</Text>

          {loading ? (
            <View style={styles.loaderWrap}><ActivityIndicator size="large" color={C.primary} /></View>
          ) : (
            <View style={styles.formCard}>
              <Text style={styles.label}>Nome</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Educação Infantil"
                placeholderTextColor={C.muted}
                value={name}
                onChangeText={setName}
              />

              <Pressable style={[styles.saveBtn, saving && styles.disabled]} onPress={submit} disabled={saving}>
                <Text style={styles.saveBtnText}>{saving ? 'Salvando...' : 'Salvar Categoria'}</Text>
              </Pressable>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  title: { color: C.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: C.muted, fontSize: 12, marginTop: 6, marginBottom: 10 },
  loaderWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  formCard: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 12,
  },
  label: { color: C.text, fontSize: 13, fontWeight: '700', marginBottom: 10 },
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
  saveBtn: {
    backgroundColor: C.primary,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  disabled: { opacity: 0.6 },
});
