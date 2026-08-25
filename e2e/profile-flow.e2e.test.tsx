import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { useNavigation } from '@react-navigation/native';
import { ProfileScreen } from '../src/screens/ProfileScreen';
import { useAuth } from '../src/hooks/useAuth';

jest.mock('../src/hooks/useAuth', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

const mockedUseAuth = useAuth as unknown as jest.Mock;
const mockedUseNavigation = useNavigation as unknown as jest.Mock;
const mockedAlert = jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());

describe('E2E Mobile - perfil', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const tabNavigate = jest.fn();
    mockedUseNavigation.mockReturnValue({
      navigate: jest.fn(),
      getParent: () => ({ navigate: tabNavigate }),
    });
  });

  afterAll(() => {
    mockedAlert.mockRestore();
  });

  it('bloqueia dados pessoais quando usuário não está logado', () => {
    mockedUseAuth.mockReturnValue({
      user: null,
      signOut: jest.fn(),
      canAccessAdmin: false,
      isAdmin: false,
      isInStoreView: true,
      enterAdminView: jest.fn(),
      returnToStore: jest.fn(),
    });

    const screen = render(<ProfileScreen />);

    fireEvent.press(screen.getByText('Dados Pessoais'));

    expect(mockedAlert).toHaveBeenCalledWith('Acesso', 'Faça login para visualizar seus dados pessoais.');
  });

  it('navega para dados pessoais quando usuário está logado', () => {
    const navigate = jest.fn();
    mockedUseNavigation.mockReturnValue({
      navigate,
      getParent: () => ({ navigate: jest.fn() }),
    });

    mockedUseAuth.mockReturnValue({
      user: { id: 20, nome: 'Cliente', email: 'cliente@teste.com', isAdmin: false },
      signOut: jest.fn(),
      canAccessAdmin: false,
      isAdmin: false,
      isInStoreView: true,
      enterAdminView: jest.fn(),
      returnToStore: jest.fn(),
    });

    const screen = render(<ProfileScreen />);

    fireEvent.press(screen.getByText('Dados Pessoais'));

    expect(navigate).toHaveBeenCalledWith('ProfilePersonalData');
  });

  it('entra no painel admin quando permitido', () => {
    const tabNavigate = jest.fn();
    const enterAdminView = jest.fn();

    mockedUseNavigation.mockReturnValue({
      navigate: jest.fn(),
      getParent: () => ({ navigate: tabNavigate }),
    });

    mockedUseAuth.mockReturnValue({
      user: { id: 1, nome: 'Admin', email: 'admin@teste.com', isAdmin: true },
      signOut: jest.fn(),
      canAccessAdmin: true,
      isAdmin: false,
      isInStoreView: true,
      enterAdminView,
      returnToStore: jest.fn(),
    });

    const screen = render(<ProfileScreen />);

    fireEvent.press(screen.getByText('Entrar no painel admin'));

    expect(enterAdminView).toHaveBeenCalled();
    expect(tabNavigate).toHaveBeenCalledWith('AdminTab');
  });

  it('retorna para modo usuário quando já está no admin', () => {
    const returnToStore = jest.fn();

    mockedUseAuth.mockReturnValue({
      user: { id: 1, nome: 'Admin', email: 'admin@teste.com', isAdmin: true },
      signOut: jest.fn(),
      canAccessAdmin: true,
      isAdmin: true,
      isInStoreView: false,
      enterAdminView: jest.fn(),
      returnToStore,
    });

    const screen = render(<ProfileScreen />);

    fireEvent.press(screen.getByText('Entrar como usuário'));

    expect(returnToStore).toHaveBeenCalled();
    expect(mockedAlert).toHaveBeenCalledWith('Modo usuário ativado', 'Você voltou para a navegação da loja como usuário comum.');
  });
});
