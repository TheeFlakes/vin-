import { pb } from '$lib/pocketbase.js';
import { error } from '@sveltejs/kit';

export async function load({ params, locals }) {
    try {
        const courseId = params.id;
        
        // Fetch the specific course by ID
        const course = await pb.collection('courses').getOne(courseId, {
            expand: 'category,instructor'
        });
        
        // Check enrollment status
        let isEnrolled = false;
        const user = locals.user || pb.authStore.model;
        
        if (user) {
            if (!course.price || course.price === 0) {
                // Free course - user can access
                isEnrolled = true;
            } else {
                // Check if user is enrolled in paid course
                try {
                    const enrollment = await pb.collection('enrollments').getFirstListItem(
                        `user = "${user.id}" && course = "${courseId}" && status = "active"`
                    );
                    isEnrolled = true;
                } catch (enrollmentError) {
                    // User is not enrolled
                    isEnrolled = false;
                }
            }
        }
        
        return {
            course: course,
            isEnrolled: isEnrolled
        };
    } catch (err) {
        console.error('Error fetching course:', err);
        
        // If course not found, throw 404 error
        if (err && err.status === 404) {
            throw error(404, 'Course not found');
        }
        
        throw error(500, 'Failed to load course');
    }
} 