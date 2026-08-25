import React, { useState } from 'react';
import {
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../types/navigation';
import { useAuth } from '../hooks/useAuth';
import { PasswordField } from '../components/PasswordField';
import { TextField } from '../components/TextField';
import { digitsOnly, formatCpf } from '../lib/inputFormatters';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const passwordIsStrong = (password: string) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/.test(password);

export const RegisterScreen = ({ navigation }: Props) => {
  const { signUp, isLoading } = useAuth();
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showSenha, setShowSenha] = useState(false);

  const handleRegister = async () => {
    if (isLoading) {
      return;
    }

    if (!nome.trim() || !email.trim() || !senha.trim() || !cpf.trim()) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    if (!passwordIsStrong(senha)) {
      Alert.alert(
        'Senha fraca',
        'A senha deve ter no mínimo 8 caracteres, incluindo letra maiúscula, letra minúscula e número.',
      );
      return;
    }

    const { error } = await signUp({
      nome: nome.trim(),
      cpf: digitsOnly(cpf),
      email: email.trim(),
      senha,
    });
    if (error) {
      Alert.alert('Erro ao cadastrar', error.message);
    } else {
      Alert.alert('Conta criada!', 'Faça login para continuar.', [
        { text: 'OK', onPress: () => navigation.navigate('Login') },
      ]);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Criar conta</Text>

        <TextField
          label="Nome completo"
          testID="register-name"
          placeholder="Nome completo"
          placeholderTextColor="#888"
          value={nome}
          onChangeText={setNome}
        />

        <TextField
          label="CPF"
          testID="register-cpf"
          placeholder="CPF"
          placeholderTextColor="#888"
          keyboardType="number-pad"
          value={cpf}
          onChangeText={(text) => setCpf(formatCpf(text))}
          maxLength={14}
        />

        <TextField
          label="E-mail"
          testID="register-email"
          placeholder="E-mail"
          placeholderTextColor="#888"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
        />

        <PasswordField
          label="Senha"
          testID="register-password"
          placeholder="Senha"
          placeholderTextColor="#888"
          value={senha}
          onChangeText={setSenha}
          visible={showSenha}
          onToggleVisibility={() => setShowSenha((current) => !current)}
        />

        <Text style={styles.helperText}>
          Use 8+ caracteres com maiúscula, minúscula e número.
        </Text>

        <TouchableOpacity
          testID="register-submit"
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleRegister}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Cadastrar</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          testID="register-go-login"
          style={styles.link}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.linkText}>Já tem conta? Entrar</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#1a1a2e' },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#f5f5f5',
    marginBottom: 16,
    textAlign: 'center',
  },
  helperText: {
    color: '#9ca3af',
    fontSize: 12,
    marginTop: -2,
    marginBottom: 8,
  },
  button: {
    backgroundColor: '#d946ef',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  link: { marginTop: 16, alignItems: 'center' },
  linkText: { color: '#d946ef', fontSize: 14 },
});
