import { pb } from '$lib/pocketbase.js';
import { error, redirect } from '@sveltejs/kit';

export async function load({ url, params }) {
    try {
        const courseId = url.searchParams.get('courseId');
        
        if (!courseId) {
            throw error(400, 'Course ID is required');
        }
        
        // Fetch the course data
        const course = await pb.collection('courses').getOne(courseId, {
            expand: 'category,instructor'
        });
        
        // Check if course is free
        if (!course.price || course.price === 0) {
            // Redirect to course learning page if it's free
            throw redirect(302, `/dashboard/courses/${courseId}/learn`);
        }
        
        return {
            course: course
        };
    } catch (err) {
        console.error('Error in checkout load:', err);
        
        if (err && err.status === 302) {
            throw err; // Re-throw redirects
        }
        
        if (err && err.status === 404) {
            throw error(404, 'Course not found');
        }
        
        throw error(500, 'Failed to load checkout page');
    }
} 