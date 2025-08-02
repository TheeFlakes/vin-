import { pb } from '$lib/pocketbase.js';
import { error } from '@sveltejs/kit';

export async function load({ params, locals }: { params: { id: string }, locals: any }) {
    try {
        const courseId = params.id;
        console.log('Loading course with ID:', courseId);
        
        // First, try to fetch just the course to see if that works
        let course;
        try {
            course = await pb.collection('courses').getOne(courseId);
            console.log('Course loaded successfully:', course.title);
        } catch (courseError: any) {
            console.error('Error loading course:', courseError);
            if (courseError.status === 404) {
                throw error(404, 'Course not found');
            }
            throw error(500, `Failed to load course: ${courseError.message}`);
        }
        
        // Check if user is authenticated
        const user = locals.user || pb.authStore.model;
        if (!user) {
            throw error(401, 'Please log in to access this course');
        }
        
        // Check if course is free or if user is enrolled
        let isEnrolled = false;
        if (course.price && course.price > 0) {
            // Check enrollment for paid courses
            try {
                const enrollment = await pb.collection('enrollments').getFirstListItem(
                    `user = "${user.id}" && course = "${courseId}" && status = "active"`
                );
                isEnrolled = true;
            } catch (enrollmentError) {
                // User is not enrolled in this paid course
                throw error(403, 'Please purchase this course to access it');
            }
        } else {
            // Free course - user can access
            isEnrolled = true;
        }
        
        // Then try to fetch lessons separately
        let lessons: any[] = [];
        try {
            lessons = await pb.collection('course_lessons').getFullList({
                filter: `module = "${courseId}"`,
                sort: 'order'
            });
            console.log('Lessons loaded:', lessons.length);
        } catch (lessonError) {
            console.warn('No lessons found or course_lessons collection does not exist:', lessonError);
            // Continue without lessons - they will be empty
        }
        
        return {
            course: course,
            lessons: lessons,
            isEnrolled: isEnrolled
        };
    } catch (err: any) {
        console.error('Error in load function:', err);
        
        // If it's already a SvelteKit error, re-throw it
        if (err.status && err.body) {
            throw err;
        }
        
        // Otherwise, create a new error
        if (err.status === 404) {
            throw error(404, 'Course not found');
        }
        
        throw error(500, `Failed to load course data: ${err.message}`);
    }
} 