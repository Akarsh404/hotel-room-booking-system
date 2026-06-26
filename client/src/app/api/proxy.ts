import { NextRequest, NextResponse } from 'next/server';

const EXPRESS_API_URL = process.env.EXPRESS_API_URL || 'http://localhost:5000';

/**
 * Generic proxy handler that forwards requests from Next.js to the Express backend.
 * Handles auth token forwarding via cookies.
 */
async function proxyRequest(
  request: NextRequest,
  pathSegments: string[],
  baseApiPath: string
) {
  const path = pathSegments.join('/');
  const targetUrl = `${EXPRESS_API_URL}${baseApiPath}/${path}`;

  // Forward query params
  const url = new URL(targetUrl);
  request.nextUrl.searchParams.forEach((value, key) => {
    url.searchParams.set(key, value);
  });

  // Build headers — forward auth token from cookie
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const accessToken = request.cookies.get('access_token')?.value;
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  // Forward refresh token cookie for auth endpoints
  const refreshToken = request.cookies.get('refresh_token')?.value;
  if (refreshToken) {
    headers['Cookie'] = `refreshToken=${refreshToken}`;
  }

  // Build fetch options
  const fetchOptions: RequestInit = {
    method: request.method,
    headers,
  };

  // Include body for non-GET requests
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    try {
      const body = await request.text();
      if (body) fetchOptions.body = body;
    } catch {
      // No body
    }
  }

  try {
    const response = await fetch(url.toString(), fetchOptions);
    const data = await response.json();

    const nextResponse = NextResponse.json(data, { status: response.status });

    // If this is an auth response, handle cookies
    if (baseApiPath === '/api/auth') {
      // Forward set-cookie headers from Express
      const setCookieHeader = response.headers.get('set-cookie');
      if (setCookieHeader) {
        nextResponse.headers.set('set-cookie', setCookieHeader);
      }

      // If login/register response contains accessToken, set it as a cookie
      if (data.success && data.data?.accessToken) {
        nextResponse.cookies.set('access_token', data.data.accessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/',
          maxAge: 15 * 60, // 15 minutes
        });
      }

      // Handle refresh token from Express response cookies
      const expressRefreshCookie = response.headers.getSetCookie?.()?.find(
        (c) => c.startsWith('refreshToken=')
      );
      if (expressRefreshCookie) {
        // Extract the token value
        const tokenMatch = expressRefreshCookie.match(/refreshToken=([^;]+)/);
        if (tokenMatch) {
          nextResponse.cookies.set('refresh_token', tokenMatch[1], {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 7 * 24 * 60 * 60, // 7 days
          });
        }
      }

      // If logout, clear cookies
      if (path === 'logout') {
        nextResponse.cookies.delete('access_token');
        nextResponse.cookies.delete('refresh_token');
      }
    }

    return nextResponse;
  } catch (error) {
    console.error(`Proxy error for ${url}:`, error);
    return NextResponse.json(
      { success: false, message: 'Backend service unavailable' },
      { status: 503 }
    );
  }
}

export { proxyRequest };
