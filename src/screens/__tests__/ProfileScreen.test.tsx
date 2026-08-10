import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { useNavigation } from '@react-navigation/native';
import { ProfileScreen } from '../ProfileScreen';
import { useAuth } from '../../hooks/useAuth';

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

jest.mock('../../hooks/useAuth', () => ({
  useAuth: jest.fn(),
}));

const mockedUseNavigation = useNavigation as jest.Mock;
const mockedUseAuth = useAuth as jest.Mock;

const tabNavigate = jest.fn();
const stackNavigate = jest.fn();

const createAuthMock = (overrides: Record<string, unknown> = {}) => ({
  user: { id: 1, nome: 'Lucas', email: 'lucas@x.com', isAdmin: false },
  signOut: jest.fn(),
  canAccessAdmin: false,
  isAdmin: false,
  isInStoreView: false,
  enterAdminView: jest.fn(),
  returnToStore: jest.fn(),
  ...overrides,
});

describe('ProfileScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());

    mockedUseNavigation.mockReturnValue({
      navigate: stackNavigate,
      getParent: () => ({ navigate: tabNavigate }),
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('não exibe seção administrativa para usuário comum', () => {
    mockedUseAuth.mockReturnValue(createAuthMock());

    const { queryByText } = render(<ProfileScreen />);

    expect(queryByText('Administrador')).toBeNull();
    expect(queryByText('Entrar no painel admin')).toBeNull();
  });

  it('permite admin em modo loja voltar para o painel admin', () => {
    const authMock = createAuthMock({
      user: { id: 1, nome: 'Admin', email: 'admin@x.com', isAdmin: true },
      canAccessAdmin: true,
      isAdmin: false,
      isInStoreView: true,
    });
    mockedUseAuth.mockReturnValue(authMock);

    const { getByText } = render(<ProfileScreen />);

    fireEvent.press(getByText('Entrar no painel admin'));

    expect(authMock.enterAdminView).toHaveBeenCalled();
    expect(tabNavigate).toHaveBeenCalledWith('AdminTab');
  });

  it('permite admin ativo voltar ao modo usuário', () => {
    const authMock = createAuthMock({
      user: { id: 1, nome: 'Admin', email: 'admin@x.com', isAdmin: true },
      canAccessAdmin: true,
      isAdmin: true,
      isInStoreView: false,
    });
    mockedUseAuth.mockReturnValue(authMock);

    const { getByText } = render(<ProfileScreen />);

    fireEvent.press(getByText('Entrar como usuário'));

    expect(authMock.returnToStore).toHaveBeenCalled();
    expect(Alert.alert).toHaveBeenCalledWith(
      'Modo usuário ativado',
      'Você voltou para a navegação da loja como usuário comum.',
    );
  });
});
