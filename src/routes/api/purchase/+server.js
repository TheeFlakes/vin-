import { pb } from '$lib/pocketbase.js';
import { json } from '@sveltejs/kit';

export async function POST({ request }) {
    try {
        const { courseId, userId, paymentData } = await request.json();
        
        if (!courseId || !userId) {
            return json({ success: false, error: 'Missing required data' }, { status: 400 });
        }
        
        // Here you would typically:
        // 1. Process payment with your payment processor (Stripe, PayPal, etc.)
        // 2. Verify payment was successful
        // 3. Create enrollment record
        
        // For now, we'll simulate a successful purchase
        const enrollmentData = {
            user: userId,
            course: courseId,
            enrolledAt: new Date().toISOString(),
            status: 'active',
            paymentStatus: 'completed',
            paymentAmount: paymentData?.amount || 0
        };
        
        // Create enrollment record in PocketBase
        const enrollment = await pb.collection('enrollments').create(enrollmentData);
        
        return json({
            success: true,
            enrollment: enrollment,
            message: 'Course purchased successfully'
        });
        
    } catch (error) {
        console.error('Purchase error:', error);
        return json({
            success: false,
            error: 'Failed to process purchase'
        }, { status: 500 });
    }
} 