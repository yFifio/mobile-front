import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { MyOrdersScreen } from '../src/screens/MyOrdersScreen';
import { useAuth } from '../src/hooks/useAuth';
import { apiRequest } from '../src/lib/api';

jest.mock('../src/hooks/useAuth', () => ({
  useAuth: jest.fn(),
}));

jest.mock('../src/lib/api', () => ({
  apiRequest: jest.fn(),
}));

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useFocusEffect: (callback: () => void) => callback(),
  };
});

const mockedUseAuth = useAuth as unknown as jest.Mock;
const mockedApiRequest = apiRequest as unknown as jest.Mock;

const makeProps = (goBack = jest.fn()) => ({
  navigation: { goBack },
  route: { key: 'MyOrders', name: 'MyOrders' },
});

describe('E2E Mobile - pedidos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('exibe estado vazio para usuário sem pedidos', async () => {
    const goBack = jest.fn();
    mockedUseAuth.mockReturnValue({
      user: { id: 8, nome: 'Cliente', email: 'cliente@teste.com', isAdmin: false },
    });
    mockedApiRequest.mockResolvedValue([]);

    const screen = render(<MyOrdersScreen {...(makeProps(goBack) as any)} />);

    await waitFor(() => {
      expect(screen.getByText('Nenhum pedido ainda')).toBeTruthy();
    });

    fireEvent.press(screen.getByText('Voltar à loja'));
    expect(goBack).toHaveBeenCalled();
  });

  it('lista pedidos retornados pela API', async () => {
    mockedUseAuth.mockReturnValue({
      user: { id: 9, nome: 'Cliente', email: 'cliente@teste.com', isAdmin: false },
    });

    mockedApiRequest.mockResolvedValue([
      {
        id: 123,
        status: 'paid',
        total_price: 149.9,
        created_at: '2026-08-10T12:00:00.000Z',
        order_items: [
          {
            id: 1,
            product_name: 'Livro de Produto',
            quantity: 1,
            price_at_purchase: 149.9,
          },
        ],
      },
    ]);

    const screen = render(<MyOrdersScreen {...(makeProps() as any)} />);

    await waitFor(() => {
      expect(screen.getByText('Pedido #123')).toBeTruthy();
      expect(screen.getByText('Pago')).toBeTruthy();
      expect(screen.getByText('Livro de Produto')).toBeTruthy();
    });
  });
});
