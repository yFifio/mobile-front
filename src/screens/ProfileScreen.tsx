import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppTabParamList, ProfileStackParamList } from '../types/navigation';
import { useAuth } from '../hooks/useAuth';

const COLORS = {
  background: '#f8f9fa',
  foreground: '#1a1a1a',
  primary: '#2563eb',
  primaryLight: '#dbeafe',
  secondary: '#059669',
  accent: '#dc2626',
  muted: '#6b7280',
  card: '#ffffff',
  border: '#e5e7eb',
};

export const ProfileScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ProfileStackParamList>>();
  const tabNavigation = navigation.getParent<BottomTabNavigationProp<AppTabParamList>>();
  const { user, signOut, canAccessAdmin, isAdmin, isInStoreView, enterAdminView, returnToStore } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  const handleAuthAction = () => {
    if (user) {
      Alert.alert('Conta conectada', `Logado como ${user.email}`);
      return;
    }
    Alert.alert('Acesso', 'Faça login pela tela inicial de autenticação.');
  };

  const handlePersonalData = () => {
    if (!user) {
      Alert.alert('Acesso', 'Faça login para visualizar seus dados pessoais.');
      return;
    }
    navigation.navigate('ProfilePersonalData');
  };

  const handleChangePassword = () => {
    if (!user) {
      Alert.alert('Acesso', 'Faça login para alterar sua senha.');
      return;
    }
    navigation.navigate('ProfilePassword');
  };

  const handleNotifications = () => {
    navigation.navigate('ProfileNotifications');
  };

  const handlePrivacyTerms = () => {
    navigation.navigate('ProfileTerms');
  };

  const handleAdminMode = () => {
    if (!canAccessAdmin) {
      Alert.alert('Acesso restrito', 'Somente administradores podem acessar o painel administrativo.');
      return;
    }

    if (isAdmin) {
      returnToStore();
      Alert.alert('Modo usuário ativado', 'Você voltou para a navegação da loja como usuário comum.');
      return;
    }

    enterAdminView();
    tabNavigation?.navigate('AdminTab');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          {user?.avatar_url ? (
            <Image source={{ uri: user.avatar_url }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.avatarText}>👤</Text>
          )}
        </View>
        <Text style={styles.title}>Meu Perfil</Text>
        <Text style={styles.subtitle}>
          {user ? `${user.nome} • ${user.email}` : 'Gerencie sua conta e compras'}
        </Text>
      </View>

      {canAccessAdmin ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Administrador</Text>

          <Pressable style={styles.menuItem} onPress={handleAdminMode}>
            <View style={styles.menuIconContainer}>
              <Text style={styles.menuIcon}>{isAdmin ? '🏪' : '🛠️'}</Text>
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuLabel}>{isAdmin ? 'Entrar como usuário' : 'Entrar no painel admin'}</Text>
              <Text style={styles.menuDescription}>
                {isAdmin || !isInStoreView
                  ? 'Oculta o painel administrativo e volta para a loja'
                  : 'Mostra recursos administrativos para gerenciar a operação'}
              </Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </Pressable>
        </View>
      ) : null}

      {/* Account Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Conta</Text>
        
        <Pressable style={styles.menuItem} onPress={handlePersonalData}>
          <View style={styles.menuIconContainer}>
            <Text style={styles.menuIcon}>👤</Text>
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuLabel}>Dados Pessoais</Text>
            <Text style={styles.menuDescription}>Email, telefone e endereço</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </Pressable>

        <Pressable style={styles.menuItem} onPress={handleChangePassword}>
          <View style={styles.menuIconContainer}>
            <Text style={styles.menuIcon}>🔐</Text>
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuLabel}>Senha</Text>
            <Text style={styles.menuDescription}>Alterar sua senha</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </Pressable>
      </View>

      {/* Shopping Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Compras</Text>
        
        <Pressable style={styles.menuItem} onPress={() => tabNavigation?.navigate('OrdersTab')}>
          <View style={styles.menuIconContainer}>
            <Text style={styles.menuIcon}>🛒</Text>
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuLabel}>Meus Pedidos</Text>
            <Text style={styles.menuDescription}>Histórico de compras</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => tabNavigation?.navigate('OrdersTab', { screen: 'MyDownloads' } as never)}>
          <View style={styles.menuIconContainer}>
            <Text style={styles.menuIcon}>📥</Text>
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuLabel}>Meus Downloads</Text>
            <Text style={styles.menuDescription}>E-books e produtos digitais</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </Pressable>
      </View>

      {/* Settings Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Configurações</Text>
        
        <Pressable style={styles.menuItem} onPress={handleNotifications}>
          <View style={styles.menuIconContainer}>
            <Text style={styles.menuIcon}>🔔</Text>
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuLabel}>Notificações</Text>
            <Text style={styles.menuDescription}>Gerencie alertas e promoções</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </Pressable>

        <Pressable style={styles.menuItem} onPress={handlePrivacyTerms}>
          <View style={styles.menuIconContainer}>
            <Text style={styles.menuIcon}>📋</Text>
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuLabel}>Termos e Privacidade</Text>
            <Text style={styles.menuDescription}>Política de privacidade</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </Pressable>
      </View>

      {/* Auth Section */}
      <View style={styles.authSection}>
        <Pressable style={styles.authButton} onPress={handleAuthAction}>
          <Text style={styles.authButtonText}>{user ? 'Conta Conectada' : 'Entrar / Cadastrar'}</Text>
        </Pressable>
        
        <Pressable style={styles.logoutButton} onPress={handleSignOut}>
          <Text style={styles.logoutText}>Sair</Text>
        </Pressable>
      </View>

      <View style={styles.footer} />
    </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontSize: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.foreground,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
  },
  section: {
    marginTop: 10,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.foreground,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  menuIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  menuIcon: {
    fontSize: 22,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.foreground,
    marginBottom: 6,
  },
  menuDescription: {
    fontSize: 12,
    color: COLORS.muted,
  },
  menuArrow: {
    fontSize: 20,
    color: COLORS.muted,
  },
  authSection: {
    marginTop: 32,
    paddingHorizontal: 16,
    marginBottom: 64,
  },
  authButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  authButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  logoutButton: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  logoutText: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    height: 20,
  },
});
