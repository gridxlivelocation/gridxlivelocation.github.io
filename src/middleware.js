import { NextResponse } from 'next/server';

export function middleware(request) {
  const response = NextResponse.next();

  // Set CORS headers for all API routes
  if (request.nextUrl.pathname.startsWith('/api')) {
    const allowedOrigins = ['https://paddockgridx.app', 'http://localhost:3000'];
    const origin = request.headers.get('origin');

    if (origin && allowedOrigins.includes(origin)) {
      response.headers.append('Access-Control-Allow-Origin', origin);
    } else {
      // Fallback for origins not explicitly allowed, or for when origin header is not present
      // You might want to remove this else block in production for stricter security
      response.headers.append('Access-Control-Allow-Origin', 'https://paddockgridx.app'); // Or a default allowed origin
    }

    response.headers.append('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.append('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    response.headers.append('Access-Control-Max-Age', '86400'); // Cache preflight requests for 24 hours
  }




  
  return response;
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: '/api/:path*', // This ensures middleware only runs for /api routes
};
