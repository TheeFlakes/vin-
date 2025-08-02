import { pb } from '$lib/pocketbase.js';
import { json } from '@sveltejs/kit';

export async function GET({ params }) {
    try {
        const courseId = params.id;
        
        // Fetch lessons for the specific course
        const lessons = await pb.collection('course_lessons').getFullList({
            filter: `module = "${courseId}"`,
            sort: 'order',
            expand: 'module'
        });
        
        return json({
            success: true,
            lessons: lessons
        });
    } catch (error) {
        console.error('Error fetching lessons:', error);
        return json({
            success: false,
            error: 'Failed to load lessons',
            lessons: []
        }, { status: 500 });
    }
} 