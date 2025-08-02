import type { Handle } from '@sveltejs/kit';
import { redirect } from '@sveltejs/kit';
import PocketBase from 'pocketbase';

const pbUrl = 'https://vin254.pockethost.io';

export const handle: Handle = async ({ event, resolve }) => {
  console.log('Hooks - Request path:', event.url.pathname);

  // Create a new PocketBase instance for this request
  const pb = new PocketBase(pbUrl);

  // Check for auth token in cookies (try both server and client cookies)
  let authCookie = event.cookies.get('pb_auth');
  if (!authCookie) {
    authCookie = event.cookies.get('pb_auth_client');
  }
  
  if (authCookie) {
    try {
      // Parse the auth cookie and set it in PocketBase
      const authData = JSON.parse(authCookie);
      pb.authStore.save(authData.token, authData.model);
      console.log('Auth token found and set:', pb.authStore.model?.email);
    } catch (error) {
      console.error('Error parsing auth cookie:', error);
      // Clear invalid cookies
      event.cookies.delete('pb_auth', { path: '/' });
      event.cookies.delete('pb_auth_client', { path: '/' });
    }
  }

  // Attach user and pb instance to locals for use in load functions
  event.locals.user = pb.authStore.model;
  event.locals.pb = pb;

  // Route protection logic
  const pathname = event.url.pathname;
  
  // Define routes that don't require authentication
  const publicRoutes = [
    '/',
    '/login',
    '/register',
    '/api/auth',
    '/api/test-connection'
  ];
  
  // Check if current path is a public route
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));
  
  // If not a public route and user is not authenticated, redirect to login
  if (!isPublicRoute && !pb.authStore.isValid) {
    console.log('User not authenticated, redirecting to login');
    throw redirect(302, '/login');
  }

  // For API routes, don't redirect but return error responses
  if (pathname.startsWith('/api/') && !pb.authStore.isValid) {
    // Let API routes handle their own authentication
    console.log('API route accessed without authentication');
  }

  const response = await resolve(event);

  // Update the auth cookies if the auth store changed
  if (pb.authStore.isValid) {
    const authData = {
      token: pb.authStore.token,
      model: pb.authStore.model
    };
    response.headers.set('Set-Cookie', [
      `pb_auth=${JSON.stringify(authData)}; Path=/; HttpOnly; SameSite=Strict`,
      `pb_auth_client=${JSON.stringify(authData)}; Path=/; SameSite=Strict`
    ].join(', '));
  } else {
    // Clear the auth cookies if user is not authenticated
    response.headers.set('Set-Cookie', [
      'pb_auth=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0',
      'pb_auth_client=; Path=/; SameSite=Strict; Max-Age=0'
    ].join(', '));
  }

  return response;
}; 