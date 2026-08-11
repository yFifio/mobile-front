import { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../lib/api';
import type { Product } from '../types';

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface ProductListResponse {
  data?: Product[];
}

interface CategoryItem {
  id: number;
  name: string;
}

interface CategoryListResponse {
  data?: CategoryItem[];
  rows?: CategoryItem[];
}

// ─── useProducts ──────────────────────────────────────────────────────────────
// Busca todos os produtos e filtra localmente por categoria (digital/physical).
// Mantém paridade de comportamento com o hook web (react-query + apiRequest).

export function useProducts(category?: 'digital' | 'physical') {
  const [data, setData] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiRequest<ProductListResponse>('/products');
      let products = response.data ?? [];

      if (category) {
        products = products.filter((p) => p.category === category);
      }

      setData(products);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Erro ao carregar produtos'));
      setData([]);
    } finally {
      setIsLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { data, isLoading, error, refetch: fetchProducts };
}

// ─── useAllProducts ───────────────────────────────────────────────────────────
// Retorna digitais e físicos em um único fetch para evitar chamadas duplicadas.

export function useAllProducts() {
  const [digital, setDigital] = useState<Product[]>([]);
  const [physical, setPhysical] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiRequest<ProductListResponse>('/products');
      const all = response.data ?? [];
      setDigital(all.filter((p) => p.category === 'digital'));
      setPhysical(all.filter((p) => p.category === 'physical'));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Erro ao carregar produtos'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const featured = [...digital, ...physical].filter((p) => p.is_featured);

  return { digital, physical, featured, isLoading, error, refetch: fetchAll };
}

// ─── useCategories ────────────────────────────────────────────────────────────
// Busca as categorias de livro cadastradas no backend.

export function useCategories() {
  const [data, setData] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiRequest<CategoryListResponse | CategoryItem[]>('/categories?limit=1000&offset=0');
      const items = Array.isArray(res) ? res : (res.data ?? res.rows ?? []);
      setData(items);
    } catch {
      setData([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return { data, isLoading, refetch: fetchCategories };
}

// ─── useProduct ───────────────────────────────────────────────────────────────
// Busca um produto específico por ID.

export function useProduct(id: number | undefined) {
  const [data, setData] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchProduct = useCallback(async () => {
    if (!id) return;

    setIsLoading(true);
    setError(null);
    try {
      const product = await apiRequest<Product>(`/products/${id}`);
      setData(product);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Produto não encontrado'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  return { data, isLoading, error, refetch: fetchProduct };
}
