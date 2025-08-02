import { pb } from '$lib/pocketbase.js';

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