import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CartStackParamList } from '../types/navigation';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { apiRequest } from '../lib/api';
import {
  digitsOnly,
  formatCouponCode,
  formatCpf,
  formatPhone,
  formatStateCode,
  formatZipCode,
} from '../lib/inputFormatters';

type Props = NativeStackScreenProps<CartStackParamList, 'Checkout'>;

type CouponValidationResponse = {
  code?: string;
  discount?: number;
  error?: string;
};

const C = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  primary: '#d946ef',
  text: '#f5f5f5',
  muted: '#9ca3af',
  danger: '#ef4444',
  success: '#22c55e',
};

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const CheckoutScreen = ({ navigation }: Props) => {
  const { items, getTotalPrice, clearCart } = useCart();
  const { user } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);

  const [name, setName] = useState(user?.nome || '');
  const [email, setEmail] = useState(user?.email || '');
  const [cpf, setCpf] = useState(formatCpf(user?.cpf || ''));

  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setStateValue] = useState('');
  const [zip, setZip] = useState('');
  const [phone, setPhone] = useState('');

  const hasPhysical = useMemo(
    () => items.some((item) => item.product.category === 'physical'),
    [items],
  );

  const subtotal = useMemo(() => getTotalPrice(), [getTotalPrice]);
  const discountAmount = useMemo(() => {
    if (!coupon) return 0;
    return Number(((subtotal * coupon.discount) / 100).toFixed(2));
  }, [subtotal, coupon]);
  const total = useMemo(
    () => Number(Math.max(0, subtotal - discountAmount).toFixed(2)),
    [subtotal, discountAmount],
  );

  const validateRequired = () => {
    if (!user) {
      Alert.alert('Login necessário', 'Você precisa estar logado para finalizar o pedido.');
      return false;
    }
    if (items.length === 0) {
      Alert.alert('Carrinho vazio', 'Adicione produtos antes de finalizar o pedido.');
      navigation.goBack();
      return false;
    }
    if (!name.trim() || !email.trim() || !cpf.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha nome, e-mail e CPF.');
      return false;
    }
    if (hasPhysical && (!address.trim() || !city.trim() || !state.trim() || !zip.trim() || !phone.trim())) {
      Alert.alert('Endereço obrigatório', 'Preencha todos os campos de entrega para produtos físicos.');
      return false;
    }
    return true;
  };

  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      Alert.alert('Cupom', 'Digite um código de cupom.');
      return;
    }

    try {
      const result = await apiRequest<CouponValidationResponse>('/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      if (result.error || !result.code || !result.discount) {
        Alert.alert('Cupom inválido', result.error || 'Cupom sem desconto válido.');
        return;
      }
      setCoupon({ code: result.code, discount: result.discount });
      Alert.alert('Cupom aplicado', `${result.code} (${result.discount}% de desconto)`);
    } catch (error) {
      Alert.alert('Erro no cupom', error instanceof Error ? error.message : 'Não foi possível validar o cupom.');
    }
  };

  const placeOrder = async () => {
    if (!validateRequired()) return;

    setIsSubmitting(true);
    try {
      const payload: {
        items: Array<{ productId: number; productName: string; price: number; quantity: number }>;
        customerEmail: string;
        customerName: string;
        customerCpf: string;
        customerId: number;
        totalPrice: number;
        paymentMethod: 'illustrative';
        couponCode?: string;
        deliveryAddress?: { address: string; city: string; state: string; zip: string; phone: string };
      } = {
        items: items.map((item) => {
          const discount = item.product.discount_percent || 0;
          const price = item.product.price ?? 0;
          const unitPrice = Number((price * (1 - discount / 100)).toFixed(2));
          return {
            productId: item.product.id,
            productName: item.product.name,
            price: unitPrice,
            quantity: item.quantity,
          };
        }),
        customerEmail: email.trim(),
        customerName: name.trim(),
        customerCpf: digitsOnly(cpf),
        customerId: user!.id,
        totalPrice: total,
        paymentMethod: 'illustrative',
        couponCode: coupon?.code,
      };

      if (hasPhysical) {
        payload.deliveryAddress = {
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          zip: digitsOnly(zip),
          phone: digitsOnly(phone),
        };
      }

      const result = await apiRequest<{ orderId?: number; error?: string }>('/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (!result.orderId) {
        throw new Error(result.error || 'Falha ao criar pedido.');
      }

      clearCart();
      navigation.replace('OrderSuccess', { orderId: result.orderId });
    } catch (error) {
      Alert.alert('Erro no checkout', error instanceof Error ? error.message : 'Erro ao processar pedido.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          <Text style={styles.title}>Checkout</Text>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Cliente</Text>
            <TextInput style={styles.input} placeholder="Nome" placeholderTextColor={C.muted} value={name} onChangeText={setName} />
            <TextInput
              style={styles.input}
              placeholder="E-mail"
              placeholderTextColor={C.muted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              style={styles.input}
              placeholder="CPF"
              placeholderTextColor={C.muted}
              value={cpf}
              onChangeText={(text) => setCpf(formatCpf(text))}
              keyboardType="number-pad"
              maxLength={14}
            />
          </View>

          {hasPhysical && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Entrega</Text>
              <TextInput style={styles.input} placeholder="Endereço" placeholderTextColor={C.muted} value={address} onChangeText={setAddress} />
              <TextInput style={styles.input} placeholder="Cidade" placeholderTextColor={C.muted} value={city} onChangeText={setCity} />
              <TextInput
                style={styles.input}
                placeholder="Estado"
                placeholderTextColor={C.muted}
                value={state}
                onChangeText={(text) => setStateValue(formatStateCode(text))}
                autoCapitalize="characters"
                maxLength={2}
              />
              <TextInput
                style={styles.input}
                placeholder="CEP"
                placeholderTextColor={C.muted}
                value={zip}
                onChangeText={(text) => setZip(formatZipCode(text))}
                keyboardType="number-pad"
                maxLength={9}
              />
              <TextInput
                style={styles.input}
                placeholder="Telefone"
                placeholderTextColor={C.muted}
                value={phone}
                onChangeText={(text) => setPhone(formatPhone(text))}
                keyboardType="phone-pad"
                maxLength={15}
              />
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Cupom</Text>
            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.inputGrow]}
                placeholder="Código"
                placeholderTextColor={C.muted}
                value={couponCode}
                onChangeText={(text) => setCouponCode(formatCouponCode(text))}
                autoCapitalize="characters"
              />
              <Pressable style={styles.btnSecondary} onPress={applyCoupon}>
                <Text style={styles.btnSecondaryText}>Aplicar</Text>
              </Pressable>
            </View>
            {coupon && <Text style={styles.okText}>Cupom ativo: {coupon.code} ({coupon.discount}%)</Text>}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Resumo</Text>
            <View style={styles.line}><Text style={styles.label}>Subtotal</Text><Text style={styles.value}>{BRL.format(subtotal)}</Text></View>
            <View style={styles.line}><Text style={styles.label}>Desconto</Text><Text style={styles.value}>- {BRL.format(discountAmount)}</Text></View>
            <View style={styles.separator} />
            <View style={styles.line}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalValue}>{BRL.format(total)}</Text></View>
          </View>

          <Pressable style={[styles.btnPrimary, isSubmitting && styles.btnDisabled]} onPress={placeOrder} disabled={isSubmitting}>
            <Text style={styles.btnPrimaryText}>{isSubmitting ? 'Finalizando...' : 'Finalizar Pedido'}</Text>
          </Pressable>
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
  title: { color: C.text, fontSize: 24, fontWeight: '800', marginBottom: 6 },
  card: {
    backgroundColor: C.surface,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 6,
  },
  sectionTitle: { color: C.text, fontSize: 15, fontWeight: '700', marginBottom: 6 },
  input: {
    backgroundColor: '#252540',
    color: C.text,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 6,
  },
  inputGrow: { flex: 1, marginBottom: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnSecondary: {
    backgroundColor: '#252540',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  btnSecondaryText: { color: C.text, fontWeight: '700' },
  okText: { color: C.success, fontSize: 12, marginTop: 6 },
  line: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label: { color: C.muted, fontSize: 13 },
  value: { color: C.text, fontSize: 13, fontWeight: '600' },
  separator: { height: 1, backgroundColor: C.border, marginVertical: 10 },
  totalLabel: { color: C.text, fontSize: 16, fontWeight: '700' },
  totalValue: { color: C.primary, fontSize: 17, fontWeight: '800' },
  btnPrimary: {
    backgroundColor: C.primary,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 6,
  },
  btnDisabled: { opacity: 0.6 },
  btnPrimaryText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
