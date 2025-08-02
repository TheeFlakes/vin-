import { json } from '@sveltejs/kit';
import { pb } from '$lib/pocketbase.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  // If no user is authenticated, return default data
  if (!locals.user) {
    return json({
      walletBalance: 0,
      totalCommissions: 0,
      commissionHistory: []
    });
  }

  try {
    // Get user's wallet data
    const userRecord = await pb.collection('users').getOne(locals.user.id);
    const walletBalance = userRecord.walletBalance || 0;
    const commissionsEarned = userRecord.commissionsEarned || 0;

    // Get commission history
    const commissionHistory = await pb.collection('subscriptions').getList(1, 50, {
      filter: `referrer = "${locals.user.id}" && status = "active"`,
      expand: 'user,course',
      sort: '-created'
    });

    return json({
      walletBalance,
      totalCommissions: commissionsEarned,
      commissionHistory: commissionHistory.items
    });
  } catch (error) {
    console.error('Error fetching wallet data:', error);
    return json({ error: 'Failed to fetch wallet data' }, { status: 500 });
  }
};

export const POST: RequestHandler = async ({ request, locals }) => {
  if (!locals.user) {
    return json({ error: 'Please log in to perform wallet actions' }, { status: 401 });
  }

  try {
    const { action, amount } = await request.json();

    if (action === 'withdraw' && amount) {
      // This is a placeholder for withdrawal functionality
      // In a real implementation, you would integrate with a payment processor
      return json({ 
        success: true, 
        message: 'Withdrawal request submitted (coming soon)',
        amount 
      });
    }

    return json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error processing wallet action:', error);
    return json({ error: 'Failed to process wallet action' }, { status: 500 });
  }
}; 