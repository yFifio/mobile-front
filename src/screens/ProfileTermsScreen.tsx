import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ProfileStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ProfileTerms'>;

const COLORS = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
};

export const ProfileTermsScreen = ({ navigation }: Props) => {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.title}>Termos e Privacidade</Text>
            <Text style={styles.subtitle}>Leia os principais pontos de uso da conta e dos dados.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Termos de uso</Text>
            <Text style={styles.text}>• A conta é pessoal e intransferível.</Text>
            <Text style={styles.text}>• Compras e downloads seguem as regras do pedido e do conteúdo digital.</Text>
            <Text style={styles.text}>• O acesso administrativo depende de permissão válida.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Privacidade</Text>
            <Text style={styles.text}>• Nome, e-mail e CPF são usados para autenticação e compra.</Text>
            <Text style={styles.text}>• Preferências locais podem ser salvas no dispositivo para melhorar a experiência.</Text>
            <Text style={styles.text}>• Você pode solicitar a revisão dos dados pelo suporte do projeto.</Text>
          </View>

          <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.goBack()}>
            <Text style={styles.secondaryButtonText}>Voltar</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  flex: { flex: 1 },
  container: { flexGrow: 1, paddingHorizontal: 16, paddingVertical: 16, alignItems: 'center' },
  header: { width: '100%', alignItems: 'center', marginBottom: 14 },
  title: { color: COLORS.text, fontSize: 24, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: COLORS.muted, fontSize: 13, marginTop: 4, textAlign: 'center' },
  card: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800', marginBottom: 8 },
  text: { color: COLORS.text, fontSize: 13, lineHeight: 19, marginBottom: 6 },
  secondaryButton: {
    width: '100%',
    maxWidth: 520,
    marginTop: 6,
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  secondaryButtonText: { color: COLORS.text, fontWeight: '600' },
});
