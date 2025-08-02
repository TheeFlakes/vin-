import { json } from '@sveltejs/kit';
import { getPocketBase } from '$lib/pocketbase';

export async function POST({ request, cookies }) {
  const pb = getPocketBase();
  const { email, password } = await request.json();

  try {
    console.log('Attempting authentication for:', email);
    const authData = await pb.collection('users').authWithPassword(email, password);
    console.log('Authentication successful for user:', authData.record.email);
    console.log('PocketBase auth store model:', pb.authStore.model);

    // Set auth cookie for server-side authentication (httpOnly)
    const cookieData = {
      token: pb.authStore.token,
      model: pb.authStore.model
    };
    cookies.set('pb_auth', JSON.stringify(cookieData), {
      path: '/',
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production'
    });

    // Also set a non-httpOnly cookie for client-side PocketBase
    cookies.set('pb_auth_client', JSON.stringify(cookieData), {
      path: '/',
      httpOnly: false,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production'
    });

    return json({
      success: true,
      user: authData.record,
      token: pb.authStore.token
    });
  } catch (error) {
    console.error('Login error:', error);
    return json({
      success: false,
      error: error instanceof Error ? error.message : 'Invalid email or password'
    }, { status: 401 });
  }
}

export async function DELETE({ cookies }) {
  // Clear auth cookies
  cookies.delete('pb_auth', { path: '/' });
  cookies.delete('pb_auth_client', { path: '/' });
  
  return json({
    success: true,
    message: 'Logged out successfully'
  });
} 