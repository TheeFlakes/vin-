import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

/**
 * Support Messages Collection Schema (PocketBase)
 * 
 * Collection name: support_messages
 * 
 * Fields:
 * - id (auto-generated)
 * - sender (relation to users collection) - The user who sent the message
 * - subject (text, required, 3-200 chars) - Subject of the support message
 * - message (text, required, 10-2000 chars) - The actual message content
 * - status (select: pending, replied) - Current status of the message
 * - adminReply (text, optional) - Admin's response to the message
 * - created (auto-generated)
 * - updated (auto-generated)
 * 
 * Create this collection in your PocketBase admin panel with the above fields.
 */

export const load: PageServerLoad = async ({ locals }) => {
  console.log('Support page load - locals.user:', locals.user);
  
  if (!locals.user) {
    return {
      messages: [],
      user: null,
      error: 'User not authenticated'
    };
  }
  
  try {
    // Check if the collection exists first
    try {
      await locals.pb.collection('support_messages').getList(1, 1);
    } catch (collectionError) {
      console.log('Support messages collection does not exist yet. Please create it in PocketBase admin panel.');
      return {
        messages: [],
        user: locals.user,
        collectionError: 'Support system is being set up. Please try again later.'
      };
    }
    
    // Get all support messages for the current user
    const messages = await locals.pb.collection('support_messages').getList(1, 50, {
      sort: '-created',
      filter: `sender="${locals.user.id}"`
    });
    
    return {
      messages: messages.items,
      user: locals.user
    };
  } catch (error) {
    console.error('Failed to load support messages:', error);
    return {
      messages: [],
      user: locals.user,
      error: 'Failed to load support messages. Please try again.'
    };
  }
};

export const actions: Actions = {
  sendMessage: async ({ request, locals }) => {
    if (!locals.user) {
      return fail(401, {
        error: 'User not authenticated'
      });
    }
    
    const formData = await request.formData();
    console.log('SendMessage action - locals.user:', locals.user);
    
    const message = formData.get('message')?.toString();
    
    if (!message) {
      return fail(400, {
        error: 'Message is required',
        message
      });
    }
    
    if (message.length < 10 || message.length > 2000) {
      return fail(400, {
        error: 'Message must be between 10 and 2000 characters',
        message
      });
    }
    
    try {
      // Create the support message with the authenticated user as sender
      await locals.pb.collection('support_messages').create({
        sender: locals.user.id,
        message: message,
        status: 'pending',
        adminReply: ''
      });
      
      return {
        success: true,
        message: 'Your message has been sent successfully!'
      };
    } catch (error) {
      console.error('Failed to send support message:', error);
      return fail(500, {
        error: 'Failed to send message. Please try again.',
        message
      });
    }
  }
};
