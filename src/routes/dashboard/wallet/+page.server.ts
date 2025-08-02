import type { PageServerLoad } from './$types';
import { pb } from '$lib/pocketbase.js';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals }) => {
  // If no user is authenticated, return default data
  if (!locals.user) {
    return {
      walletBalance: 0,
      totalCommissions: 0,
      commissionHistory: []
    };
  }

  try {
    // Get wallet balance and commissions earned from user record
    const userRecord = await pb.collection('users').getOne(locals.user.id);
    const walletBalance = userRecord.walletBalance || 0;
    const commissionsEarned = userRecord.commissionsEarned || 0;

    // Get commission history from subscriptions where this user is the referrer
    const commissionHistory = await pb.collection('subscriptions').getList(1, 50, {
      filter: `paidTo = "${locals.user.id}"`,
      expand: 'user,course',
      sort: '-created'
    });

    return {
      walletBalance,
      totalCommissions: commissionsEarned,
      commissionHistory: commissionHistory.items
    };
  } catch (error) {
    console.error('Error loading wallet data:', error);
    return {
      walletBalance: 0,
      totalCommissions: 0,
      commissionHistory: []
    };
  }
}; 