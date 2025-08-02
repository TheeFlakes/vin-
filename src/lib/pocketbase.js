import PocketBase from 'pocketbase';

const pbUrl = 'https://vin254.pockethost.io';

// Create a singleton instance
const pb = new PocketBase(pbUrl);

// Load authentication from cookie if available (client-side only)
if (typeof window !== 'undefined') {
  // Get the auth cookie
  const cookies = document.cookie.split(';');
  const authCookie = cookies.find(cookie => cookie.trim().startsWith('pb_auth_client='));
  
  if (authCookie) {
    try {
      const cookieValue = authCookie.split('=')[1];
      const authData = JSON.parse(decodeURIComponent(cookieValue));
      
      // Set the authentication in PocketBase
      if (authData.token && authData.model) {
        pb.authStore.save(authData.token, authData.model);
        console.log('Loaded authentication from cookie:', authData.model.email);
      }
    } catch (error) {
      console.error('Error loading authentication from cookie:', error);
    }
  }
}

// Export the instance
export { pb };

// Also export the URL for reference
export { pbUrl };

// Export a function to get the PocketBase instance
export function getPocketBase() {
  return pb;
} 