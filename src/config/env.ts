import Constants from 'expo-constants';

const normalizeBase = (value: string) => {
  const trimmed = value.trim().replace(/\/+$/, '');

  try {
    const url = new URL(trimmed);

    if (!url.pathname || url.pathname === '/') {
      url.pathname = '/api';
    } else if (!url.pathname.startsWith('/api')) {
      url.pathname = `/api${url.pathname.startsWith('/') ? url.pathname : `/${url.pathname}`}`;
    }

    return url.toString().replace(/\/+$/, '');
  } catch {
    return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
  }
};

const isLoopbackUrl = (value: string) => /https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/i.test(value);

const getRuntimeHostFromExpo = () => {
  const legacyDebuggerHost = (Constants as typeof Constants & {
    manifest?: { debuggerHost?: string };
  }).manifest?.debuggerHost;

  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoClient?.hostUri ||
    legacyDebuggerHost ||
    '';

  if (!hostUri) {
    return null;
  }

  const [host] = hostUri.split(':');
  return host || null;
};

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
const runtimeHost = getRuntimeHostFromExpo();
const localNetworkApiUrls = runtimeHost
  ? [`http://${runtimeHost}:3002/api`, `http://${runtimeHost}:3001/api`]
  : [];

const preferredApiUrls = [
  ...localNetworkApiUrls,
  configuredApiUrl && !isLoopbackUrl(configuredApiUrl) ? configuredApiUrl : null,
  configuredApiUrl,
  'http://10.0.2.2:3002/api',
  'http://10.0.2.2:3001/api',
  'http://127.0.0.1:3002/api',
  'http://127.0.0.1:3001/api',
  'http://localhost:3002/api',
  'http://localhost:3001/api',
];

export const apiBaseCandidates = preferredApiUrls
  .filter((value): value is string => Boolean(value && value.length > 0))
  .map(normalizeBase)
  .filter((value, index, all) => all.indexOf(value) === index);
