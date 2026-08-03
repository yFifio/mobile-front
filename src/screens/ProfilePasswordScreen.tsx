import React, { useState } from 'react';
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
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProfileStackParamList } from '../types/navigation';
import { useAuth } from '../hooks/useAuth';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ProfilePassword'>;

const COLORS = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
};

export const ProfilePasswordScreen = ({ navigation }: Props) => {
  const { user, updateProfile, isLoading } = useAuth();
  const [senha, setSenha] = useState('');
  const [confirmSenha, setConfirmSenha] = useState('');

  const handleSave = async () => {
    if (!user) {
      Alert.alert('Acesso', 'Faça login para alterar sua senha.');
      return;
    }

    if (!senha.trim() || !confirmSenha.trim()) {
      Alert.alert('Validação', 'Preencha os dois campos de senha.');
      return;
    }

    if (senha !== confirmSenha) {
      Alert.alert('Validação', 'As senhas não coincidem.');
      return;
    }

    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/.test(senha)) {
      Alert.alert('Validação', 'A senha deve conter maiúsculas, minúsculas e números.');
      return;
    }

    const { error } = await updateProfile({ nome: user.nome || '', senha });

    if (error) {
      Alert.alert('Erro', error.message || 'Não foi possível alterar sua senha.');
      return;
    }

    setSenha('');
    setConfirmSenha('');
    Alert.alert('Sucesso', 'Senha alterada com sucesso.');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.title}>Alterar Senha</Text>
            <Text style={styles.subtitle}>Defina uma nova senha para sua conta.</Text>
          </View>

        <Text style={styles.label}>Nova Senha</Text>
        <TextInput
          style={styles.input}
          placeholder="Nova senha"
          placeholderTextColor="#888"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
        />

        <Text style={styles.label}>Confirmar Nova Senha</Text>
        <TextInput
          style={styles.input}
          placeholder="Confirme a nova senha"
          placeholderTextColor="#888"
          secureTextEntry
          value={confirmSenha}
          onChangeText={setConfirmSenha}
        />

          <TouchableOpacity style={[styles.button, isLoading && styles.buttonDisabled]} onPress={handleSave} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Salvar Nova Senha</Text>}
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
  label: { color: COLORS.text, fontWeight: '600', marginBottom: 6, marginTop: 6 },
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
  button: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 14,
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
