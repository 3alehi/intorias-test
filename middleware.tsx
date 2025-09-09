import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token');
  const { pathname } = request.nextUrl;

  if (
    !token &&
    ['/profile', '/payment', '/shipping'].some((path) =>
      pathname.startsWith(path)
    )
  ) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (token && (pathname === '/login')) {
    return NextResponse.redirect(new URL('/profile/me', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/login', '/register', '/profile/:path*', '/payment', '/shipping'],
};
