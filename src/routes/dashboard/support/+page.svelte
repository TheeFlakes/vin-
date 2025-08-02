<script lang="ts">
  import { enhance } from '$app/forms';
  import { onMount, onDestroy } from 'svelte';
  import { getPocketBase } from '$lib/pocketbase';
  import { session } from '$lib/stores/session';
  import type { PageData, ActionData } from './$types';
  
  export let data: PageData;
  export let form: ActionData;
  
  let isSubmitting = false;
  let messages = data.messages || [];
  let pb = getPocketBase();
  let newMessageNotification = false;
  let isConnected = false;
  let collectionError = data.collectionError || null;
  let loadError = data.error || null;
  let currentUser = data.user; // Use server-provided user data
  
  console.log('Support page - currentUser:', currentUser);
  console.log('Support page - data.user:', data.user);
  console.log('Support page - session store:', $session);
  
  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  function getStatusBadgeClass(status: string) {
    switch (status) {
      case 'pending':
        return 'status-pending';
      case 'replied':
        return 'status-replied';
      default:
        return 'status-pending';
    }
  }

  // Reactive statement to update messages when data changes
  $: messages = data.messages || [];

  // Setup realtime subscription
  onMount(() => {
    // Only setup realtime if user is authenticated
    if (!currentUser?.id) {
      console.log('No authenticated user, skipping realtime setup');
      return;
    }
    
    // Subscribe to changes in support_messages for current user
    pb.collection('support_messages').subscribe('*', function (e) {
      console.log('Realtime event:', e.action, e.record);
      isConnected = true;
      
      // Only handle records for the current user (privacy check)
      if (e.record.sender === currentUser?.id) {
        if (e.action === 'create') {
          // Add new message to the list
          messages = [e.record, ...messages];
        } else if (e.action === 'update') {
          // Update existing message
          messages = messages.map((msg: any) => 
            msg.id === e.record.id ? e.record : msg
          );
          
          // Show notification for admin replies
          const existingMessage = messages.find((msg: any) => msg.id === e.record.id);
          if (existingMessage && !existingMessage.adminReply && e.record.adminReply) {
            newMessageNotification = true;
            // Auto-hide notification after 5 seconds
            setTimeout(() => {
              newMessageNotification = false;
            }, 5000);
          }
        } else if (e.action === 'delete') {
          // Remove deleted message
          messages = messages.filter((msg: any) => msg.id !== e.record.id);
        }
      }
    }, {
      // Filter to only get messages for the current user
      filter: `sender="${currentUser?.id}"`
    });

    // Set connection status after a brief delay
    setTimeout(() => {
      isConnected = true;
    }, 1000);
  });

  // Cleanup subscription
  onDestroy(() => {
    try {
      pb.collection('support_messages').unsubscribe('*');
    } catch (error) {
      console.log('Error unsubscribing from realtime:', error);
    }
  });
</script>

<svelte:head>
  <title>Support Center - Cashfluenced</title>
</svelte:head>

