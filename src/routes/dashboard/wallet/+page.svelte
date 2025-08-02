<script lang="ts">
  import type { PageData } from './$types';
  import { onMount } from 'svelte';
  
  export let data: PageData;
  
  let isLoading = false;
  let refreshData = false;
  
  // Format currency
  function formatCurrency(amount: number): string {
    return `$${amount.toFixed(2)}`;
  }
  
  // Format date
  function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  // Get commission source info
  function getCommissionSource(subscription: any): string {
    if (subscription.expand?.user?.name) {
      return `${subscription.expand.user.name}`;
    } else if (subscription.expand?.user?.email) {
      return `${subscription.expand.user.email}`;
    }
    return 'Unknown User';
  }
  
  function getCourseTitle(subscription: any): string {
    if (subscription.expand?.course?.title) {
      return subscription.expand.course.title;
    }
    return 'Unknown Course';
  }
  
  // Refresh wallet data
  async function refreshWalletData() {
    isLoading = true;
    try {
      const response = await fetch('/api/wallet');
      if (response.ok) {
        const newData = await response.json();
        data = { ...data, ...newData };
      }
    } catch (error) {
      console.error('Error refreshing wallet data:', error);
    } finally {
      isLoading = false;
    }
  }
  
  // Handle withdrawal request
  async function handleWithdrawal() {
    if (data.walletBalance <= 0) {
      alert('No funds available for withdrawal');
      return;
    }
    
    isLoading = true;
    try {
      const response = await fetch('/api/wallet', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'withdraw',
          amount: data.walletBalance
        })
      });
      
      if (response.ok) {
        const result = await response.json();
        alert(result.message);
      } else {
        alert('Withdrawal request failed. Please try again.');
      }
    } catch (error) {
      console.error('Error processing withdrawal:', error);
      alert('Withdrawal request failed. Please try again.');
    } finally {
      isLoading = false;
    }
  }
  
  onMount(() => {
    // Auto-refresh data every 30 seconds
    const interval = setInterval(refreshWalletData, 30000);
    return () => clearInterval(interval);
  });
</script>

<svelte:head>
  <title>Wallet - Cashfluenced</title>
</svelte:head>

