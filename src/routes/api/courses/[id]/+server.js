import { pb } from '$lib/pocketbase.js';
import { json } from '@sveltejs/kit';

export async function GET({ params }) {
    try {
        const courseId = params.id;
        
        // Fetch the specific course by ID
        const course = await pb.collection('courses').getOne(courseId, {
            expand: 'category,instructor'
        });
        
        return json({
            success: true,
            course: course
        });
    } catch (error) {
        console.error('Error fetching course:', error);
        
        // If course not found, return 404
        if (error && error.status === 404) {
            return json({
                success: false,
                error: 'Course not found'
            }, { status: 404 });
        }
        
        return json({
            success: false,
            error: 'Failed to load course'
        }, { status: 500 });
    }
} 