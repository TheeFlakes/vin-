<script lang="ts">
    import { session } from '$lib/stores/session';
    import { enhance } from '$app/forms';
    import { onMount } from 'svelte';

    // Get the logged-in user from server data
    export let data;
    let currentUser = data.user;
    let isEditing = false;
    let isSubmitting = false;
    let avatarFile: File | null = null;
    let avatarPreview: string | null = null;
    
    // Subscribe to session store as backup
    session.subscribe(value => {
        if (!currentUser && value) {
            currentUser = value;
        }
    });

    // Helper to get avatar URL
    function getAvatarUrl(avatar: string | undefined) {
        if (!avatar || !currentUser) return null;
        return `https://vin254.pockethost.io/api/files/users/${currentUser.id}/${avatar}`;
    }

    // Handle avatar file selection
    function handleAvatarChange(event: Event) {
        const target = event.target as HTMLInputElement;
        if (target.files && target.files[0]) {
            avatarFile = target.files[0];
            avatarPreview = URL.createObjectURL(avatarFile);
        }
    }

    // Format date
    function formatDate(dateString: string) {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    onMount(() => {
        // Cleanup preview URL on component destroy
        return () => {
            if (avatarPreview) {
                URL.revokeObjectURL(avatarPreview);
            }
        };
    });
</script>

<svelte:head>
    <title>Profile - Cashfluenced</title>
</svelte:head>

<main class="min-h-screen bg-[#1A1A1A] relative overflow-hidden">
    <!-- Animated background elements -->
    <div class="absolute inset-0 overflow-hidden">
        <div class="absolute -top-40 -right-40 w-80 h-80 bg-[#C392EC]/20 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div class="absolute -bottom-40 -left-40 w-80 h-80 bg-[#85D5C8]/20 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div class="absolute top-40 left-40 w-80 h-80 bg-[#C392EC]/20 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
    </div>

    {#if currentUser}
        <div class="relative z-10 container mx-auto px-4 sm:px-6 py-4 sm:py-8">
            <!-- Header -->
            <div class="text-center mb-8 sm:mb-12">
                <h1 class="text-3xl sm:text-4xl md:text-6xl font-bold bg-gradient-to-r from-[#F0F0F0] via-[#C392EC] to-[#85D5C8] bg-clip-text text-transparent mb-3 sm:mb-4">
                    Profile Settings
                </h1>
                <p class="text-[#A0A0A0] text-base sm:text-lg md:text-xl max-w-2xl mx-auto px-4">
                    Manage your account information and preferences
                </p>
            </div>

            <div class="max-w-4xl mx-auto">
                <!-- Profile Card -->
                <div class="bg-[#2B2B2B] rounded-2xl sm:rounded-3xl border border-[#2B2B2B] shadow-2xl p-6 sm:p-8 mb-8">
                    <div class="flex flex-col lg:flex-row items-start gap-8">
                        <!-- Avatar Section -->
                        <div class="flex-shrink-0">
                            <div class="relative">
                                {#if avatarPreview}
                                    <img
                                        src={avatarPreview}
                                        alt="Avatar Preview"
                                        class="w-32 h-32 rounded-full object-cover shadow-2xl border-4 border-[#C392EC]/50"
                                    />
                                {:else if currentUser.avatar}
                                    <img
                                        src={getAvatarUrl(currentUser.avatar)}
                                        alt="User Avatar"
                                        class="w-32 h-32 rounded-full object-cover shadow-2xl border-4 border-[#C392EC]/50"
                                        on:error={(event) => {
                                            const img = event.target as HTMLImageElement | null;
                                            if (img) img.style.display = 'none';
                                        }}
                                    />
                                {:else}
                                    <div class="w-32 h-32 rounded-full bg-gradient-to-r from-[#C392EC] to-[#85D5C8] flex items-center justify-center text-4xl font-bold text-white shadow-2xl">
                                        {currentUser.username ? currentUser.username.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                {/if}
                                
                                <label for="avatar-upload" class="absolute bottom-0 right-0 w-10 h-10 bg-[#C392EC] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#C392EC]/90 transition-colors shadow-lg">
                                    <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                    </svg>
                                </label>
                                <input
                                    id="avatar-upload"
                                    type="file"
                                    accept="image/*"
                                    class="hidden"
                                    on:change={handleAvatarChange}
                                />
                            </div>
                        </div>

                        <!-- Profile Info -->
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center justify-between mb-6">
                                <h2 class="text-2xl sm:text-3xl font-bold text-[#F0F0F0]">
                                    {currentUser.username || 'User'}
                                </h2>
                                <button
                                    class="bg-[#C392EC] text-white px-4 py-2 rounded-full font-semibold hover:opacity-90 transition-opacity"
                                    on:click={() => isEditing = !isEditing}
                                >
                                    {isEditing ? 'Cancel' : 'Edit Profile'}
                                </button>
                            </div>

                            {#if !isEditing}
                                <!-- Read-only Profile Info -->
                                <div class="space-y-4">
                                    <div class="flex items-center gap-3 p-4 bg-[#1A1A1A] rounded-xl">
                                        <div class="p-2 bg-[#85D5C8]/20 rounded-lg">
                                            <svg class="w-5 h-5 text-[#85D5C8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"></path>
                                            </svg>
                                        </div>
                                        <div class="flex-1">
                                            <p class="text-sm text-[#A0A0A0]">Email</p>
                                            <p class="text-[#F0F0F0] font-medium">{currentUser.email}</p>
                                        </div>
                                    </div>

                                    <div class="flex items-center gap-3 p-4 bg-[#1A1A1A] rounded-xl">
                                        <div class="p-2 bg-[#C392EC]/20 rounded-lg">
                                            <svg class="w-5 h-5 text-[#C392EC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                                            </svg>
                                        </div>
                                        <div class="flex-1">
                                            <p class="text-sm text-[#A0A0A0]">Referral Code</p>
                                            <p class="text-[#F0F0F0] font-mono font-medium">{currentUser.referralCode || 'Not set'}</p>
                                        </div>
                                    </div>

                                    <div class="flex items-center gap-3 p-4 bg-[#1A1A1A] rounded-xl">
                                        <div class="p-2 bg-[#85D5C8]/20 rounded-lg">
                                            <svg class="w-5 h-5 text-[#85D5C8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                            </svg>
                                        </div>
                                        <div class="flex-1">
                                            <p class="text-sm text-[#A0A0A0]">Member Since</p>
                                            <p class="text-[#F0F0F0] font-medium">{formatDate(currentUser.created)}</p>
                                        </div>
                                    </div>

                                    <div class="flex items-center gap-3 p-4 bg-[#1A1A1A] rounded-xl">
                                        <div class="p-2 bg-[#C392EC]/20 rounded-lg">
                                            <svg class="w-5 h-5 text-[#C392EC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                            </svg>
                                        </div>
                                        <div class="flex-1">
                                            <p class="text-sm text-[#A0A0A0]">Account Status</p>
                                            <p class="text-[#F0F0F0] font-medium">
                                                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#85D5C8]/20 text-[#85D5C8]">
                                                    {currentUser.verified ? 'Verified' : 'Pending Verification'}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            {:else}
                                <!-- Edit Profile Form -->
                                <form method="POST" action="?/updateProfile" use:enhance={() => {
                                    isSubmitting = true;
                                    return async ({ result, update }) => {
                                        await update();
                                        isSubmitting = false;
                                        if (result.type === 'success') {
                                            isEditing = false;
                                        }
                                    };
                                }}>
                                    <div class="space-y-4">
                                        <div>
                                            <label for="username" class="block text-sm font-medium text-[#A0A0A0] mb-2">Username</label>
                                            <input
                                                type="text"
                                                id="username"
                                                name="username"
                                                value={currentUser.username || ''}
                                                class="w-full px-4 py-3 bg-[#1A1A1A] border border-[#3A3A3A] rounded-lg text-[#F0F0F0] placeholder-[#666] focus:outline-none focus:border-[#85D5C8] transition-colors"
                                                placeholder="Enter username"
                                            />
                                        </div>

                                        <div>
                                            <label for="email" class="block text-sm font-medium text-[#A0A0A0] mb-2">Email</label>
                                            <input
                                                type="email"
                                                id="email"
                                                name="email"
                                                value={currentUser.email || ''}
                                                class="w-full px-4 py-3 bg-[#1A1A1A] border border-[#3A3A3A] rounded-lg text-[#F0F0F0] placeholder-[#666] focus:outline-none focus:border-[#85D5C8] transition-colors"
                                                placeholder="Enter email"
                                            />
                                        </div>

                                        <div class="flex gap-4">
                                            <button
                                                type="button"
                                                class="flex-1 bg-[#3A3A3A] text-[#F0F0F0] px-4 py-3 rounded-lg font-semibold hover:bg-[#3A3A3A]/80 transition-colors"
                                                on:click={() => isEditing = false}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
                                                class="flex-1 bg-[#C392EC] text-white px-4 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {isSubmitting ? 'Saving...' : 'Save Changes'}
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            {/if}
                        </div>
                    </div>
                </div>

                <!-- Account Statistics -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div class="bg-[#2B2B2B] rounded-xl p-6 border border-[#2B2B2B] hover:border-[#85D5C8]/20 transition-all duration-300">
                        <div class="flex items-center justify-between mb-4">
                            <div class="p-3 bg-[#85D5C8]/20 rounded-lg">
                                <svg class="w-6 h-6 text-[#85D5C8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                                </svg>
                            </div>
                        </div>
                        <h3 class="text-lg font-semibold text-[#F0F0F0] mb-2">Wallet Balance</h3>
                        <p class="text-2xl font-bold text-[#85D5C8]">${currentUser.walletBalance || 0}</p>
                    </div>

                    <div class="bg-[#2B2B2B] rounded-xl p-6 border border-[#2B2B2B] hover:border-[#C392EC]/20 transition-all duration-300">
                        <div class="flex items-center justify-between mb-4">
                            <div class="p-3 bg-[#C392EC]/20 rounded-lg">
                                <svg class="w-6 h-6 text-[#C392EC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                                </svg>
                            </div>
                        </div>
                        <h3 class="text-lg font-semibold text-[#F0F0F0] mb-2">Commissions Earned</h3>
                        <p class="text-2xl font-bold text-[#C392EC]">${currentUser.commissionsEarned || 0}</p>
                    </div>

                    <div class="bg-[#2B2B2B] rounded-xl p-6 border border-[#2B2B2B] hover:border-[#85D5C8]/20 transition-all duration-300">
                        <div class="flex items-center justify-between mb-4">
                            <div class="p-3 bg-[#85D5C8]/20 rounded-lg">
                                <svg class="w-6 h-6 text-[#85D5C8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                            </div>
                        </div>
                        <h3 class="text-lg font-semibold text-[#F0F0F0] mb-2">Account Role</h3>
                        <p class="text-2xl font-bold text-[#85D5C8] capitalize">{currentUser.role || 'user'}</p>
                    </div>
                </div>
            </div>
        </div>
    {/if}
</main>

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

