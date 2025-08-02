<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  
  // Props from server
  export let data;
  
  let user = data.user;
  let loading = true;
  let error = data.error;
  
  // Dashboard data
  let userDetails = user; // Use the data from server
  let walletData = {
    walletBalance: 0,
    totalCommissions: 0,
    commissionHistory: []
  };
  let recentActivity = [];
  
  onMount(async () => {
    try {
      // Load data sequentially to ensure dependencies are met
      await loadWalletData();
      await loadRecentActivity();
    } catch (err) {
      error = 'Failed to load dashboard data';
      console.error('Dashboard load error:', err);
    } finally {
      loading = false;
    }
  });
  
  async function loadWalletData() {
    if (!userDetails) {
      console.log('No user details available for wallet data');
      return;
    }
    
    try {
      walletData = {
        walletBalance: userDetails.walletBalance || 0,
        totalCommissions: userDetails.commissionsEarned || 0,
        commissionHistory: []
      };
      console.log('Wallet data loaded:', walletData);
    } catch (err) {
      console.error('Error loading wallet data:', err);
    }
  }
  
  async function loadRecentActivity() {
    if (!user) return;
    
    try {
      // This would typically come from an activity API
      // For now, we'll create some mock data
      recentActivity = [
        {
          id: 1,
          type: 'course_completed',
          title: 'Completed Introduction to Trading',
          description: 'You completed the first module of the trading course',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
          icon: '🎓'
        },
        {
          id: 2,
          type: 'commission_earned',
          title: 'Commission Earned',
          description: 'You earned $25 from a referral',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
          icon: '💰'
        },
        {
          id: 3,
          type: 'course_started',
          title: 'Started Advanced Strategies',
          description: 'You began the advanced trading strategies course',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
          icon: '📚'
        }
      ];
    } catch (err) {
      console.error('Error loading recent activity:', err);
    }
  }
  
  function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }
  
  function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  }
  
  function getTimeAgo(date) {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }
</script>

<svelte:head>
  <title>Dashboard - Cashfluenced</title>
</svelte:head>

