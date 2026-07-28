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

const REQUEST_TIMEOUT_MS = 10000;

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
  const networkErrors: string[] = [];

  for (const baseUrl of apiBaseCandidates) {
    let response: Response;
    try {
      response = await fetchWithTimeout(`${baseUrl}${endpoint}`, init);
    } catch (networkError) {
      // Falha de rede ou timeout → tenta o próximo candidato
      networkErrors.push(`${baseUrl}${endpoint} → ${formatErrorMessage(networkError)}`);
      continue;
    }

    // O servidor respondeu (qualquer status) → não tenta outros candidatos
    if (!response.ok) {
      const payload = await parseResponseBody(response).catch(
        () => ({} as { error?: string; message?: string }),
      );
      throw new Error(payload?.error || payload?.message || `Erro API: ${response.status}`);
    }

    return parseResponseBody(response);
  }

  // Todos os candidatos falharam por problemas de rede/timeout
  throw new Error(
    networkErrors.length > 0
      ? `Não foi possível conectar ao backend. Tentativas: ${networkErrors.join(' | ')}`
      : 'Não foi possível conectar ao backend.',
  );
};

export const api = {
  getHealth: async () => tryRequest('/health'),
  listProducts: async () => tryRequest('/products') as Promise<ProductListResponse>,
  getProduct: async (id: number) => tryRequest(`/products/${id}`) as Promise<ProductItem>,
};

// ─── Utilitário genérico (equivalente ao apiRequest do web) ──────────────────
// O token é injetado pelo caller via options.headers ou pode ser configurado
// globalmente através de setAuthToken abaixo.

let _authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  _authToken = token;
};

export const apiRequest = async <T = unknown>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (_authToken) {
    headers['Authorization'] = `Bearer ${_authToken}`;
  }

  return tryRequest(endpoint, { ...options, headers }) as Promise<T>;
};

