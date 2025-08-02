import { pb } from '$lib/pocketbase.js';
import { json } from '@sveltejs/kit';

export async function GET() {
    try {
        // Test basic connection by trying to get a list of courses
        const courses = await pb.collection('courses').getList(1, 1);
        
        // Test lessons collection
        let lessonsTest = null;
        try {
            const lessons = await pb.collection('course_lessons').getList(1, 1);
            lessonsTest = {
                success: true,
                count: lessons.totalItems,
                sample: lessons.items[0] || null
            };
        } catch (lessonError: any) {
            lessonsTest = {
                success: false,
                error: lessonError.message
            };
        }

        // Test users collection
        let usersTest = null;
        try {
            const users = await pb.collection('users').getList(1, 1);
            usersTest = {
                success: true,
                count: users.totalItems,
                sample: users.items[0] || null
            };
        } catch (userError: any) {
            usersTest = {
                success: false,
                error: userError.message
            };
        }

        // Test subscriptions collection
        let subscriptionsTest = null;
        try {
            const subscriptions = await pb.collection('subscriptions').getList(1, 1);
            subscriptionsTest = {
                success: true,
                count: subscriptions.totalItems,
                sample: subscriptions.items[0] || null
            };
        } catch (subscriptionError: any) {
            subscriptionsTest = {
                success: false,
                error: subscriptionError.message
            };
        }
        
        return json({
            success: true,
            message: 'PocketBase connection is working',
            coursesCount: courses.totalItems,
            sampleCourse: courses.items[0] || null,
            lessonsTest: lessonsTest,
            usersTest: usersTest,
            subscriptionsTest: subscriptionsTest
        });
    } catch (error: any) {
        console.error('PocketBase connection test failed:', error);
        
        return json({
            success: false,
            error: error.message,
            status: error.status,
            details: error.data
        }, { status: 500 });
    }
} 