{#if loading}
  <div class="flex items-center justify-center min-h-screen">
    <div class="text-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-[#85D5C8] mx-auto mb-4"></div>
      <p class="text-[#A0A0A0]">Loading your dashboard...</p>
    </div>
  </div>
{:else if error}
  <div class="flex items-center justify-center min-h-screen">
    <div class="text-center">
      <div class="text-red-400 text-6xl mb-4">⚠️</div>
      <p class="text-[#A0A0A0] mb-4">{error}</p>
      <button 
        class="px-6 py-3 bg-[#85D5C8] text-white rounded-xl hover:bg-[#85D5C8]/80 transition-colors"
        on:click={() => window.location.reload()}
      >
        Try Again
      </button>
    </div>
  </div>
{:else if !userDetails}
  <div class="flex items-center justify-center min-h-screen">
    <div class="text-center">
      <div class="text-red-400 text-6xl mb-4">🔒</div>
      <p class="text-[#A0A0A0] mb-4">Please log in to access your dashboard</p>
      <a 
        href="/login" 
        class="px-6 py-3 bg-[#85D5C8] text-white rounded-xl hover:bg-[#85D5C8]/80 transition-colors"
      >
        Go to Login
      </a>
    </div>
  </div>
{:else}
  <div class="p-6 space-y-8">
    <!-- Welcome Section -->
    <div class="bg-gradient-to-r from-[#2B2B2B] to-[#1A1A1A] rounded-3xl p-8 border border-[#2B2B2B] shadow-2xl">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h1 class="text-3xl md:text-4xl font-bold bg-gradient-to-r from-[#F0F0F0] to-[#85D5C8] bg-clip-text text-transparent mb-2">
            Welcome back, {userDetails?.username || userDetails?.email?.split('@')[0] || 'Trader'}! 👋
          </h1>
          <p class="text-[#A0A0A0] text-lg">
            Ready to continue your trading journey? Here's what's happening with your account.
          </p>
        </div>
        <div class="flex items-center gap-4">
          <div class="text-right">
            <p class="text-[#A0A0A0] text-sm">Account Status</p>
            <p class="text-[#85D5C8] font-semibold capitalize">{userDetails?.role || 'User'}</p>
          </div>
          <div class="w-12 h-12 bg-gradient-to-r from-[#C392EC] to-[#85D5C8] rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
            {userDetails?.username ? userDetails.username.charAt(0).toUpperCase() : 'U'}
          </div>
        </div>
      </div>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Wallet Balance -->
      <div class="bg-[#2B2B2B] rounded-2xl p-6 border border-[#2B2B2B] hover:border-[#85D5C8]/30 transition-all duration-300 hover:shadow-xl hover:scale-105">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-gradient-to-r from-[#85D5C8] to-[#C392EC] rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
          </div>
          <span class="text-[#A0A0A0] text-sm">Balance</span>
        </div>
        <h3 class="text-2xl font-bold text-[#F0F0F0] mb-1">{formatCurrency(walletData.walletBalance)}</h3>
        <p class="text-[#85D5C8] text-sm">Available for withdrawal</p>
      </div>

      <!-- Total Commissions -->
      <div class="bg-[#2B2B2B] rounded-2xl p-6 border border-[#2B2B2B] hover:border-[#C392EC]/30 transition-all duration-300 hover:shadow-xl hover:scale-105">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-gradient-to-r from-[#C392EC] to-[#85D5C8] rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
            </svg>
          </div>
          <span class="text-[#A0A0A0] text-sm">Earnings</span>
        </div>
        <h3 class="text-2xl font-bold text-[#F0F0F0] mb-1">{formatCurrency(walletData.totalCommissions)}</h3>
        <p class="text-[#C392EC] text-sm">Total commissions earned</p>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <!-- Quick Actions & Recent Activity -->
      <div class="space-y-6">
        <!-- Quick Actions -->
        <div class="bg-[#2B2B2B] rounded-2xl p-6 border border-[#2B2B2B] shadow-xl">
          <h2 class="text-xl font-bold text-[#F0F0F0] mb-6">Quick Actions</h2>
          <div class="space-y-3">
            <a 
              href="/dashboard/courses" 
              class="flex items-center gap-3 p-4 bg-[#1A1A1A] rounded-xl border border-[#2B2B2B] hover:border-[#85D5C8]/30 transition-all duration-300 group"
            >
              <div class="w-10 h-10 bg-gradient-to-r from-[#85D5C8] to-[#C392EC] rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
                </svg>
              </div>
              <div>
                <p class="text-[#F0F0F0] font-medium">Browse Courses</p>
                <p class="text-[#A0A0A0] text-sm">Explore new trading courses</p>
              </div>
            </a>
            
            <a 
              href="/dashboard/wallet" 
              class="flex items-center gap-3 p-4 bg-[#1A1A1A] rounded-xl border border-[#2B2B2B] hover:border-[#85D5C8]/30 transition-all duration-300 group"
            >
              <div class="w-10 h-10 bg-gradient-to-r from-[#C392EC] to-[#85D5C8] rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
              </div>
              <div>
                <p class="text-[#F0F0F0] font-medium">Manage Wallet</p>
                <p class="text-[#A0A0A0] text-sm">View balance & withdraw</p>
              </div>
            </a>
            
            <a 
              href="/dashboard/support" 
              class="flex items-center gap-3 p-4 bg-[#1A1A1A] rounded-xl border border-[#2B2B2B] hover:border-[#85D5C8]/30 transition-all duration-300 group"
            >
              <div class="w-10 h-10 bg-gradient-to-r from-[#85D5C8] to-[#C392EC] rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                </svg>
              </div>
              <div>
                <p class="text-[#F0F0F0] font-medium">Get Support</p>
                <p class="text-[#A0A0A0] text-sm">Contact our team</p>
              </div>
            </a>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="bg-[#2B2B2B] rounded-2xl p-6 border border-[#2B2B2B] shadow-xl">
          <h2 class="text-xl font-bold text-[#F0F0F0] mb-6">Recent Activity</h2>
          <div class="space-y-4">
            {#if recentActivity.length === 0}
              <div class="text-center py-8">
                <div class="text-4xl mb-2">📊</div>
                <p class="text-[#A0A0A0] text-sm">No recent activity</p>
              </div>
            {:else}
              {#each recentActivity as activity}
                <div class="flex items-start gap-3 p-3 bg-[#1A1A1A] rounded-xl border border-[#2B2B2B]">
                  <div class="text-2xl">{activity.icon}</div>
                  <div class="flex-1 min-w-0">
                    <p class="text-[#F0F0F0] font-medium text-sm">{activity.title}</p>
                    <p class="text-[#A0A0A0] text-xs">{activity.description}</p>
                    <p class="text-[#85D5C8] text-xs mt-1">{getTimeAgo(activity.timestamp)}</p>
                  </div>
                </div>
              {/each}
            {/if}
          </div>
        </div>
      </div>
    </div>

    <!-- User Information -->
    {#if userDetails}
      <div class="bg-[#2B2B2B] rounded-2xl p-6 border border-[#2B2B2B] shadow-xl">
        <h2 class="text-xl font-bold text-[#F0F0F0] mb-6">Account Information</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div class="bg-[#1A1A1A] rounded-xl p-4 border border-[#2B2B2B]">
            <p class="text-[#A0A0A0] text-sm mb-1">Username</p>
            <p class="text-[#F0F0F0] font-semibold">{userDetails.username || 'Not set'}</p>
          </div>
          <div class="bg-[#1A1A1A] rounded-xl p-4 border border-[#2B2B2B]">
            <p class="text-[#A0A0A0] text-sm mb-1">Email</p>
            <p class="text-[#F0F0F0] font-semibold">{userDetails.email || 'Not set'}</p>
          </div>
          <div class="bg-[#1A1A1A] rounded-xl p-4 border border-[#2B2B2B]">
            <p class="text-[#A0A0A0] text-sm mb-1">Referral Code</p>
            <p class="text-[#85D5C8] font-semibold">{userDetails.referralCode || 'Not set'}</p>
          </div>
          <div class="bg-[#1A1A1A] rounded-xl p-4 border border-[#2B2B2B]">
            <p class="text-[#A0A0A0] text-sm mb-1">Member Since</p>
            <p class="text-[#F0F0F0] font-semibold">{formatDate(userDetails.created)}</p>
          </div>
        </div>
      </div>
    {/if}

    <!-- Commission History -->
    {#if walletData.commissionHistory.length > 0}
      <div class="bg-[#2B2B2B] rounded-2xl p-6 border border-[#2B2B2B] shadow-xl">
        <h2 class="text-xl font-bold text-[#F0F0F0] mb-6">Recent Commissions</h2>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-[#1A1A1A]">
                <th class="text-left py-3 px-4 text-[#A0A0A0] font-medium">User</th>
                <th class="text-left py-3 px-4 text-[#A0A0A0] font-medium">Course</th>
                <th class="text-left py-3 px-4 text-[#A0A0A0] font-medium">Amount</th>
                <th class="text-left py-3 px-4 text-[#A0A0A0] font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {#each walletData.commissionHistory.slice(0, 5) as commission}
                <tr class="border-b border-[#1A1A1A] hover:bg-[#1A1A1A] transition-colors">
                  <td class="py-3 px-4 text-[#F0F0F0]">
                    {commission.expand?.user?.email || 'Unknown User'}
                  </td>
                  <td class="py-3 px-4 text-[#F0F0F0]">
                    {commission.expand?.course?.title || 'Unknown Course'}
                  </td>
                  <td class="py-3 px-4 text-[#85D5C8] font-semibold">
                    {formatCurrency(commission.amount || 0)}
                  </td>
                  <td class="py-3 px-4 text-[#A0A0A0] text-sm">
                    {formatDate(commission.created)}
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    {/if}
  </div>
{/if}