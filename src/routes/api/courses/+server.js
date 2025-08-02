import { pb } from '$lib/pocketbase.js';
import { json } from '@sveltejs/kit';

export async function GET() {
    try {
        // Fetch all courses from the courses collection
        const records = await pb.collection('courses').getList(1, 50, {
            sort: '-created'
        });
        
        return json({
            success: true,
            courses: records.items,
            total: records.totalItems
        });
    } catch (error) {
        console.error('Error fetching courses:', error);
        return json({
            success: false,
            error: 'Failed to load courses',
            courses: []
        }, { status: 500 });
    }
} 