<main class="bg-[#1A1A1A] min-h-screen">
  <!-- Support Section -->
  <section class="px-4 sm:px-8 md:px-12 lg:px-24 xl:px-32 py-12 sm:py-16 lg:py-24 mx-auto max-w-7xl">
    <div class="flex flex-col lg:flex-row items-start lg:items-start justify-between gap-8 lg:gap-12">
      
      <!-- Left Column: Header & Form -->
      <div class="w-full lg:w-1/2">
        <!-- Page Header -->
        <div class="mb-8 sm:mb-12">
          <h1 class="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#F0F0F0] leading-tight">
            Support Center
          </h1>
          <p class="mt-4 sm:mt-6 text-base sm:text-lg leading-relaxed text-[#A0A0A0]">
            Need help? Send us a message and we'll get back to you as soon as possible.
          </p>
        </div>

        <!-- Debug: User Status -->
        <div class="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-6 flex items-start gap-3">
          <div class="p-1 bg-blue-500/20 rounded-full">
            <svg class="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <div class="flex-1">
            <p class="text-blue-400 font-medium">Authentication Status</p>
            <p class="text-blue-300 text-sm mt-1">
              Server User: {currentUser ? currentUser.email : 'Not found'} | 
              Session User: {$session ? $session.email : 'Not logged in'} | 
              Status: {currentUser ? 'Authenticated' : 'Not authenticated'}
            </p>
          </div>
        </div>

        <!-- Error notifications -->
        {#if collectionError}
          <div class="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4 mb-6 flex items-start gap-3">
            <div class="p-1 bg-orange-500/20 rounded-full">
              <svg class="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
              </svg>
            </div>
            <div class="flex-1">
              <p class="text-orange-400 font-medium">Setup Required</p>
              <p class="text-orange-300 text-sm mt-1">{collectionError}</p>
            </div>
          </div>
        {/if}

        {#if loadError}
          <div class="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6 flex items-start gap-3">
            <div class="p-1 bg-red-500/20 rounded-full">
              <svg class="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
              </svg>
            </div>
            <div class="flex-1">
              <p class="text-red-400 font-medium">Error Loading Messages</p>
              <p class="text-red-300 text-sm mt-1">{loadError}</p>
            </div>
          </div>
        {/if}

        <!-- Realtime notification -->
        {#if newMessageNotification}
          <div class="bg-gradient-to-r from-[#C392EC] to-[#85D5C8] text-white p-4 sm:p-6 rounded-xl mb-6 sm:mb-8 flex items-center gap-3 sm:gap-4 shadow-lg">
            <div class="p-2 bg-white/20 rounded-lg">
              <span class="text-lg sm:text-xl">✨</span>
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-semibold">You have received a new reply from support!</p>
            </div>
            <button class="p-1 hover:bg-white/20 rounded-lg transition-colors" on:click={() => newMessageNotification = false} aria-label="Dismiss notification">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        {/if}

        <!-- ...connection status removed... -->

        <!-- New Message Form -->
        <div class="bg-[#2B2B2B] rounded-xl p-4 sm:p-6 shadow-lg border border-[#2B2B2B] {collectionError ? 'opacity-50 pointer-events-none' : ''}">
          <div class="flex items-center gap-3 mb-4 sm:mb-6">
            <div class="p-2 sm:p-3 bg-[#C392EC]/10 rounded-lg">
              <svg class="w-5 h-5 sm:w-6 sm:h-6 text-[#C392EC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
              </svg>
            </div>
            <h2 class="text-lg sm:text-xl font-semibold text-[#F0F0F0]">Send New Message</h2>
          </div>
          
          {#if form?.success}
            <div class="bg-[#85D5C8]/10 border border-[#85D5C8]/20 rounded-lg p-4 mb-6 flex items-start gap-3">
              <div class="p-1 bg-[#85D5C8]/20 rounded-full">
                <svg class="w-4 h-4 text-[#85D5C8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <p class="text-[#85D5C8] font-medium">{form.message}</p>
            </div>
          {/if}
          
          {#if form?.error}
            <div class="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6 flex items-start gap-3">
              <div class="p-1 bg-red-500/20 rounded-full">
                <svg class="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </div>
              <p class="text-red-400 font-medium">{form.error}</p>
            </div>
          {/if}
          
          <form method="POST" action="?/sendMessage" use:enhance={({ formElement }) => {
            isSubmitting = true;
            return async ({ result, update }) => {
              await update();
              isSubmitting = false;
              
              // Clear form on successful submission
              if (result.type === 'success') {
                formElement.reset();
              }
            };
          }}>
            <div class="space-y-4 sm:space-y-6">
              <div>
                <label for="message" class="block text-sm font-medium text-[#A0A0A0] mb-2">Message</label>
                <textarea 
                  id="message" 
                  name="message" 
                  placeholder="Describe your issue or question in detail..."
                  value={(form && 'message' in form && !form.success) ? form.message || '' : ''}
                  required
                  maxlength="2000"
                  rows="6"
                  class="w-full px-4 py-3 bg-[#1A1A1A] border border-[#3A3A3A] rounded-lg text-[#F0F0F0] placeholder-[#666] focus:outline-none focus:border-[#85D5C8] transition-colors resize-vertical"
                ></textarea>
              </div>
              
              <button 
                type="submit" 
                disabled={isSubmitting}
                class="w-full bg-[#C392EC] text-white px-6 py-3 rounded-full font-semibold hover:opacity-90 transition-opacity duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Right Column: Messages List -->
      <div class="w-full lg:w-1/2">
        <!-- Messages Header -->
        <div class="mb-6 sm:mb-8">
          <h2 class="text-2xl sm:text-3xl font-bold text-[#F0F0F0] mb-2">Your Messages</h2>
          <p class="text-[#A0A0A0]">Track your support conversations</p>
        </div>
        
        {#if messages.length === 0}
          <div class="text-center py-12">
            <div class="p-4 bg-[#2B2B2B]/50 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <svg class="w-8 h-8 text-[#A0A0A0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
              </svg>
            </div>
            <p class="text-[#A0A0A0]">You haven't sent any support messages yet.</p>
          </div>
        {:else}
          <div class="space-y-4 sm:space-y-6">
            {#each messages as message (message.id)}
              <div class="bg-[#2B2B2B] rounded-xl p-4 sm:p-6 shadow-lg border border-[#2B2B2B] hover:border-[#85D5C8]/20 transition-all duration-300">
                <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                  <div class="flex items-start gap-3 flex-1 min-w-0">
                    <div class="p-2 bg-[#85D5C8]/10 rounded-lg flex-shrink-0">
                      <svg class="w-5 h-5 text-[#85D5C8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"></path>
                      </svg>
                    </div>
                    <div class="min-w-0">
                      <h3 class="text-lg font-semibold text-[#F0F0F0] mb-1">{message.subject}</h3>
                      <p class="text-sm text-[#A0A0A0]">{formatDate(message.created)}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="px-3 py-1 rounded-full text-xs font-medium {message.status === 'replied' ? 'bg-[#85D5C8]/20 text-[#85D5C8]' : 'bg-orange-400/20 text-orange-400'}">
                      {message.status}
                    </span>
                  </div>
                </div>
                
                <div class="space-y-4">
                  <!-- Original Message -->
                  <div class="bg-[#1A1A1A] border-l-4 border-[#C392EC] rounded-lg p-4">
                    <h4 class="text-sm font-semibold text-[#C392EC] mb-2">Your Message:</h4>
                    <p class="text-[#A0A0A0] text-sm leading-relaxed whitespace-pre-wrap">{message.message}</p>
                  </div>
                  
                  <!-- Admin Reply -->
                  {#if message.adminReply}
                    <div class="bg-[#85D5C8]/5 border-l-4 border-[#85D5C8] rounded-lg p-4">
                      <h4 class="text-sm font-semibold text-[#85D5C8] mb-2">Support Response:</h4>
                      <p class="text-[#A0A0A0] text-sm leading-relaxed whitespace-pre-wrap">{message.adminReply}</p>
                    </div>
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </div>
  </section>
</main>

<style>
  /* Custom animations for enhanced UX */
  @keyframes pulse {
    0% {
      box-shadow: 0 0 0 0 rgba(133, 213, 200, 0.7);
    }
    70% {
      box-shadow: 0 0 0 10px rgba(133, 213, 200, 0);
    }
    100% {
      box-shadow: 0 0 0 0 rgba(133, 213, 200, 0);
    }
  }

  .animate-pulse {
    animation: pulse 2s infinite;
  }
</style>
