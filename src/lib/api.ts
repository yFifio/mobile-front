import { apiBaseCandidates } from '../config/env';

export type ProductItem = {
  id: number;
  name: string;
  description?: string | null;
  price?: number;
  image_url?: string | null;
  category?: 'digital' | 'physical';
  book_category?: string | null;
  is_featured?: boolean;
  discount_percent?: number | null;
  age_range?: string | null;
};

type ProductListResponse = {
  data: ProductItem[];
  total: number;
  page: number;
  totalPages: number;
};

const formatErrorMessage = (error: unknown) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Erro desconhecido ao conectar com a API.';
};

const parseResponseBody = async (response: Response) => {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    return response.json();
  }

  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const REQUEST_TIMEOUT_MS = 2500;

const timeoutRequest = (url: string) =>
  new Promise<Response>((_, reject) => {
    setTimeout(() => {
      reject(new Error(`Timeout após ${REQUEST_TIMEOUT_MS}ms em ${url}`));
    }, REQUEST_TIMEOUT_MS);
  });

const fetchWithTimeout = async (url: string, init?: RequestInit) => {
  const fetchPromise = fetch(url, init);
  return Promise.race([fetchPromise, timeoutRequest(url)]);
};

const tryRequest = async (endpoint: string, init?: RequestInit) => {
  const errorMessages: string[] = [];

  for (const baseUrl of apiBaseCandidates) {
    try {
      const response = await fetchWithTimeout(`${baseUrl}${endpoint}`, init);
      if (!response.ok) {
        const payload = await parseResponseBody(response).catch(() => ({} as { error?: string; message?: string }));
        throw new Error(payload.error || payload.message || `Erro API: ${response.status}`);
      }

      return parseResponseBody(response);
    } catch (error) {
      const message = formatErrorMessage(error);

      errorMessages.push(`${baseUrl}${endpoint} → ${message}`);
    }
  }

  throw new Error(
    errorMessages.length > 0
      ? `Não foi possível conectar ao backend. Tentativas: ${errorMessages.join(' | ')}`
      : 'Não foi possível conectar ao backend.',
  );
};

export const api = {
  getHealth: async () => tryRequest('/health'),
  listProducts: async () => tryRequest('/products') as Promise<ProductListResponse>,
  getProduct: async (id: number) => tryRequest(`/products/${id}`) as Promise<ProductItem>,
};

