<script lang="ts">
    import { createAccount } from '$lib/auth.js';
    import { goto } from '$app/navigation';

    let formData = {
        email: '',
        username: '',
        password: '',
        passwordConfirm: '',
        referralCode: '',
        role: 'user'
    };

    let loading = false;
    let error = '';
    let success = '';

    async function handleSubmit() {
        loading = true;
        error = '';
        success = '';

        const result = await createAccount(formData);

        if ((result as any).success) {
            success = (result as any).message || 'Account created successfully!';
            
            // Clear form
            formData = {
                email: '',
                username: '',
                password: '',
                passwordConfirm: '',
                referralCode: '',
                role: 'user'
            };

            // Redirect to login after 3 seconds
            setTimeout(() => {
                goto('/login');
            }, 3000);
        } else {
            error = (result as any).error || 'Failed to create account';
        }

        loading = false;
    }

    function handleFormSubmit() {
        error = '';
        handleSubmit();
    }
</script>

<svelte:head>
    <title>Create Account - VIN</title>
</svelte:head>

<main class="bg-[#1A1A1A] min-h-screen">
    <section class="px-4 sm:px-8 md:px-12 lg:px-24 xl:px-32 py-12 sm:py-16 lg:py-24 mx-auto max-w-7xl">
        <div class="flex flex-col lg:flex-row items-center justify-between">
            
            <!-- Left Column: Registration Form -->
            <div class="w-full lg:w-1/2 lg:pr-12">
                <!-- Headline & Description -->
                <h1 class="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#F0F0F0] leading-tight">
                    Join Our Community
                </h1>
                <p class="mt-4 sm:mt-6 text-base sm:text-lg leading-relaxed text-[#A0A0A0]">
                    Create your account and start your journey with us.
                </p>
                
                <!-- Registration Form Card -->
                <div class="mt-8 sm:mt-12">
                    <div class="bg-[#2B2B2B] rounded-xl p-6 sm:p-8 shadow-lg border border-[#2B2B2B] hover:border-[#85D5C8]/20 transition-all duration-300">
                        <form class="space-y-6" on:submit|preventDefault={handleFormSubmit}>
                            {#if error}
                                <div class="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg">
                                    {error}
                                </div>
                            {/if}

                            {#if success}
                                <div class="bg-green-900/20 border border-green-500/30 text-green-400 px-4 py-3 rounded-lg">
                                    {success}
                                </div>
                            {/if}

                            <div>
                                <label for="email" class="block text-sm font-medium text-[#F0F0F0] mb-2">
                                    Email address
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autocomplete="email"
                                    required
                                    bind:value={formData.email}
                                    class="w-full px-4 py-3 bg-[#1A1A1A] border border-[#404040] rounded-lg text-[#F0F0F0] placeholder-[#A0A0A0] focus:outline-none focus:ring-2 focus:ring-[#85D5C8] focus:border-transparent transition-all duration-300"
                                    placeholder="Enter your email"
                                />
                            </div>

                            <div>
                                <label for="username" class="block text-sm font-medium text-[#F0F0F0] mb-2">
                                    Username
                                </label>
                                <input
                                    id="username"
                                    name="username"
                                    type="text"
                                    autocomplete="username"
                                    required
                                    bind:value={formData.username}
                                    class="w-full px-4 py-3 bg-[#1A1A1A] border border-[#404040] rounded-lg text-[#F0F0F0] placeholder-[#A0A0A0] focus:outline-none focus:ring-2 focus:ring-[#85D5C8] focus:border-transparent transition-all duration-300"
                                    placeholder="Choose a username"
                                />
                            </div>

                            <div>
                                <label for="password" class="block text-sm font-medium text-[#F0F0F0] mb-2">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autocomplete="new-password"
                                    required
                                    bind:value={formData.password}
                                    class="w-full px-4 py-3 bg-[#1A1A1A] border border-[#404040] rounded-lg text-[#F0F0F0] placeholder-[#A0A0A0] focus:outline-none focus:ring-2 focus:ring-[#85D5C8] focus:border-transparent transition-all duration-300"
                                    placeholder="Enter your password"
                                />
                            </div>

                            <div>
                                <label for="passwordConfirm" class="block text-sm font-medium text-[#F0F0F0] mb-2">
                                    Confirm Password
                                </label>
                                <input
                                    id="passwordConfirm"
                                    name="passwordConfirm"
                                    type="password"
                                    autocomplete="new-password"
                                    required
                                    bind:value={formData.passwordConfirm}
                                    class="w-full px-4 py-3 bg-[#1A1A1A] border border-[#404040] rounded-lg text-[#F0F0F0] placeholder-[#A0A0A0] focus:outline-none focus:ring-2 focus:ring-[#85D5C8] focus:border-transparent transition-all duration-300"
                                    placeholder="Confirm your password"
                                />
                            </div>

                            <div>
                                <label for="referralCode" class="block text-sm font-medium text-[#F0F0F0] mb-2">
                                    Referral Code (Optional)
                                </label>
                                <input
                                    id="referralCode"
                                    name="referralCode"
                                    type="text"
                                    bind:value={formData.referralCode}
                                    class="w-full px-4 py-3 bg-[#1A1A1A] border border-[#404040] rounded-lg text-[#F0F0F0] placeholder-[#A0A0A0] focus:outline-none focus:ring-2 focus:ring-[#85D5C8] focus:border-transparent transition-all duration-300"
                                    placeholder="Enter referral code if you have one"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                class="w-full bg-[#C392EC] text-[#FFFFFF] px-6 py-3 rounded-full font-semibold text-base hover:opacity-90 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                            >
                                {#if loading}
                                    <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Creating account...
                                {:else}
                                    Create account
                                {/if}
                            </button>
                        </form>

                        <div class="mt-6">
                            <div class="relative">
                                <div class="absolute inset-0 flex items-center">
                                    <div class="w-full border-t border-[#404040]"></div>
                                </div>
                                <div class="relative flex justify-center text-sm">
                                    <span class="px-2 bg-[#2B2B2B] text-[#A0A0A0]">Already have an account?</span>
                                </div>
                            </div>

                            <div class="mt-6">
                                <a
                                    href="/login"
                                    class="w-full flex justify-center py-3 px-4 border border-[#404040] rounded-full text-sm font-medium text-[#F0F0F0] bg-[#1A1A1A] hover:bg-[#2B2B2B] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#85D5C8] transition-all duration-300"
                                >
                                    Sign in
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Column: Decorative Elements & Features -->
            <div class="w-full lg:w-1/2 mt-8 lg:mt-0">
                <div class="relative w-full aspect-square max-w-md mx-auto lg:max-w-none">
                    <!-- Background & Decorative Shapes -->
                    <div class="absolute inset-0 bg-[#85D5C8]/20 rounded-[2rem] sm:rounded-[3rem] -rotate-3"></div>
                    
                    <div class="absolute inset-0">
                        <!-- Decorative Elements -->
                        <div class="absolute -left-4 sm:-left-6 top-1/4 w-12 h-12 sm:w-20 sm:h-20 bg-[#C392EC]/60 rounded-full"></div>
                        <div class="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 w-16 h-16 sm:w-24 sm:h-24 bg-[#85D5C8]/60 rounded-2xl rotate-6"></div>
                        <div class="absolute bottom-4 sm:bottom-8 right-4 sm:right-8 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#F0F0F0] rounded-full"></div>
                        <div class="absolute top-4 sm:top-8 right-6 sm:right-12 w-2 h-2 sm:w-3 sm:h-3 bg-[#C392EC] rounded-full"></div>
                    </div>

                    <!-- Features Card -->
                    <div class="relative z-10 w-[95%] sm:w-[90%] mx-auto mt-4 sm:mt-8">
                        <div class="bg-[#2B2B2B] rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-lg border border-[#2B2B2B]">
                            <h3 class="text-lg sm:text-xl lg:text-2xl font-bold text-[#F0F0F0] mb-4 sm:mb-6 text-center">Why Join Us?</h3>
                            
                            <div class="space-y-4 sm:space-y-6">
                                <div class="flex items-start gap-3 sm:gap-4">
                                    <div class="p-2 sm:p-3 bg-[#85D5C8]/10 rounded-lg flex-shrink-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 sm:w-6 sm:h-6 text-[#85D5C8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div class="min-w-0">
                                        <h4 class="text-base sm:text-lg font-semibold text-[#F0F0F0]">Instant Access</h4>
                                        <p class="text-xs sm:text-sm text-[#A0A0A0] mt-1">Get started immediately after registration</p>
                                    </div>
                                </div>
                                
                                <div class="flex items-start gap-3 sm:gap-4">
                                    <div class="p-2 sm:p-3 bg-[#C392EC]/10 rounded-lg flex-shrink-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 sm:w-6 sm:h-6 text-[#C392EC]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                                        </svg>
                                    </div>
                                    <div class="min-w-0">
                                        <h4 class="text-base sm:text-lg font-semibold text-[#F0F0F0]">Free to Start</h4>
                                        <p class="text-xs sm:text-sm text-[#A0A0A0] mt-1">No hidden fees or charges</p>
                                    </div>
                                </div>
                                
                                <div class="flex items-start gap-3 sm:gap-4">
                                    <div class="p-2 sm:p-3 bg-[#85D5C8]/10 rounded-lg flex-shrink-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 sm:w-6 sm:h-6 text-[#85D5C8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                    </div>
                                    <div class="min-w-0">
                                        <h4 class="text-base sm:text-lg font-semibold text-[#F0F0F0]">Community Support</h4>
                                        <p class="text-xs sm:text-sm text-[#A0A0A0] mt-1">Connect with like-minded people</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
</main> 