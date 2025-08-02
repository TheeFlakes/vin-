import { pb } from '$lib/pocketbase.js';
import { fail } from '@sveltejs/kit';

export async function load({ locals }) {
    try {
        // Get the current user
        const user = locals.user;
        
        if (!user) {
            return {
                user: null,
                error: 'User not authenticated'
            };
        }

        // Fetch complete user data with all fields
        const userRecord = await pb.collection('users').getOne(user.id, {
            expand: 'referredBy'
        });
        
        return {
            user: userRecord
        };
    } catch (error) {
        console.error('Error fetching user data:', error);
        return {
            user: null,
            error: 'Failed to load user data'
        };
    }
}

export const actions = {
    updateProfile: async ({ request, locals }) => {
        if (!locals.user) {
            return fail(401, {
                error: 'User not authenticated'
            });
        }

        const formData = await request.formData();
        const username = formData.get('username')?.toString();
        const email = formData.get('email')?.toString();

        if (!username || !email) {
            return fail(400, {
                error: 'Username and email are required'
            });
        }

        try {
            // Update user profile
            const updatedUser = await pb.collection('users').update(locals.user.id, {
                username,
                email
            });

            return {
                success: true,
                message: 'Profile updated successfully',
                user: updatedUser
            };
        } catch (error) {
            console.error('Error updating profile:', error);
            return fail(500, {
                error: 'Failed to update profile. Please try again.'
            });
        }
    }
}; 