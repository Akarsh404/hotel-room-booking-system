import { NextRequest, NextResponse } from 'next/server';

const EXPRESS_API_URL = process.env.EXPRESS_API_URL || 'http://localhost:5000';

// GET /api/rooms — public, no auth needed
export async function GET(request: NextRequest) {
  const url = new URL(`${EXPRESS_API_URL}/api/rooms`);
  request.nextUrl.searchParams.forEach((value, key) => {
    url.searchParams.set(key, value);
  });

  try {
    const response = await fetch(url.toString(), {
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ success: false, message: 'Backend service unavailable' }, { status: 503 });
  }
}

// POST /api/rooms — admin only
export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get('access_token')?.value;
  const body = await request.text();

  try {
    const response = await fetch(`${EXPRESS_API_URL}/api/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body,
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ success: false, message: 'Backend service unavailable' }, { status: 503 });
  }
}
