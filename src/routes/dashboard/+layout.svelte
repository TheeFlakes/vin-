<script lang="ts">
    import { page } from '$app/stores';
    import { goto } from '$app/navigation';
    import { session } from '$lib/stores/session';
    import AuthGuard from '$lib/Components/AuthGuard.svelte';
    
    $: current = $page.url.pathname;
    let user: any = null;
    
    // Subscribe to session store
    session.subscribe(value => {
        user = value;
    });
    
    async function logout() {
      try {
        // Call the logout API endpoint
        const response = await fetch('/api/auth', {
          method: 'DELETE'
        });
        
        if (response.ok) {
          // Clear the session store
          session.clear();
          // Redirect to login page
          goto('/login');
        } else {
          console.error('Logout failed');
          alert('Logout failed. Please try again.');
        }
      } catch (error) {
        console.error('Logout error:', error);
        alert('Logout failed. Please try again.');
      }
    }
    const navLinks = [
      {
        href: '/dashboard',
        label: 'Dashboard',
        icon: `<svg class='w-6 h-6' fill='none' stroke='currentColor' stroke-width='2' viewBox='0 0 24 24'><path stroke-linecap='round' stroke-linejoin='round' d='M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z'/><path stroke-linecap='round' stroke-linejoin='round' d='M8 5a2 2 0 012-2h4a2 2 0 012 2v6H8V5z'/></svg>`
      },
      {
        href: '/dashboard/courses',
        label: 'Courses',
        icon: `<svg class='w-6 h-6' fill='none' stroke='currentColor' stroke-width='2' viewBox='0 0 24 24'><path stroke-linecap='round' stroke-linejoin='round' d='M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253'/></svg>`
      },
      {
        href: '/dashboard/subscription',
        label: 'Subscriptions',
        icon: `<svg class='w-6 h-6' fill='none' stroke='currentColor' stroke-width='2' viewBox='0 0 24 24'><path stroke-linecap='round' stroke-linejoin='round' d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'/><path stroke-linecap='round' stroke-linejoin='round' d='M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253'/></svg>`
      },
      {
        href: '/dashboard/wallet',
        label: 'Wallet',
        icon: `<svg class='w-6 h-6' fill='none' stroke='currentColor' stroke-width='2' viewBox='0 0 24 24'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z'></path></svg>`
      },
      {
        href: '/dashboard/support',
        label: 'Support',
        icon: `<svg class='w-6 h-6' fill='none' stroke='currentColor' stroke-width='2' viewBox='0 0 24 24'><path stroke-linecap='round' stroke-linejoin='round' d='M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z'></path></svg>`
      },
      {
        href: '/dashboard/profile',
        label: 'Profile',
        icon: `<svg class='w-6 h-6' fill='none' stroke='currentColor' stroke-width='2' viewBox='0 0 24 24'><path stroke-linecap='round' stroke-linejoin='round' d='M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z'/></svg>`
      }
    ];
</script>

