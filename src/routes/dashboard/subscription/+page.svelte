<script lang="ts">
    import { goto } from '$app/navigation';
    
    // ======================
    // Props & Data
    // ======================
    export let data;
    
    $: ({ subscriptions, error } = data);
    
    // ======================
    // Functions
    // ======================
    function navigateToCourse(courseId: string) {
        goto(`/dashboard/courses/${courseId}/learn`);
    }
    
    function getCourseIcon(courseName: string): string {
        // Simple icon mapping based on course name
        if (courseName.toLowerCase().includes('faceless')) {
            return '🎭';
        } else if (courseName.toLowerCase().includes('income')) {
            return '💰';
        } else if (courseName.toLowerCase().includes('freedom')) {
            return '🚀';
        } else {
            return '📚';
        }
    }
    
    function formatDate(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
</script>

<!-- ====================== -->
<!-- Component Template     -->
<!-- ====================== -->

<main class="bg-[#1A1A1A] min-h-screen">
    <!-- ===== Subscription Section ===== -->
    <section class="px-4 sm:px-8 md:px-12 lg:px-24 xl:px-32 py-12 sm:py-16 lg:py-24 mx-auto max-w-7xl">
        <div class="flex flex-col lg:flex-row items-start lg:items-center justify-between">
             
            <!-- Left Column -->
            <div class="w-full lg:w-1/2 lg:pr-12">
                <h1 class="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#F0F0F0] leading-tight">
                    Your Course Subscriptions
                </h1>
                <p class="mt-4 sm:mt-6 text-base sm:text-lg leading-relaxed text-[#A0A0A0]">
                    Continue your learning journey with your subscribed courses.
                </p>
                
                {#if error}
                    <div class="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                        <p class="text-red-400 text-sm">{error}</p>
                    </div>
                {/if}
                
                <div class="mt-8 sm:mt-12 space-y-4 sm:space-y-6">
                    {#if subscriptions && subscriptions.length > 0}
                        {#each subscriptions as subscription}
                            {@const course = subscription.expand?.course}
                            {#if course}
                                <div 
                                    class="bg-[#2B2B2B] rounded-xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-[#2B2B2B] hover:border-[#85D5C8]/20 cursor-pointer" 
                                    role="button"
                                    tabindex="0"
                                    on:click={() => navigateToCourse(course.id)}
                                    on:keydown={(e) => e.key === 'Enter' && navigateToCourse(course.id)}
                                >
                                    <div class="flex flex-col sm:flex-row sm:items-start gap-4">
                                        <div class="p-2 sm:p-3 bg-[#C392EC]/10 rounded-lg self-start">
                                            <span class="text-xl sm:text-2xl">{getCourseIcon(course.name)}</span>
                                        </div>
                                        
                                        <div class="flex-1 min-w-0">
                                            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3 sm:mb-2">
                                                <h3 class="text-lg sm:text-xl font-semibold text-[#F0F0F0]">{course.name}</h3>
                                                <span class="text-sm text-[#85D5C8]">Subscribed</span>
                                            </div>
                                            <p class="text-sm sm:text-base text-[#A0A0A0] mb-4 leading-relaxed">
                                                {course.description || 'Continue your learning journey with this course.'}
                                            </p>
                                            
                                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                                                <div class="flex items-center text-xs sm:text-sm text-[#A0A0A0]">
                                                    <svg class="w-3 h-3 sm:w-4 sm:h-4 mr-2 text-[#85D5C8] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                                    </svg>
                                                    <span>Subscribed: {formatDate(subscription.created)}</span>
                                                </div>
                                            </div>
                                            
                                            <button 
                                                class="inline-block w-full sm:w-auto bg-[#C392EC] text-[#FFFFFF] px-4 sm:px-6 py-2.5 sm:py-3 rounded-full font-semibold text-sm sm:text-base hover:opacity-90 transition-opacity duration-300 text-center"
                                                on:click|stopPropagation={() => navigateToCourse(course.id)}
                                            >
                                                Continue Learning
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            {/if}
                        {/each}
                    {:else}
                        <div class="bg-[#2B2B2B] rounded-xl p-8 text-center border border-[#2B2B2B]">
                            <div class="p-4 bg-[#C392EC]/10 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                                <span class="text-2xl">📚</span>
                            </div>
                            <h3 class="text-xl font-semibold text-[#F0F0F0] mb-2">No Subscriptions Yet</h3>
                            <p class="text-[#A0A0A0] mb-6">You haven't subscribed to any courses yet. Explore our course catalog to get started!</p>
                            <a 
                                href="/dashboard/courses"
                                class="inline-block bg-[#C392EC] text-[#FFFFFF] px-6 py-3 rounded-full font-semibold hover:opacity-90 transition-opacity duration-300"
                            >
                                Browse Courses
                            </a>
                        </div>
                    {/if}
                </div>
            </div>

            <!-- Right Column -->
            <div class="w-full lg:w-1/2 mt-8 lg:mt-0">
                <div class="relative w-full aspect-square max-w-md mx-auto lg:max-w-none">
                    <div class="absolute inset-0 bg-[#85D5C8]/20 rounded-[2rem] sm:rounded-[3rem] -rotate-3"></div>
                    
                    <div class="absolute inset-0">
                        <div class="absolute -left-4 sm:-left-6 top-1/4 w-12 h-12 sm:w-20 sm:h-20 bg-[#C392EC]/60 rounded-full"></div>
                        <div class="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 w-16 h-16 sm:w-24 sm:h-24 bg-[#85D5C8]/60 rounded-2xl rotate-6"></div>
                    </div>

                    <div class="relative z-10 w-[95%] sm:w-[90%] mx-auto mt-4 sm:mt-8">
                        <div class="bg-[#2B2B2B] rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-lg border border-[#2B2B2B]">
                            <h3 class="text-lg sm:text-xl lg:text-2xl font-bold text-[#F0F0F0] mb-4 sm:mb-6 text-center">Your Learning Journey</h3>
                            
                            <div class="space-y-4 sm:space-y-6">
                                <div class="flex items-start gap-3 sm:gap-4">
                                    <div class="p-2 sm:p-3 bg-[#85D5C8]/10 rounded-lg flex-shrink-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 sm:w-6 sm:h-6 text-[#85D5C8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div class="min-w-0">
                                        <h4 class="text-base sm:text-lg font-semibold text-[#F0F0F0]">Active Subscriptions</h4>
                                        <p class="text-xs sm:text-sm text-[#A0A0A0] mt-1">{subscriptions?.length || 0} courses</p>
                                    </div>
                                </div>
                                
                                <div class="flex items-start gap-3 sm:gap-4">
                                    <div class="p-2 sm:p-3 bg-[#C392EC]/10 rounded-lg flex-shrink-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 sm:w-6 sm:h-6 text-[#C392EC]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                        </svg>
                                    </div>
                                    <div class="min-w-0">
                                        <h4 class="text-base sm:text-lg font-semibold text-[#F0F0F0]">Lifetime Access</h4>
                                        <p class="text-xs sm:text-sm text-[#A0A0A0] mt-1">Learn at your own pace</p>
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
