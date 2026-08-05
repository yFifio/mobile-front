import { useCart } from '../useCart';
import type { Product } from '../../types';

const digitalProduct: Product = {
  id: 1,
  name: 'Livro Digital',
  price: 100,
  category: 'digital',
  discount_percent: 10,
};

const physicalProduct: Product = {
  id: 2,
  name: 'Livro Físico',
  price: 50,
  category: 'physical',
};

describe('useCart store', () => {
  beforeEach(() => {
    useCart.setState({ items: [] });
    jest.restoreAllMocks();
  });

  it('adiciona item novo e incrementa quantidade ao adicionar novamente', () => {
    const { addItem } = useCart.getState();

    addItem(digitalProduct);
    addItem(digitalProduct);

    const { items } = useCart.getState();
    expect(items).toHaveLength(1);
    expect(items[0].product.id).toBe(1);
    expect(items[0].quantity).toBe(2);
  });

  it('remove item quando quantity <= 0 no updateQuantity', () => {
    const { addItem, updateQuantity } = useCart.getState();

    addItem(physicalProduct);
    updateQuantity(2, 0);

    expect(useCart.getState().items).toHaveLength(0);
  });

  it('calcula total de itens e preço com desconto corretamente', () => {
    const { addItem, getTotalItems, getTotalPrice } = useCart.getState();

    addItem(digitalProduct);
    addItem(digitalProduct);
    addItem(physicalProduct);

    expect(getTotalItems()).toBe(3);
    expect(getTotalPrice()).toBe(230);
  });

  it('não adiciona produto sem preço e registra warning', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const invalidProduct = { ...physicalProduct, id: 3, price: undefined } as unknown as Product;

    useCart.getState().addItem(invalidProduct);

    expect(useCart.getState().items).toHaveLength(0);
    expect(warnSpy).toHaveBeenCalled();
  });
});