<div class="px-3 sm:px-6 md:px-8 lg:px-12 xl:px-24 py-8 sm:py-12 md:py-16 lg:py-20 mx-auto max-w-7xl">
  <!-- Header -->
  <div class="mb-6 sm:mb-8 md:mb-10 lg:mb-12">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-[#F0F0F0] leading-tight mb-3 sm:mb-4 md:mb-6">
          My Wallet
        </h1>
        <p class="text-sm sm:text-base md:text-lg leading-relaxed text-[#A0A0A0]">
          Manage your earnings and track commission history
        </p>
      </div>
      <button 
        class="flex items-center gap-2 bg-[#2B2B2B] hover:bg-[#2B2B2B]/80 text-[#85D5C8] px-4 py-2 rounded-full transition-all duration-300 border border-[#85D5C8]/20 hover:border-[#85D5C8]/40 disabled:opacity-50"
        on:click={refreshWalletData}
        disabled={isLoading}
      >
        {#if isLoading}
          <svg class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        {:else}
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
        {/if}
        Refresh
      </button>
    </div>
  </div>

    <!-- Wallet Overview Cards -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8 md:mb-10 lg:mb-12">
      
      <!-- Wallet Balance Card -->
      <div class="bg-[#2B2B2B] rounded-lg sm:rounded-xl shadow-lg p-4 sm:p-5 md:p-6 border border-[#2B2B2B] hover:border-[#85D5C8]/20 transition-all duration-300">
        <div class="flex items-start justify-between">
          <div class="flex-1 min-w-0">
            <p class="text-xs sm:text-sm md:text-base font-medium text-[#A0A0A0] mb-1 sm:mb-2">Wallet Balance</p>
            <p class="text-2xl sm:text-3xl md:text-4xl font-bold text-[#F0F0F0] break-words">{formatCurrency(data.walletBalance)}</p>
          </div>
          <div class="p-2 sm:p-3 md:p-4 bg-[#85D5C8]/10 rounded-full flex-shrink-0 ml-3">
            <svg class="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-[#85D5C8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path>
            </svg>
          </div>
        </div>
        <div class="mt-3 sm:mt-4 md:mt-6">
          <button 
            class="w-full bg-[#85D5C8] text-[#FFFFFF] font-semibold py-2.5 sm:py-3 px-4 rounded-full text-sm sm:text-base transition-all duration-300 hover:bg-[#85D5C8]/90 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={data.walletBalance <= 0 || isLoading}
            on:click={handleWithdrawal}
          >
            {#if isLoading}
              <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing...
            {:else}
              {data.walletBalance > 0 ? 'Withdraw Funds' : 'No Funds Available'}
            {/if}
          </button>
        </div>
      </div>

      <!-- Total Commissions Card -->
      <div class="bg-[#2B2B2B] rounded-lg sm:rounded-xl shadow-lg p-4 sm:p-5 md:p-6 border border-[#2B2B2B] hover:border-[#C392EC]/20 transition-all duration-300">
        <div class="flex items-start justify-between">
          <div class="flex-1 min-w-0">
            <p class="text-xs sm:text-sm md:text-base font-medium text-[#A0A0A0] mb-1 sm:mb-2">Total Commissions</p>
            <p class="text-2xl sm:text-3xl md:text-4xl font-bold text-[#F0F0F0] break-words">{formatCurrency(data.totalCommissions)}</p>
          </div>
          <div class="p-2 sm:p-3 md:p-4 bg-[#C392EC]/10 rounded-full flex-shrink-0 ml-3">
            <svg class="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-[#C392EC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
            </svg>
          </div>
        </div>
        <div class="mt-3 sm:mt-4 md:mt-6">
          <div class="text-xs sm:text-sm text-[#A0A0A0]">
            From {data.commissionHistory.length} referral{data.commissionHistory.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>
    </div>

    <!-- Commission History -->
    <div class="bg-[#2B2B2B] rounded-lg sm:rounded-xl shadow-lg border border-[#2B2B2B]">
      <div class="px-4 sm:px-5 md:px-6 py-4 sm:py-5 md:py-6 border-b border-[#3A3A3A]">
        <h2 class="text-lg sm:text-xl md:text-2xl font-bold text-[#F0F0F0]">Commission History</h2>
        <p class="text-xs sm:text-sm md:text-base text-[#A0A0A0] mt-1">Track your earnings from referral commissions</p>
      </div>
      
      {#if data.commissionHistory.length === 0}
        <!-- Empty State -->
        <div class="text-center py-6 sm:py-8 md:py-12 px-4">
          <div class="p-3 sm:p-4 bg-[#85D5C8]/10 rounded-full inline-block mb-3 sm:mb-4">
            <svg class="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-[#85D5C8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
            </svg>
          </div>
          <h3 class="text-base sm:text-lg md:text-xl font-semibold text-[#F0F0F0] mb-2">No Commission History</h3>
          <p class="text-xs sm:text-sm md:text-base text-[#A0A0A0] mb-4 sm:mb-6 max-w-sm mx-auto leading-relaxed">
            You haven't earned any commissions yet. Start referring friends to courses to begin earning!
          </p>
          <a 
            href="/dashboard/courses" 
            class="inline-flex items-center bg-[#C392EC] text-[#FFFFFF] px-4 sm:px-6 py-2 sm:py-2.5 md:py-3 rounded-full font-semibold text-xs sm:text-sm md:text-base hover:opacity-90 transition-opacity duration-300"
          >
            <svg class="w-3 h-3 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
            </svg>
            Browse Courses
          </a>
        </div>
      {:else}
        <!-- Commission History List -->
        <div class="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4">
          {#each data.commissionHistory as commission (commission.id)}
            <div class="p-3 sm:p-4 bg-[#1A1A1A] rounded-lg border border-[#1A1A1A] hover:border-[#85D5C8]/20 transition-all duration-300">
              <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                <div class="flex-1 min-w-0">
                  <h4 class="font-semibold text-[#F0F0F0] text-sm sm:text-base truncate">
                    Commission from {getCommissionSource(commission)}
                  </h4>
                  <p class="text-xs sm:text-sm text-[#A0A0A0] mt-1 truncate">
                    Course: {getCourseTitle(commission)}
                  </p>
                  <p class="text-xs text-[#A0A0A0] mt-1">
                    {formatDate(commission.created)}
                  </p>
                </div>
                <div class="text-left sm:text-right flex-shrink-0">
                  <p class="text-base sm:text-lg font-bold text-[#85D5C8]">
                    +{formatCurrency(commission.referralCommission || 0)}
                  </p>
                  <p class="text-xs text-[#A0A0A0]">
                    From {formatCurrency(commission.amountPaid || 0)} purchase
                  </p>
                </div>
              </div>
            </div>
          {/each}

          <!-- Pagination placeholder for future -->
          {#if data.commissionHistory.length >= 50}
            <div class="mt-4 sm:mt-6 flex justify-center">
              <p class="text-xs sm:text-sm text-[#A0A0A0]">
                Showing latest 50 transactions
              </p>
            </div>
          {/if}
        </div>
      {/if}
    </div>

    <!-- Additional Information -->
    <div class="mt-6 sm:mt-8 md:mt-10 lg:mt-12 bg-[#2B2B2B] border border-[#85D5C8]/20 rounded-lg sm:rounded-xl p-4 sm:p-5 md:p-6">
      <div class="flex flex-col sm:flex-row sm:items-start">
        <div class="flex-shrink-0 mb-3 sm:mb-0">
          <div class="p-2 bg-[#85D5C8]/10 rounded-lg">
            <svg class="w-4 h-4 sm:w-5 sm:h-5 text-[#85D5C8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
        </div>
        <div class="sm:ml-3 md:ml-4 flex-1">
          <h3 class="text-sm sm:text-base font-semibold text-[#F0F0F0] mb-2">How Commission Works</h3>
          <div class="text-xs sm:text-sm text-[#A0A0A0]">
            <ul class="list-disc list-inside space-y-1 leading-relaxed">
              <li>Earn 10% commission when someone you referred purchases a course</li>
              <li>Commissions are automatically added to your wallet balance</li>
              <li>Track all your commission history in real-time</li>
              <li>Withdrawal functionality coming soon!</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
</div>
<style>
  /* Enhanced mobile responsiveness */
  @media (max-width: 640px) {
    .grid-cols-1 {
      grid-template-columns: 1fr;
    }
    
    /* Improve text overflow handling on mobile */
    :global(.break-words) {
      word-break: break-word;
      overflow-wrap: break-word;
    }
    
    :global(.truncate) {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  /* Optimize for very small screens */
  @media (max-width: 480px) {
    :global(.text-2xl) {
      font-size: 1.25rem !important;
      line-height: 1.75rem !important;
    }
    
    :global(.text-3xl) {
      font-size: 1.5rem !important;
      line-height: 2rem !important;
    }
  }

  /* Improve readability on medium screens */
  @media (min-width: 768px) and (max-width: 1024px) {
    :global(.lg\\:grid-cols-2) {
      grid-template-columns: 1fr !important;
    }
  }
</style>

