import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { CartScreen } from '../src/screens/CartScreen';
import { CheckoutScreen } from '../src/screens/CheckoutScreen';
import { useCart } from '../src/hooks/useCart';
import { useAuth } from '../src/hooks/useAuth';
import { apiRequest } from '../src/lib/api';

jest.mock('../src/hooks/useCart', () => ({
  useCart: jest.fn(),
}));

jest.mock('../src/hooks/useAuth', () => ({
  useAuth: jest.fn(),
}));

jest.mock('../src/lib/api', () => ({
  apiRequest: jest.fn(),
}));

const mockedUseCart = useCart as unknown as jest.Mock;
const mockedUseAuth = useAuth as unknown as jest.Mock;
const mockedApiRequest = apiRequest as unknown as jest.Mock;
const mockedAlert = jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());

const makeCartProps = (navigate = jest.fn()) => ({
  navigation: { navigate },
  route: { key: 'Cart', name: 'Cart' },
});

const makeCheckoutProps = (replace = jest.fn(), goBack = jest.fn()) => ({
  navigation: { replace, goBack },
  route: { key: 'Checkout', name: 'Checkout' },
});

const buildCartState = (overrides: Record<string, unknown> = {}) => ({
  items: [],
  updateQuantity: jest.fn(),
  removeItem: jest.fn(),
  getTotalPrice: jest.fn(() => 0),
  getTotalItems: jest.fn(() => 0),
  clearCart: jest.fn(),
  ...overrides,
});

describe('E2E Mobile - carrinho e checkout', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockedUseAuth.mockReturnValue({
      user: { id: 1, nome: 'Cliente E2E', email: 'cliente@teste.com', isAdmin: false, cpf: '52998224725' },
    });
  });

  afterAll(() => {
    mockedAlert.mockRestore();
  });

  it('exibe estado vazio do carrinho', () => {
    const cartState = buildCartState();
    mockedUseCart.mockImplementation((selector?: (state: any) => any) => (selector ? selector(cartState) : cartState));

    const screen = render(<CartScreen {...(makeCartProps() as any)} />);

    expect(screen.getByText('Seu carrinho está vazio')).toBeTruthy();
  });

  it('aciona ações de item do carrinho e navega para checkout', () => {
    const navigate = jest.fn();
    const cartState = buildCartState({
      items: [
        {
          quantity: 2,
          product: {
            id: 10,
            name: 'Livro de Teste',
            price: 100,
            discount_percent: 10,
            category: 'digital',
          },
        },
      ],
      getTotalPrice: jest.fn(() => 180),
      getTotalItems: jest.fn(() => 2),
    });

    mockedUseCart.mockImplementation((selector?: (state: any) => any) => (selector ? selector(cartState) : cartState));

    const screen = render(<CartScreen {...(makeCartProps(navigate) as any)} />);

    fireEvent.press(screen.getByText('+'));
    fireEvent.press(screen.getByText('−'));
    fireEvent.press(screen.getByText('🗑️'));
    fireEvent.press(screen.getByText('Limpar Carrinho'));
    fireEvent.press(screen.getByText('Ir para Checkout'));

    expect(cartState.updateQuantity).toHaveBeenCalledWith(10, 3);
    expect(cartState.updateQuantity).toHaveBeenCalledWith(10, 1);
    expect(cartState.removeItem).toHaveBeenCalledWith(10);
    expect(cartState.clearCart).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('Checkout');
  });

  it('valida campos obrigatórios no checkout para produto físico', async () => {
    const goBack = jest.fn();
    const cartState = buildCartState({
      items: [
        {
          quantity: 1,
          product: {
            id: 20,
            name: 'Produto Físico',
            price: 79.9,
            discount_percent: 0,
            category: 'physical',
          },
        },
      ],
      getTotalPrice: jest.fn(() => 79.9),
      getTotalItems: jest.fn(() => 1),
    });

    mockedUseCart.mockImplementation((selector?: (state: any) => any) => (selector ? selector(cartState) : cartState));

    const screen = render(<CheckoutScreen {...(makeCheckoutProps(jest.fn(), goBack) as any)} />);

    fireEvent.press(screen.getByText('Finalizar Pedido'));

    await waitFor(() => {
      expect(mockedAlert).toHaveBeenCalledWith('Endereço obrigatório', 'Preencha todos os campos de entrega para produtos físicos.');
    });
    expect(goBack).not.toHaveBeenCalled();
  });

  it('aplica cupom e finaliza pedido com sucesso', async () => {
    const replace = jest.fn();
    const cartState = buildCartState({
      items: [
        {
          quantity: 1,
          product: {
            id: 30,
            name: 'Produto Digital',
            price: 50,
            discount_percent: 0,
            category: 'digital',
          },
        },
      ],
      getTotalPrice: jest.fn(() => 50),
      getTotalItems: jest.fn(() => 1),
    });

    mockedUseCart.mockImplementation((selector?: (state: any) => any) => (selector ? selector(cartState) : cartState));

    mockedApiRequest.mockImplementation(async (endpoint: string) => {
      if (endpoint === '/coupons/validate') {
        return { code: 'PROMO10', discount: 10 };
      }
      if (endpoint === '/orders') {
        return { orderId: 999 };
      }
      return {};
    });

    const screen = render(<CheckoutScreen {...(makeCheckoutProps(replace) as any)} />);

    fireEvent.changeText(screen.getByPlaceholderText('Código'), 'promo10');
    fireEvent.press(screen.getByText('Aplicar'));

    await waitFor(() => {
      expect(screen.getByText('Cupom ativo: PROMO10 (10%)')).toBeTruthy();
    });

    fireEvent.press(screen.getByText('Finalizar Pedido'));

    await waitFor(() => {
      expect(mockedApiRequest).toHaveBeenCalledWith('/orders', expect.objectContaining({ method: 'POST' }));
      expect(cartState.clearCart).toHaveBeenCalled();
      expect(replace).toHaveBeenCalledWith('OrderSuccess', { orderId: 999 });
    });
  });
});
