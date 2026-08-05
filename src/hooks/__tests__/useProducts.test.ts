import { renderHook, waitFor } from '@testing-library/react-native';
import { useAllProducts, useCategories, useProduct, useProducts } from '../useProducts';
import { apiRequest } from '../../lib/api';

jest.mock('../../lib/api', () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.Mock;

describe('useProducts hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('useProducts filtra por categoria digital', async () => {
    mockedApiRequest.mockResolvedValue({
      data: [
        { id: 1, name: 'Livro Digital', category: 'digital', price: 10 },
        { id: 2, name: 'Livro Físico', category: 'physical', price: 20 },
      ],
    });

    const { result } = renderHook(() => useProducts('digital'));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(mockedApiRequest).toHaveBeenCalledWith('/products');
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data[0].category).toBe('digital');
    expect(result.current.error).toBeNull();
  });

  it('useProducts retorna erro quando API falha', async () => {
    mockedApiRequest.mockRejectedValue(new Error('Falha na API'));

    const { result } = renderHook(() => useProducts());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.data).toEqual([]);
    expect(result.current.error).toBeInstanceOf(Error);
  });

  it('useAllProducts separa digitais/físicos e featured', async () => {
    mockedApiRequest.mockResolvedValue({
      data: [
        { id: 1, name: 'A', category: 'digital', is_featured: true, price: 10 },
        { id: 2, name: 'B', category: 'digital', is_featured: false, price: 10 },
        { id: 3, name: 'C', category: 'physical', is_featured: true, price: 10 },
      ],
    });

    const { result } = renderHook(() => useAllProducts());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.digital).toHaveLength(2);
    expect(result.current.physical).toHaveLength(1);
    expect(result.current.featured).toHaveLength(2);
  });

  it('useCategories aceita resposta em array direto', async () => {
    mockedApiRequest.mockResolvedValue([
      { id: 1, name: 'Infantil' },
      { id: 2, name: 'Clássicos' },
    ]);

    const { result } = renderHook(() => useCategories());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(mockedApiRequest).toHaveBeenCalledWith('/categories?limit=1000&offset=0');
    expect(result.current.data).toHaveLength(2);
  });

  it('useProduct busca por id e retorna produto', async () => {
    mockedApiRequest.mockResolvedValue({
      id: 9,
      name: 'Produto 9',
      price: 30,
    });

    const { result } = renderHook(() => useProduct(9));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(mockedApiRequest).toHaveBeenCalledWith('/products/9');
    expect(result.current.data?.id).toBe(9);
    expect(result.current.error).toBeNull();
  });

  it('useProduct não chama API quando id é undefined', async () => {
    const { result } = renderHook(() => useProduct(undefined));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockedApiRequest).not.toHaveBeenCalled();
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
  });
});
