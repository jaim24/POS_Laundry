import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/auth';

export function proxy(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value;
  const { pathname } = request.nextUrl;

  const payload = token ? verifyToken(token) : null;

  if (pathname === '/login') {
    if (payload) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();
  }

  if (pathname === '/') {
    if (payload) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    // Allow access to landing page without login
    return NextResponse.next();
  }

  if (!payload) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // RBAC Routing Protection
  const role = payload.role;

  // KURIR limits
  if (role === 'KURIR') {
    if (pathname.startsWith('/dashboard/reports') || 
        pathname.startsWith('/dashboard/services') ||
        pathname.startsWith('/dashboard/transactions')) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // KASIR limits
  if (role === 'KASIR') {
    if (pathname.startsWith('/dashboard/reports') || 
        pathname.startsWith('/dashboard/services')) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/dashboard/:path*', '/login'],
};
