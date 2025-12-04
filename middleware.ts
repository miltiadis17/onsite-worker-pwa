import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware for authentication check
 *
 * Protects app routes and redirects unauthenticated users to technician selection.
 * Uses cookies to maintain auth state since localStorage is not available in middleware.
 */

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public paths that don't require authentication
  const publicPaths = [
    '/_next',
    '/api',
    '/favicon.ico',
    '/manifest.json',
    '/sw.js',
    '/workbox-',
  ];

  // Check if path is public
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));
  if (isPublicPath) {
    return NextResponse.next();
  }

  // Auth paths (login/select technician)
  const isAuthPath = pathname.startsWith('/select-technician');

  // Check if user is authenticated via cookie
  const masterId = request.cookies.get('master-id')?.value;
  const isAuthenticated = !!masterId;

  // Redirect authenticated users away from auth pages
  if (isAuthPath && isAuthenticated) {
    return NextResponse.redirect(new URL('/jobs', request.url));
  }

  // Redirect unauthenticated users to auth page
  if (!isAuthPath && !isAuthenticated) {
    return NextResponse.redirect(new URL('/select-technician', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
