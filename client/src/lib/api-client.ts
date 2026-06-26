// ============================================================
// API Client — Centralized Fetch Wrapper
// ============================================================

import type { ApiResponse } from '@/types';

type RequestMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal;
}

// Token stored in memory (no localStorage — more secure)
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

/**
 * Build query string from params object, filtering undefined values.
 */
function buildQueryString(params?: Record<string, string | number | boolean | undefined>): string {
  if (!params) return '';
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== '' && v !== null
  );
  if (entries.length === 0) return '';
  const searchParams = new URLSearchParams();
  entries.forEach(([k, v]) => searchParams.append(k, String(v)));
  return `?${searchParams.toString()}`;
}

/**
 * Core request function.
 */
async function request<T>(
  method: RequestMethod,
  url: string,
  body?: unknown,
  options?: RequestOptions
): Promise<ApiResponse<T>> {
  const queryString = buildQueryString(options?.params);
  const fullUrl = `${url}${queryString}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options?.headers,
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  try {
    const res = await fetch(fullUrl, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'include', // send httpOnly cookies
      signal: options?.signal,
    });

    // Attempt to parse JSON
    const data = await res.json().catch(() => ({
      success: false,
      message: 'Failed to parse server response',
    }));

    // Handle 401 — try refreshing
    if (res.status === 401 && !fullUrl.includes('/api/auth/refresh')) {
      const refreshed = await refreshToken();
      if (refreshed) {
        // Retry original request with new token
        headers['Authorization'] = `Bearer ${accessToken}`;
        const retryRes = await fetch(fullUrl, {
          method,
          headers,
          body: body ? JSON.stringify(body) : undefined,
          credentials: 'include',
        });
        return await retryRes.json().catch(() => ({
          success: false,
          message: 'Failed to parse server response',
        }));
      }
    }

    return data as ApiResponse<T>;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return { success: false, message: 'Request was cancelled' };
    }
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Network error',
    };
  }
}

/**
 * Attempt to refresh the access token using the httpOnly refresh cookie.
 */
async function refreshToken(): Promise<boolean> {
  try {
    const res = await fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include',
    });
    const data = await res.json();
    if (data.success && data.data?.accessToken) {
      setAccessToken(data.data.accessToken);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

// ----- Public API methods -----

export const api = {
  get<T>(url: string, options?: RequestOptions) {
    return request<T>('GET', url, undefined, options);
  },
  post<T>(url: string, body?: unknown, options?: RequestOptions) {
    return request<T>('POST', url, body, options);
  },
  put<T>(url: string, body?: unknown, options?: RequestOptions) {
    return request<T>('PUT', url, body, options);
  },
  patch<T>(url: string, body?: unknown, options?: RequestOptions) {
    return request<T>('PATCH', url, body, options);
  },
  del<T>(url: string, options?: RequestOptions) {
    return request<T>('DELETE', url, undefined, options);
  },
};
