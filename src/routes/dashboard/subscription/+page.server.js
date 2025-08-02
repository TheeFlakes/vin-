import { pb } from '$lib/pocketbase.js';

export async function load({ locals }) {
    try {
        // Get the current user
        const user = locals.user;
        
        if (!user) {
            // Return empty subscriptions when no user is authenticated
            return {
                subscriptions: [],
                error: null
            };
        }

        // Fetch user subscriptions with course details
        const records = await pb.collection('subscriptions').getList(1, 50, {
            filter: `user = "${user.id}"`,
            expand: 'course',
            sort: '-created'
        });
        
        return {
            subscriptions: records.items || []
        };
    } catch (error) {
        console.error('Error fetching subscriptions:', error);
        return {
            subscriptions: [],
            error: 'Failed to load subscriptions'
        };
    }
} 