<AuthGuard>
  <div class="min-h-screen flex flex-col md:flex-row bg-[#1A1A1A] relative overflow-hidden">
    <!-- Animated background elements -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute -top-40 -right-40 w-80 h-80 bg-[#C392EC]/20 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
      <div class="absolute -bottom-40 -left-40 w-80 h-80 bg-[#85D5C8]/20 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
      <div class="absolute top-40 left-40 w-80 h-80 bg-[#C392EC]/20 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
    </div>

    <!-- Sidebar for desktop -->
    <aside class="hidden md:flex flex-col w-80 h-screen relative z-10">
      <div class="bg-[#2B2B2B] border-r border-[#2B2B2B] shadow-2xl h-full">
        <!-- Logo Section -->
        <div class="flex items-center gap-3 px-8 py-8 border-b border-[#2B2B2B]">
          <div class="relative">
            <img src="/logo1.png" alt="Logo" class="w-12 h-12 rounded-xl shadow-lg" />
            <div class="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-[#C392EC] to-[#85D5C8] rounded-full"></div>
          </div>
          <div>
            <span class="text-2xl font-bold bg-gradient-to-r from-[#F0F0F0] to-[#C392EC] bg-clip-text text-transparent">cashfluenced</span>
          </div>
        </div>

        <!-- Navigation -->
        <nav class="flex-1 flex flex-col gap-2 mt-8 px-4">
          {#each navLinks as link}
            <a 
              href={link.href} 
              class="group flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 font-medium text-[#A0A0A0] hover:bg-[#1A1A1A] hover:text-[#85D5C8] hover:shadow-lg hover:scale-105 {current === link.href ? 'bg-[#1A1A1A] text-[#85D5C8] shadow-lg border border-[#85D5C8]/30' : ''}"
            >
              <div class="p-2 rounded-xl {current === link.href ? 'bg-gradient-to-r from-[#C392EC] to-[#85D5C8]' : 'bg-[#1A1A1A] group-hover:bg-[#85D5C8]/20'} transition-all duration-300">
                {@html link.icon}
              </div>
              <span class="text-sm font-medium">{link.label}</span>
              {#if current === link.href}
                <div class="ml-auto w-2 h-2 bg-gradient-to-r from-[#C392EC] to-[#85D5C8] rounded-full"></div>
              {/if}
            </a>
          {/each}
        </nav>

        <!-- User Profile & Logout -->
        <div class="px-6 py-6 border-t border-[#2B2B2B] space-y-4">
          {#if user}
            <div class="bg-[#1A1A1A] rounded-2xl border border-[#2B2B2B] p-4">
              <div class="flex items-center gap-3">
                <div class="relative">
                  <div class="w-10 h-10 bg-gradient-to-r from-[#C392EC] to-[#85D5C8] rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-lg">
                    {user.email ? user.email.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div class="absolute -bottom-1 -right-1 w-3 h-3 bg-[#85D5C8] rounded-full border-2 border-[#2B2B2B]"></div>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-[#F0F0F0] truncate">
                    {user.email || 'User'}
                  </p>
                  <p class="text-xs text-[#A0A0A0] capitalize">
                    {user.role || 'User'}
                  </p>
                </div>
              </div>
            </div>
          {/if}
          
          <button 
            class="w-full group flex items-center gap-3 px-6 py-4 rounded-2xl bg-[#1A1A1A] hover:bg-[#1A1A1A]/80 text-[#C392EC] hover:text-[#85D5C8] font-semibold transition-all duration-300 border border-[#2B2B2B] hover:border-[#C392EC]/30 hover:shadow-lg hover:scale-105" 
            on:click={logout}
          >
            <div class="p-2 rounded-xl bg-[#C392EC]/20 group-hover:bg-[#C392EC]/30 transition-all duration-300">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2h4a2 2 0 012 2v1"/>
              </svg>
            </div>
            <span class="text-sm font-medium">Logout</span>
          </button>
        </div>
      </div>
    </aside>

    <!-- Main content -->
    <main class="flex-1 relative z-10">
      <slot />
    </main>

    <!-- Bottom nav for mobile -->
    <nav class="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div class="bg-[#2B2B2B] border-t border-[#2B2B2B] shadow-2xl">
        <div class="flex justify-around items-center p-2">
          {#each navLinks as link}
            <a 
              href={link.href} 
              class="flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-300 {current === link.href ? 'bg-[#1A1A1A] text-[#85D5C8]' : 'text-[#A0A0A0] hover:text-[#85D5C8] hover:bg-[#1A1A1A]'}"
            >
              <div class="p-2 rounded-xl {current === link.href ? 'bg-gradient-to-r from-[#C392EC] to-[#85D5C8]' : 'bg-[#1A1A1A]'} transition-all duration-300">
                {@html link.icon}
              </div>
              <span class="text-xs mt-1 font-medium">{link.label}</span>
            </a>
          {/each}
          <button 
            class="flex flex-col items-center justify-center p-3 rounded-2xl text-[#C392EC] hover:text-[#85D5C8] hover:bg-[#1A1A1A] transition-all duration-300" 
            on:click={logout} 
            aria-label="Logout"
          >
            <div class="p-2 rounded-xl bg-[#C392EC]/20">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2h4a2 2 0 012 2v1"/>
              </svg>
            </div>
            <span class="text-xs mt-1 font-medium">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  </div>
</AuthGuard>

<style>
  @keyframes blob {
    0% {
      transform: translate(0px, 0px) scale(1);
    }
    33% {
      transform: translate(30px, -50px) scale(1.1);
    }
    66% {
      transform: translate(-20px, 20px) scale(0.9);
    }
    100% {
      transform: translate(0px, 0px) scale(1);
    }
  }
  
  .animate-blob {
    animation: blob 7s infinite;
  }
  
  .animation-delay-2000 {
    animation-delay: 2s;
  }
  
  .animation-delay-4000 {
    animation-delay: 4s;
  }
</style>
  