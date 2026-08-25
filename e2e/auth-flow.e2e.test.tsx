import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { LoginScreen } from '../src/screens/LoginScreen';
import { RegisterScreen } from '../src/screens/RegisterScreen';
import { useAuth } from '../src/hooks/useAuth';

jest.mock('../src/hooks/useAuth', () => ({
  useAuth: jest.fn(),
}));

const mockedUseAuth = useAuth as unknown as jest.Mock;
const mockedAlert = jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());

const makeLoginProps = (navigate = jest.fn()) => ({
  navigation: { navigate },
  route: { key: 'Login', name: 'Login' },
});

const makeRegisterProps = (navigate = jest.fn()) => ({
  navigation: { navigate },
  route: { key: 'Register', name: 'Register' },
});

describe('E2E Mobile - fluxo de autenticação', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseAuth.mockReturnValue({
      signIn: jest.fn().mockResolvedValue({ user: null, error: null }),
      signUp: jest.fn().mockResolvedValue({ user: null, error: null }),
      isLoading: false,
    });
  });

  afterAll(() => {
    mockedAlert.mockRestore();
  });

  it('navega de login para cadastro', () => {
    const navigate = jest.fn();
    const screen = render(<LoginScreen {...(makeLoginProps(navigate) as any)} />);

    fireEvent.press(screen.getByTestId('login-go-register'));

    expect(navigate).toHaveBeenCalledWith('Register');
  });

  it('navega de cadastro para login', () => {
    const navigate = jest.fn();
    const screen = render(<RegisterScreen {...(makeRegisterProps(navigate) as any)} />);

    fireEvent.press(screen.getByTestId('register-go-login'));

    expect(navigate).toHaveBeenCalledWith('Login');
  });

  it('aplica máscara de CPF na tela de cadastro enquanto digita', async () => {
    const screen = render(<RegisterScreen {...(makeRegisterProps() as any)} />);

    const cpfInput = screen.getByTestId('register-cpf');
    fireEvent.changeText(cpfInput, '52998224725');

    await waitFor(() => {
      expect(cpfInput.props.value).toBe('529.982.247-25');
    });
  });

  it('faz login com sucesso', async () => {
    const signIn = jest.fn().mockResolvedValue({
      user: { id: 7, nome: 'Usuário E2E', email: 'e2e@teste.com', isAdmin: false },
      error: null,
    });

    mockedUseAuth.mockReturnValue({
      signIn,
      signUp: jest.fn(),
      isLoading: false,
    });

    const screen = render(<LoginScreen {...(makeLoginProps() as any)} />);

    fireEvent.changeText(screen.getByTestId('login-email'), 'e2e@teste.com');
    fireEvent.changeText(screen.getByTestId('login-password'), 'SenhaSegura1');
    fireEvent.press(screen.getByTestId('login-submit'));

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith('e2e@teste.com', 'SenhaSegura1');
    });
  });

  it('valida campos obrigatórios no login', async () => {
    const screen = render(<LoginScreen {...(makeLoginProps() as any)} />);

    fireEvent.press(screen.getByTestId('login-submit'));

    await waitFor(() => {
      expect(mockedAlert).toHaveBeenCalledWith('Atenção', 'Preencha e-mail e senha.');
    });
  });
});
