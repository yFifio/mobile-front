import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  getCart: async () => {
    try {
      const value = await AsyncStorage.getItem('cart');
      return value ? JSON.parse(value) : [];
    } catch {
      return [];
    }
  },
  setCart: async (items: string) => {
    try {
      await AsyncStorage.setItem('cart', items);
    } catch {
      console.error('Erro ao salvar carrinho');
    }
  },
  clearCart: async () => {
    try {
      await AsyncStorage.removeItem('cart');
    } catch {
      console.error('Erro ao limpar carrinho');
    }
  },
};
