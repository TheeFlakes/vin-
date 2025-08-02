<script>
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { page } from '$app/stores';
    import { session } from '../stores/session';

    let isAuthenticated = false;
    let loading = true;
    let currentUser = null;

    onMount(() => {
        // Subscribe to session store
        const unsubscribe = session.subscribe(value => {
            currentUser = value;
            isAuthenticated = !!value;
            loading = false;
        });

        // Allow courses routes without authentication
        if ($page.url.pathname.startsWith('/dashboard/courses')) {
            return;
        }

        // If not authenticated, redirect to login
        if (!isAuthenticated) {
            goto('/login');
        }

        return unsubscribe;
    });

    // Watch for auth changes
    $: if (!loading && !isAuthenticated && !$page.url.pathname.startsWith('/dashboard/courses')) {
        goto('/login');
    }
</script>

{#if loading}
    <div class="min-h-screen flex items-center justify-center bg-[#1A1A1A]">
        <div class="text-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-[#85D5C8] mx-auto"></div>
            <p class="mt-4 text-[#A0A0A0]">Loading...</p>
        </div>
    </div>
{:else if isAuthenticated}
    <slot />
{:else}
    <div class="min-h-screen flex items-center justify-center bg-[#1A1A1A]">
        <div class="text-center">
            <p class="text-[#A0A0A0]">Redirecting to login...</p>
        </div>
    </div>
{/if} 