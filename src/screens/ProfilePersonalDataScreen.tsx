import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProfileStackParamList } from '../types/navigation';
import { useAuth } from '../hooks/useAuth';
import { formatPhoneBR } from '../lib/masks';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ProfilePersonalData'>;

const STORAGE_PROFILE_EXTRA = '@profile_extra_data';

const COLORS = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
};

type ExtraProfileData = {
  phone?: string;
  address?: string;
};

export const ProfilePersonalDataScreen = ({ navigation }: Props) => {
  const { user, updateProfile, isLoading } = useAuth();

  const [nome, setNome] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [loadingExtra, setLoadingExtra] = useState(true);

  const handlePhoneChange = (value: string) => setPhone(formatPhoneBR(value));

  useEffect(() => {
    if (!user) {
      navigation.goBack();
      return;
    }

    setNome(user.nome || '');

    const loadExtra = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_PROFILE_EXTRA);
        if (!raw) return;
        const parsed = JSON.parse(raw) as ExtraProfileData;
        setPhone(parsed.phone || '');
        setAddress(parsed.address || '');
      } catch {
        // ignora dados inválidos
      } finally {
        setLoadingExtra(false);
      }
    };

    loadExtra();
  }, [navigation, user]);

  const handleSave = async () => {
    if (!nome.trim()) {
      Alert.alert('Validação', 'Informe seu nome.');
      return;
    }

    const { error } = await updateProfile({ nome: nome.trim() });

    if (error) {
      Alert.alert('Erro', error.message || 'Não foi possível atualizar seus dados.');
      return;
    }

    try {
      await AsyncStorage.setItem(
        STORAGE_PROFILE_EXTRA,
        JSON.stringify({ phone: phone.trim(), address: address.trim() }),
      );
    } catch {
      Alert.alert('Aviso', 'Seu nome foi salvo, mas telefone/endereço local não puderam ser atualizados.');
      return;
    }

    Alert.alert('Sucesso', 'Dados pessoais atualizados com sucesso.');
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.title}>Dados Pessoais</Text>
            <Text style={styles.subtitle}>Edite seus dados. E-mail e CPF não podem ser alterados.</Text>
          </View>

          {loadingExtra ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
          ) : null}

        <View style={styles.group}>
          <Text style={styles.label}>Nome</Text>
          <TextInput
            style={styles.input}
            value={nome}
            onChangeText={setNome}
            placeholder="Seu nome"
            placeholderTextColor="#888"
          />
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput style={[styles.input, styles.inputDisabled]} value={user.email} editable={false} />
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>CPF</Text>
          <TextInput style={[styles.input, styles.inputDisabled]} value={user.cpf || ''} editable={false} />
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Telefone</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={handlePhoneChange}
            placeholder="(00) 00000-0000"
            placeholderTextColor="#888"
            keyboardType="phone-pad"
            maxLength={15}
          />
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Endereço</Text>
          <TextInput
            style={[styles.input, styles.inputMultiline]}
            value={address}
            onChangeText={setAddress}
            placeholder="Rua, número, complemento"
            placeholderTextColor="#888"
            multiline
          />
        </View>

          <TouchableOpacity style={[styles.button, isLoading && styles.buttonDisabled]} onPress={handleSave} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Salvar Alterações</Text>}
          </TouchableOpacity>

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
  header: { width: '100%', alignItems: 'center', marginBottom: 10 },
  title: { color: COLORS.text, fontSize: 24, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: COLORS.muted, fontSize: 13, marginTop: 4, marginBottom: 6, textAlign: 'center' },
  loadingWrap: { alignItems: 'center', marginBottom: 10 },
  group: { marginBottom: 10, width: '100%', maxWidth: 520 },
  label: { color: COLORS.text, fontWeight: '600', marginBottom: 6 },
  input: {
    width: '100%',
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputDisabled: { opacity: 0.65 },
  inputMultiline: { minHeight: 78, textAlignVertical: 'top' },
  button: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryButton: {
    width: '100%',
    maxWidth: 520,
    marginTop: 10,
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  secondaryButtonText: { color: COLORS.text, fontWeight: '600' },
});
