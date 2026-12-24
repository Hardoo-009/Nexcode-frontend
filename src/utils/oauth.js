import axiosClient from './axiosClient';

function getApiBaseUrl() {
  const raw =
    axiosClient.defaults.baseURL ||
    import.meta.env.VITE_API_URL ||
    'http://localhost:3000';
  return String(raw).replace(/\/+$/, '');
}

export function getOAuthUrl(provider) {
  return `${getApiBaseUrl()}/user/auth/${provider}`;
}
