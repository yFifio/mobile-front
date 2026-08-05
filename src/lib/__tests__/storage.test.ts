import { storage } from '../storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe('storage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('getCart retorna array parseado quando existe valor', async () => {
    const payload = JSON.stringify([{ product: { id: 1 }, quantity: 2 }]);
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(payload);

    const result = await storage.getCart();

    expect(AsyncStorage.getItem).toHaveBeenCalledWith('cart');
    expect(result).toEqual([{ product: { id: 1 }, quantity: 2 }]);
  });

  it('getCart retorna [] quando não existe valor', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

    const result = await storage.getCart();

    expect(result).toEqual([]);
  });

  it('setCart delega para AsyncStorage.setItem', async () => {
    await storage.setCart('[{"product":{"id":1},"quantity":1}]');

    expect(AsyncStorage.setItem).toHaveBeenCalledWith('cart', '[{"product":{"id":1},"quantity":1}]');
  });

  it('clearCart delega para AsyncStorage.removeItem', async () => {
    await storage.clearCart();

    expect(AsyncStorage.removeItem).toHaveBeenCalledWith('cart');
  });
});
