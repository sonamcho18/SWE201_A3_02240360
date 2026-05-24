import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, REQUEST_TIMEOUT } from '../config';
import type { ApiError } from '../types';

/** Single shared axios instance: base URL, timeout, and token injection in one place. */
const client: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: { 'Content-Type': 'application/json' },
});

let authToken: string | null = null;

/** Update the token used for the Authorization header (called after login/logout). */
export function setAuthToken(token: string | null): void {
  authToken = token;
}

client.interceptors.request.use((cfg: InternalAxiosRequestConfig) => {
  if (authToken) {
    cfg.headers.Authorization = `Bearer ${authToken}`;
  }
  return cfg;
});

/** Turn any failure into a consistent shape so the UI can show the right message. */
function normalizeError(error: unknown): ApiError {
  if (axios.isCancel(error)) {
    return { type: 'cancel', message: 'Request cancelled.' };
  }
  const e = error as AxiosError<{ message?: string; error?: string }>;
  if (e.code === 'ECONNABORTED') {
    return { type: 'timeout', message: 'The request timed out. Please try again.' };
  }
  if (!e.response) {
    return {
      type: 'network',
      message: 'Network error. Check your connection and that the backend is running.',
    };
  }
  const status = e.response.status;
  const data = e.response.data;
  const serverMsg = data && (data.message || data.error);
  return { type: 'server', status, message: serverMsg || `Server responded with status ${status}.` };
}

client.interceptors.response.use(
  (res) => res,
  (error: unknown) => Promise.reject(normalizeError(error))
);

export default client;
