import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest, setAuthToken } from '../lib/api';

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  nome: string;
  email: string;
  isAdmin: boolean;
  cpf?: string;
  avatar_url?: string | null;
}

interface SignUpData {
  email: string;
  senha: string;
  nome: string;
  cpf: string;
}

type ProfileUpdateData = {
  nome: string;
  senha?: string;
};

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAdmin: boolean;
  canAccessAdmin: boolean;
  isInStoreView: boolean;
  enterAdminView: () => void;
  returnToStore: () => void;
  signIn: (
    email: string,
    senha: string,
  ) => Promise<{ user: User | null; error: Error | null }>;
  signUp: (
    dados: SignUpData,
  ) => Promise<{ user: User | null; error: Error | null }>;
  updateProfile: (
    dados: ProfileUpdateData,
  ) => Promise<{ error: Error | null }>;
  updateUser: (dados: Partial<User>) => Promise<void>;
  signOut: () => Promise<void>;
}

// ─── Chaves de storage ────────────────────────────────────────────────────────

const STORAGE_TOKEN_KEY = '@auth_token';
const STORAGE_USER_KEY = '@user_data';

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true); // true até hidratar o storage
  const [showStoreView, setShowStoreView] = useState(false);

  const persistUser = useCallback(async (userData: User) => {
    await AsyncStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userData));
    setUser(userData);
  }, []);

  // Hidratação ao montar: carrega o usuário salvo e valida o token na API
  useEffect(() => {
    const hydrate = async () => {
      try {
        const [token, storedUser] = await AsyncStorage.multiGet([
          STORAGE_TOKEN_KEY,
          STORAGE_USER_KEY,
        ]);

        const tokenValue = token[1];
        const userValue = storedUser[1];

        if (!tokenValue) {
          // Sem token — garante limpeza e sai
          await clearStorage();
          setShowStoreView(false);
          return;
        }

        // Injeta o token no módulo de API para as próximas requisições
        setAuthToken(tokenValue);

        // Carrega dados do cache localmente para UI imediata
        let cachedUser: User | null = null;
        if (userValue) {
          try {
            cachedUser = JSON.parse(userValue) as User;
            setUser(cachedUser);
          } catch {
            // JSON inválido — ignora e deixa a validação remota decidir
          }
        }

        // Valida/refresca o usuário na API
        const data = await apiRequest<{ user: User }>('/users/me', { suppressErrorLog: true });
        const freshUser = {
          ...data.user,
          avatar_url: data.user.avatar_url ?? cachedUser?.avatar_url ?? null,
        };
        await persistUser(freshUser);
        setShowStoreView(false);
      } catch {
        // Token inválido ou expirado
        await clearStorage();
        setUser(null);
        setShowStoreView(false);
      } finally {
        setIsLoading(false);
      }
    };

    hydrate();
  }, []);

  // ─── Helpers privados ──────────────────────────────────────────────────────

  const clearStorage = async () => {
    setAuthToken(null);
    await AsyncStorage.multiRemove([STORAGE_TOKEN_KEY, STORAGE_USER_KEY]);
  };

  const persistSession = useCallback(async (token: string, userData: User) => {
    setAuthToken(token);
    await AsyncStorage.multiSet([
      [STORAGE_TOKEN_KEY, token],
      [STORAGE_USER_KEY, JSON.stringify(userData)],
    ]);
    setUser(userData);
    setShowStoreView(false);
  }, []);

  // ─── Actions públicas ──────────────────────────────────────────────────────

  const signIn = async (email: string, senha: string) => {
    setIsLoading(true);
    try {
      const data = await apiRequest<{ token: string; user: User }>('/login', {
        method: 'POST',
        body: JSON.stringify({ email, senha }),
      });
      await persistSession(data.token, data.user);
      return { user: data.user, error: null };
    } catch (error) {
      return {
        user: null,
        error:
          error instanceof Error ? error : new Error('Erro ao autenticar'),
      };
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (dados: SignUpData) => {
    setIsLoading(true);
    try {
      await apiRequest('/register', {
        method: 'POST',
        body: JSON.stringify(dados),
        suppressErrorLog: true,
      });
      return { user: null, error: null };
    } catch (error) {
      return {
        user: null,
        error:
          error instanceof Error ? error : new Error('Erro ao cadastrar'),
      };
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setUser(null);
    setShowStoreView(false);
    await clearStorage();
  };

  const enterAdminView = () => {
    setShowStoreView(false);
  };

  const returnToStore = () => {
    setShowStoreView(true);
  };

  const updateUser = useCallback(async (dados: Partial<User>) => {
    setUser((current) => {
      if (!current) return current;
      const updated = { ...current, ...dados };
      void AsyncStorage.setItem(STORAGE_USER_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateProfile = async (dados: ProfileUpdateData) => {
    setIsLoading(true);
    try {
      await apiRequest('/users/me', {
        method: 'PUT',
        body: JSON.stringify(dados),
      });
      if (user) {
        const updated: User = { ...user, nome: dados.nome };
        await persistUser(updated);
      }
      return { error: null };
    } catch (error) {
      return {
        error:
          error instanceof Error
            ? error
            : new Error('Erro ao atualizar perfil'),
      };
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAdmin: Boolean(user?.isAdmin) && !showStoreView,
        canAccessAdmin: Boolean(user?.isAdmin),
        isInStoreView: showStoreView,
        enterAdminView,
        returnToStore,
        signIn,
        signUp,
        updateProfile,
        updateUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
