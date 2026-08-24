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
import { formatCouponCode, formatPercentage } from '../lib/inputFormatters';

type Props = NativeStackScreenProps<AdminStackParamList, 'AdminCouponForm'>;

type Coupon = {
  id: number;
  code: string;
  discount: number;
};

const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
};

export const CouponFormScreen = ({ route, navigation }: Props) => {
  const couponId = route.params?.couponId;
  const isEdit = useMemo(() => Boolean(couponId), [couponId]);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState('0');

  useEffect(() => {
    if (!couponId) return;

    let mounted = true;
    const load = async () => {
      try {
        const data = await apiRequest<Coupon>(`/coupons/${couponId}`);
        if (!mounted) return;
        setCode(formatCouponCode(data.code || ''));
        setDiscount(formatPercentage(String(Number(data.discount || 0))));
      } catch (error) {
        Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao carregar cupom.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [couponId]);

  const submit = async () => {
    const normalizedCode = code.trim().toUpperCase();
    const numericDiscount = Number(discount.replace(',', '.'));

    if (!normalizedCode) {
      Alert.alert('Validação', 'Código do cupom é obrigatório.');
      return;
    }
    if (!Number.isFinite(numericDiscount) || numericDiscount <= 0 || numericDiscount > 100) {
      Alert.alert('Validação', 'Desconto deve ser entre 1 e 100.');
      return;
    }

    setSaving(true);
    try {
      const payload = { code: normalizedCode, discount: numericDiscount };

      if (isEdit && couponId) {
        await apiRequest(`/coupons/${couponId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/coupons', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      Alert.alert('Sucesso', isEdit ? 'Cupom atualizado.' : 'Cupom criado.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Falha ao salvar cupom.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.container}>
          <Text style={styles.title}>{isEdit ? 'Editar Cupom' : 'Novo Cupom'}</Text>
          <Text style={styles.subtitle}>Preencha os dados para salvar.</Text>

          {loading ? (
            <View style={styles.loaderWrap}><ActivityIndicator size="large" color={C.primary} /></View>
          ) : (
            <View style={styles.formCard}>
              <Text style={styles.label}>Código</Text>
              <TextInput
                style={styles.input}
                value={code}
                onChangeText={(text) => setCode(formatCouponCode(text))}
                autoCapitalize="characters"
                placeholder="Ex: BLACKFRIDAY"
                placeholderTextColor={C.muted}
              />

              <Text style={styles.label}>Desconto (%)</Text>
              <TextInput
                style={styles.input}
                value={discount}
                onChangeText={(text) => setDiscount(formatPercentage(text))}
                keyboardType="number-pad"
                placeholder="10"
                placeholderTextColor={C.muted}
                maxLength={3}
              />

              <Pressable style={[styles.saveBtn, saving && styles.disabled]} onPress={submit} disabled={saving}>
                <Text style={styles.saveBtnText}>{saving ? 'Salvando...' : 'Salvar Cupom'}</Text>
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
