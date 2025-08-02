import { pb } from '$lib/pocketbase.js';

export async function load() {
    try {
        // Fetch all courses from the courses collection
        const records = await pb.collection('courses').getList(1, 50, {
            sort: '-created'
        });
        
        return {
            courses: records.items
        };
    } catch (error) {
        console.error('Error fetching courses:', error);
        return {
            courses: [],
            error: 'Failed to load courses'
        };
    }
} 