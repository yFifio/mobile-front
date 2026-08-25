import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { ProductListScreen } from '../src/screens/ProductListScreen';
import { apiRequest } from '../src/lib/api';

jest.mock('../src/lib/api', () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiRequest as unknown as jest.Mock;

const makeProps = (navigate = jest.fn()) => ({
  navigation: {
    navigate,
    addListener: (_event: string, callback: () => void) => {
      callback();
      return jest.fn();
    },
  },
  route: { key: 'AdminProductList', name: 'AdminProductList', params: undefined },
});

describe('E2E Mobile - admin produtos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('lista produtos da API e filtra pela busca', async () => {
    mockedApiRequest.mockResolvedValue([
      {
        id: 1,
        name: 'Livro React Native',
        category: 'digital',
        book_category: 'tecnologia',
        price: 99.9,
        is_active: true,
      },
      {
        id: 2,
        name: 'Box Físico',
        category: 'physical',
        book_category: 'colecionáveis',
        price: 149.9,
        is_active: true,
      },
    ]);

    const screen = render(<ProductListScreen {...(makeProps() as any)} />);

    await waitFor(() => {
      expect(screen.getByText('Livro React Native')).toBeTruthy();
      expect(screen.getByText('Box Físico')).toBeTruthy();
    });

    fireEvent.changeText(screen.getByPlaceholderText('Buscar por nome, categoria ou tipo...'), 'tecnologia');

    await waitFor(() => {
      expect(screen.getByText('Livro React Native')).toBeTruthy();
      expect(screen.queryByText('Box Físico')).toBeNull();
    });
  });

  it('navega para criação e edição de produto', async () => {
    const navigate = jest.fn();
    mockedApiRequest.mockResolvedValue([
      {
        id: 10,
        name: 'Produto Admin',
        category: 'digital',
        book_category: 'categoria',
        price: 59.9,
        is_active: true,
      },
    ]);

    const screen = render(<ProductListScreen {...(makeProps(navigate) as any)} />);

    await waitFor(() => {
      expect(screen.getByText('Produto Admin')).toBeTruthy();
    });

    fireEvent.press(screen.getByText('+ Novo'));
    fireEvent.press(screen.getByText('Editar'));

    expect(navigate).toHaveBeenCalledWith('AdminProductForm');
    expect(navigate).toHaveBeenCalledWith('AdminProductForm', { productId: 10 });
  });
});
