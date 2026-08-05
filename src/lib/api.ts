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

let _preferredBaseUrl: string | null = null;

const fetchWithTimeout = async (url: string, init?: RequestInit) => {
  return new Promise<Response>((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new Error(`Timeout após ${REQUEST_TIMEOUT_MS}ms em ${url}`));
    }, REQUEST_TIMEOUT_MS);

    fetch(url, init)
      .then((response) => {
        clearTimeout(timeoutId);
        resolve(response);
      })
      .catch((error) => {
        clearTimeout(timeoutId);
        reject(error);
      });
  });
};

const resolveBaseUrl = () => apiBaseCandidates[0];

const orderedBaseCandidates = () => {
  if (!_preferredBaseUrl) {
    return apiBaseCandidates;
  }

  return [_preferredBaseUrl, ...apiBaseCandidates.filter((base) => base !== _preferredBaseUrl)];
};

const resolveApiOrigin = (baseUrl?: string | null) => {
  const base = baseUrl || resolveBaseUrl();
  if (!base) return null;

  try {
    const parsed = new URL(base);
    return parsed.origin;
  } catch {
    return null;
  }
};

const isLoopbackAbsoluteUrl = (value: string) => {
  try {
    const parsed = new URL(value);
    return parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1' || parsed.hostname === '10.0.2.2';
  } catch {
    return false;
  }
};

const rebaseAbsoluteUrl = (value: string, baseUrl?: string) => {
  const origin = resolveApiOrigin(baseUrl);
  if (!origin) return value;

  try {
    const parsed = new URL(value);
    return `${origin}${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return value;
  }
};

const absolutizeImageUrl = (value: unknown, baseUrl?: string): unknown => {
  if (typeof value !== 'string' || !value) return value;
  if (value.startsWith('data:')) {
    return value;
  }

  if (value.startsWith('http://') || value.startsWith('https://')) {
    if (isLoopbackAbsoluteUrl(value)) {
      return rebaseAbsoluteUrl(value, baseUrl);
    }
    return value;
  }

  if (value.startsWith('/uploads/')) {
    const origin = resolveApiOrigin(baseUrl);
    if (!origin) return value;
    return `${origin}${value}`;
  }

  const base = baseUrl || resolveBaseUrl();
  if (!base) return value;
  return `${base}${value.startsWith('/') ? value : `/${value}`}`;
};

const normalizePayloadImageUrl = <T>(payload: T, baseUrl?: string): T => {
  if (!payload || typeof payload !== 'object') return payload;

  if (Array.isArray(payload)) {
    return payload.map((item) => normalizePayloadImageUrl(item, baseUrl)) as T;
  }

  const obj = payload as Record<string, unknown>;
  const cloned: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (key === 'image_url') {
      cloned[key] = absolutizeImageUrl(value, baseUrl);
      continue;
    }

    if (Array.isArray(value)) {
      cloned[key] = value.map((entry) => normalizePayloadImageUrl(entry, baseUrl));
      continue;
    }

    if (value && typeof value === 'object') {
      cloned[key] = normalizePayloadImageUrl(value, baseUrl);
      continue;
    }

    cloned[key] = value;
  }

  return cloned as T;
};

type RequestResult<T> = {
  payload: T;
  baseUrl: string;
};

type ApiRequestOptions = RequestInit & {
  suppressErrorLog?: boolean;
};

const tryRequest = async <T = unknown>(endpoint: string, init?: ApiRequestOptions): Promise<RequestResult<T>> => {
  const networkErrors: string[] = [];

  for (const baseUrl of orderedBaseCandidates()) {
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
        () => ({} as { error?: string; message?: string; details?: string }),
      );
      const errorMsg = payload?.error || payload?.message || payload?.details || `Erro API: ${response.status}`;
      if (!init?.suppressErrorLog) {
        console.error(`[API ERROR] ${response.status} ${endpoint}:`, errorMsg);
      }
      throw new Error(errorMsg);
    }

    const payload = await parseResponseBody(response) as T;
    _preferredBaseUrl = baseUrl;
    return { payload, baseUrl };
  }

  // Todos os candidatos falharam por problemas de rede/timeout
  throw new Error(
    networkErrors.length > 0
      ? `Não foi possível conectar ao backend. Tentativas: ${networkErrors.join(' | ')}`
      : 'Não foi possível conectar ao backend.',
  );
};

export const api = {
  getHealth: async () => (await tryRequest('/health')).payload,
  listProducts: async () => {
    const { payload, baseUrl } = await tryRequest<ProductListResponse>('/products');
    return normalizePayloadImageUrl(payload, baseUrl);
  },
  getProduct: async (id: number) => {
    const { payload, baseUrl } = await tryRequest<ProductItem>(`/products/${id}`);
    return normalizePayloadImageUrl(payload, baseUrl);
  },
};

// ─── Utilitário genérico (equivalente ao apiRequest do web) ──────────────────
// O token é injetado pelo caller via options.headers ou pode ser configurado
// globalmente através de setAuthToken abaixo.

let _authToken: string | null = null;

const normalizeToken = (token: string | null) => {
  if (!token) return null;

  const trimmedToken = token.trim();
  const withoutBearer = trimmedToken.replace(/^Bearer\s+/i, '');

  if ((withoutBearer.startsWith('"') && withoutBearer.endsWith('"')) || (withoutBearer.startsWith("'") && withoutBearer.endsWith("'"))) {
    return withoutBearer.slice(1, -1).trim();
  }

  return withoutBearer;
};

export const setAuthToken = (token: string | null) => {
  _authToken = normalizeToken(token);
};

export const apiRequest = async <T = unknown>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<T> => {
  const { suppressErrorLog, ...requestInit } = options;
  const isFormData = typeof FormData !== 'undefined' && requestInit.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(requestInit.headers as Record<string, string>),
  };

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (_authToken) {
    headers['Authorization'] = `Bearer ${_authToken}`;
  }

  const { payload, baseUrl } = await tryRequest<T>(endpoint, { ...requestInit, headers, suppressErrorLog });
  return normalizePayloadImageUrl(payload, baseUrl);
};

