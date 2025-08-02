import { pb } from '$lib/pocketbase.js';
import { json } from '@sveltejs/kit';

// Get user progress for a course
export async function GET({ url }: { url: URL }) {
    try {
        const courseId = url.searchParams.get('courseId');
        const userId = url.searchParams.get('userId');
        
        if (!courseId || !userId) {
            return json({
                success: false,
                error: 'Course ID and User ID are required'
            }, { status: 400 });
        }
        
        // Try to find existing progress
        const progress = await pb.collection('user_progress').getFirstListItem(
            `user = "${userId}" && course = "${courseId}"`,
            { expand: 'course,current_lesson,user' }
        );
        
        return json({
            success: true,
            progress: progress
        });
    } catch (error: any) {
        // If no progress found, return null
        if (error.status === 404) {
            return json({
                success: true,
                progress: null
            });
        }
        
        console.error('Error fetching user progress:', error);
        return json({
            success: false,
            error: 'Failed to load user progress'
        }, { status: 500 });
    }
}

// Create or update user progress
export async function POST({ request }: { request: Request }) {
    try {
        const data = await request.json();
        const { userId, courseId, completedLessons, currentLesson, completionPercentage } = data;
        
        if (!userId || !courseId) {
            return json({
                success: false,
                error: 'User ID and Course ID are required'
            }, { status: 400 });
        }
        
        // Check if progress already exists
        try {
            const existingProgress = await pb.collection('user_progress').getFirstListItem(
                `user = "${userId}" && course = "${courseId}"`
            );
            
            // Update existing progress
            const updatedProgress = await pb.collection('user_progress').update(existingProgress.id, {
                completed_lessons: JSON.stringify(completedLessons),
                current_lesson: currentLesson,
                completion_percentage: completionPercentage,
                last_accessed: new Date().toISOString()
            });
            
            return json({
                success: true,
                progress: updatedProgress
            });
        } catch (error: any) {
            if (error.status === 404) {
                // Create new progress
                const newProgress = await pb.collection('user_progress').create({
                    user: userId,
                    course: courseId,
                    completed_lessons: JSON.stringify(completedLessons || []),
                    current_lesson: currentLesson,
                    completion_percentage: completionPercentage || 0,
                    last_accessed: new Date().toISOString()
                });
                
                return json({
                    success: true,
                    progress: newProgress
                });
            }
            throw error;
        }
    } catch (error: any) {
        console.error('Error updating user progress:', error);
        return json({
            success: false,
            error: 'Failed to update user progress'
        }, { status: 500 });
    }
} 