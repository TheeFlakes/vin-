<script lang="ts">
    import { page } from '$app/stores';
    import { goto } from '$app/navigation';
    import { session } from '$lib/stores/session';
    import { onMount } from 'svelte';
    
    /** @type {import('./$types').PageData} */
    export let data;
    
    let course = data.course;
    let lessons = data.lessons;
    let currentLessonIndex = 0;
    let completedLessons: string[] = [];
    let userProgress: any = null;
    let loading = false;
    let sidebarOpen = true;
    
    // Get current user
    $: user = session.getUser();
    
    onMount(async () => {
        if (user) {
            await loadUserProgress();
        }
    });
    
    // Show welcome message for returning users
    $: isReturningUser = userProgress && userProgress.last_accessed;
    $: lastAccessedDate = userProgress?.last_accessed ? new Date(userProgress.last_accessed).toLocaleDateString() : null;
    
    // Load user progress
    async function loadUserProgress() {
        if (!user) return;
        
        try {
            const response = await fetch(`/api/user-progress?courseId=${course.id}&userId=${user.id}`);
            const result = await response.json();
            
            if (result.success && result.progress) {
                userProgress = result.progress;
                completedLessons = JSON.parse(userProgress.completed_lessons || '[]');
                
                // If user has a current lesson saved, try to find it
                if (userProgress.current_lesson) {
                    const savedLessonIndex = lessons.findIndex((lesson: any) => 
                        lesson.id === userProgress.current_lesson
                    );
                    if (savedLessonIndex >= 0) {
                        currentLessonIndex = savedLessonIndex;
                        return;
                    }
                }
                
                // Otherwise, set current lesson to the next available lesson
                currentLessonIndex = getNextAvailableLessonIndex();
            }
        } catch (error) {
            console.error('Error loading user progress:', error);
        }
    }
    
    // Update user progress
    async function updateProgress(lessonId: string, markAsCompleted = false) {
        if (!user) return;
        
        loading = true;
        try {
            let updatedCompletedLessons = [...completedLessons];
            
            if (markAsCompleted && !completedLessons.includes(lessonId)) {
                updatedCompletedLessons.push(lessonId);
            }
            
            const completionPercentage = Math.round((updatedCompletedLessons.length / lessons.length) * 100);
            
            const response = await fetch('/api/user-progress', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: user.id,
                    courseId: course.id,
                    completedLessons: updatedCompletedLessons,
                    currentLesson: lessonId,
                    completionPercentage: completionPercentage
                })
            });
            
            const result = await response.json();
            if (result.success) {
                userProgress = result.progress;
                completedLessons = updatedCompletedLessons;
            }
        } catch (error) {
            console.error('Error updating progress:', error);
        } finally {
            loading = false;
        }
    }
    
    // Navigate to lesson
    function goToLesson(index: number) {
        // Allow navigation to all lessons
        currentLessonIndex = index;
        updateProgress(lessons[index].id);
    }
    

    
    // Go to next lesson
    function nextLesson() {
        if (currentLessonIndex < lessons.length - 1) {
            const nextIndex = currentLessonIndex + 1;
            goToLesson(nextIndex);
        }
    }
    
    // Go to previous lesson
    function previousLesson() {
        if (currentLessonIndex > 0) {
            goToLesson(currentLessonIndex - 1);
        }
    }
    
    // Calculate progress percentage
    $: progressPercentage = lessons.length > 0 ? Math.round((completedLessons.length / lessons.length) * 100) : 0;
    
    // Get current lesson
    $: currentLesson = lessons[currentLessonIndex];
    
    // Check if current lesson is completed
    $: isCurrentLessonCompleted = completedLessons.includes(currentLesson?.id);
    
    // Check if next lesson is locked (for button state)
    // All lessons are now accessible
    $: isNextLessonLocked = false;
    
    // Check if a lesson is locked (all lessons are now accessible)
    function isLessonLocked(lessonIndex: number): boolean {
        return false; // All lessons are accessible
    }
    
    // Get the next available lesson index
    function getNextAvailableLessonIndex(): number {
        return 0; // Start from first lesson since all are accessible
    }
</script>

<svelte:head>
    <title>Learning: {course.title}</title>
</svelte:head>

<div class="learning-container">
    <!-- Header -->
    <div class="header">
        <div class="header-left">
            <button on:click={() => goto(`/dashboard/courses/${course.id}`)} class="back-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
                </svg>
                Back to Course
            </button>
                    <div class="course-info">
            <h1>{course.title}</h1>
            {#if isReturningUser}
                <div class="welcome-back">
                    <span class="welcome-text">Welcome back! You last accessed this course on {lastAccessedDate}</span>
                </div>
            {/if}
            <div class="progress-bar">
                <div class="progress-fill" style="width: {progressPercentage}%"></div>
            </div>
            <span class="progress-text">{progressPercentage}% Complete</span>
        </div>
        </div>
        
        <div class="header-right">
            <button 
                on:click={() => sidebarOpen = !sidebarOpen}
                class="sidebar-toggle"
                aria-label="Toggle lesson sidebar"
            >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
                </svg>
            </button>
        </div>
    </div>

    <div class="main-content">
        <!-- Sidebar -->
        <aside class="sidebar {sidebarOpen ? 'open' : ''}">
            <div class="sidebar-header">
                <h3>Course Content</h3>
                <span class="lesson-count">{lessons.length} lessons</span>
            </div>
            
            <div class="lessons-list">
                {#each lessons as lesson, index}
                    {@const isLocked = isLessonLocked(index)}
                    <button 
                        class="lesson-item {index === currentLessonIndex ? 'active' : ''} {completedLessons.includes(lesson.id) ? 'completed' : ''}"
                        on:click={() => goToLesson(index)}
                        on:keydown={(e) => e.key === 'Enter' && goToLesson(index)}
                        aria-label="Go to lesson {index + 1}: {lesson.title}"
                    >
                        <div class="lesson-number">
                            {index + 1}
                        </div>
                        <div class="lesson-content">
                            <h4>{lesson.title}</h4>
                            {#if lesson.duration}
                                <span class="lesson-duration">{lesson.duration}</span>
                            {/if}
                        </div>
                        <div class="lesson-status">
                            {#if completedLessons.includes(lesson.id)}
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path d="M20 6L9 17l-5-5"></path>
                                </svg>
                            {:else if index === currentLessonIndex}
                                <div class="current-indicator"></div>
                            {/if}
                        </div>
                    </button>
                {/each}
            </div>
        </aside>

        <!-- Main Learning Area -->
        <main class="learning-area">
            {#if currentLesson}
                <div class="lesson-content">
                    <div class="lesson-header">
                        <div class="lesson-meta">
                            <span class="lesson-number">Lesson {currentLessonIndex + 1} of {lessons.length}</span>
                            {#if currentLesson.duration}
                                <span class="lesson-duration">{currentLesson.duration}</span>
                            {/if}
                        </div>
                        <h2>{currentLesson.title}</h2>
                    </div>
                    
                    <div class="lesson-body">
                        {#if currentLesson.content}
                            <div class="content-text">
                                {currentLesson.content}
                            </div>
                        {/if}
                        
                        {#if currentLesson.video_url}
                            <div class="video-container">
                                <iframe 
                                    src={currentLesson.video_url} 
                                    frameborder="0" 
                                    allowfullscreen
                                    class="lesson-video"
                                    title="Lesson video: {currentLesson.title}"
                                ></iframe>
                            </div>
                        {/if}
                        
                        {#if currentLesson.attachments}
                            <div class="attachments">
                                <h4>Attachments</h4>
                                <div class="attachment-list">
                                    {#each currentLesson.attachments || [] as attachment}
                                        <a href={attachment.url} class="attachment-item" target="_blank">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                                <polyline points="14,2 14,8 20,8"></polyline>
                                            </svg>
                                            <span>{attachment.name}</span>
                                        </a>
                                    {/each}
                                </div>
                            </div>
                        {/if}
                    </div>
                    
                    <div class="lesson-actions">
                        <div class="action-buttons">
                            <button 
                                on:click={previousLesson}
                                disabled={currentLessonIndex === 0}
                                class="nav-btn prev"
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
                                </svg>
                                Previous
                            </button>
                            

                            
                            <button 
                                on:click={nextLesson}
                                disabled={currentLessonIndex === lessons.length - 1}
                                class="nav-btn next"
                            >
                                Next
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
                                </svg>
                            </button>
                        </div>
                        

                    </div>
                </div>
            {:else}
                <div class="no-lessons">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14,2 14,8 20,8"></polyline>
                    </svg>
                    <h3>No lessons available</h3>
                    <p>This course doesn't have any lessons yet.</p>
                </div>
            {/if}
        </main>
    </div>
</div>

<style>
    .learning-container {
        height: 100vh;
        display: flex;
        flex-direction: column;
        background: #1A1A1A;
    }
    
    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 2rem;
        background: #2B2B2B;
        border-bottom: 1px solid #3B3B3B;
    }
    
    .header-left {
        display: flex;
        align-items: center;
        gap: 2rem;
    }
    
    .back-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        background: #1A1A1A;
        color: #F0F0F0;
        border: none;
        border-radius: 0.5rem;
        font-size: 0.875rem;
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .back-btn:hover {
        background: #3B3B3B;
    }
    
    .course-info h1 {
        font-size: 1.5rem;
        font-weight: 600;
        color: #F0F0F0;
        margin: 0 0 0.5rem 0;
    }
    
    .progress-bar {
        width: 200px;
        height: 8px;
        background: #3B3B3B;
        border-radius: 4px;
        overflow: hidden;
        margin-bottom: 0.25rem;
    }
    
    .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #C392EC, #85D5C8);
        transition: width 0.3s ease;
    }
    
    .progress-text {
        font-size: 0.875rem;
        color: #A0A0A0;
    }
    
    .welcome-back {
        margin-bottom: 0.5rem;
    }
    
    .welcome-text {
        font-size: 0.875rem;
        color: #85D5C8;
        font-style: italic;
    }
    
    .sidebar-toggle {
        padding: 0.5rem;
        background: #1A1A1A;
        color: #F0F0F0;
        border: none;
        border-radius: 0.5rem;
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .sidebar-toggle:hover {
        background: #3B3B3B;
    }
    
    .main-content {
        flex: 1;
        display: flex;
        overflow: hidden;
    }
    
    .sidebar {
        width: 350px;
        background: #2B2B2B;
        border-right: 1px solid #3B3B3B;
        display: flex;
        flex-direction: column;
        transition: transform 0.3s ease;
    }
    
    .sidebar.open {
        transform: translateX(0);
    }
    
    @media (max-width: 768px) {
        .sidebar {
            position: fixed;
            top: 0;
            left: 0;
            height: 100vh;
            z-index: 50;
            transform: translateX(-100%);
        }
    }
    
    .sidebar-header {
        padding: 1.5rem;
        border-bottom: 1px solid #3B3B3B;
    }
    
    .sidebar-header h3 {
        color: #F0F0F0;
        margin: 0 0 0.5rem 0;
        font-size: 1.25rem;
    }
    
    .lesson-count {
        color: #A0A0A0;
        font-size: 0.875rem;
    }
    
    .lessons-list {
        flex: 1;
        overflow-y: auto;
        padding: 1rem;
    }
    
    .lesson-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        border-radius: 0.5rem;
        cursor: pointer;
        transition: all 0.2s;
        margin-bottom: 0.5rem;
    }
    
    .lesson-item:hover {
        background: #3B3B3B;
    }
    
    .lesson-item.active {
        background: #C392EC;
        color: #1A1A1A;
    }
    
    .lesson-item.completed {
        background: #059669;
        color: white;
    }
    
    .lesson-item.locked {
        opacity: 0.6;
        cursor: not-allowed;
        background: #1A1A1A;
        border: 1px solid #3B3B3B;
    }
    
    .lesson-item.locked:hover {
        background: #1A1A1A;
    }
    
    .lesson-number {
        width: 2rem;
        height: 2rem;
        background: #1A1A1A;
        color: #F0F0F0;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        font-size: 0.875rem;
    }
    
    .lesson-number svg {
        width: 1rem;
        height: 1rem;
        color: #DC2626;
    }
    
    .lesson-item.active .lesson-number,
    .lesson-item.completed .lesson-number {
        background: rgba(255, 255, 255, 0.2);
        color: inherit;
    }
    
    .lesson-content {
        flex: 1;
    }
    
    .lesson-content h4 {
        margin: 0 0 0.25rem 0;
        font-size: 0.875rem;
        font-weight: 500;
        color: #F0F0F0;
    }
    
    .lesson-duration {
        font-size: 0.75rem;
        opacity: 0.8;
        color: #F0F0F0;
    }
    
    .locked-text {
        font-size: 0.75rem;
        color: #DC2626;
        font-style: italic;
    }
    
    .lesson-status {
        width: 1.5rem;
        height: 1.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .lesson-status svg {
        width: 1.25rem;
        height: 1.25rem;
        color: white;
    }
    
    .lesson-item.locked .lesson-status svg {
        color: #DC2626;
    }
    
    .current-indicator {
        width: 0.75rem;
        height: 0.75rem;
        background: #F0F0F0;
        border-radius: 50%;
    }
    
    .learning-area {
        flex: 1;
        overflow-y: auto;
        padding: 2rem;
    }
    
    .lesson-content {
        max-width: 800px;
        margin: 0 auto;
    }
    
    .lesson-header {
        margin-bottom: 2rem;
    }
    
    .lesson-meta {
        display: flex;
        gap: 1rem;
        margin-bottom: 1rem;
    }
    
    .lesson-meta span {
        color: #A0A0A0;
        font-size: 0.875rem;
    }
    
    .lesson-header h2 {
        color: #F0F0F0;
        font-size: 2rem;
        font-weight: 600;
        margin: 0;
    }
    
    .lesson-body {
        margin-bottom: 3rem;
    }
    
    .content-text {
        color: #A0A0A0;
        line-height: 1.7;
        font-size: 1.1rem;
        margin-bottom: 2rem;
    }
    
    .video-container {
        margin-bottom: 2rem;
    }
    
    .lesson-video {
        width: 100%;
        height: 400px;
        border-radius: 0.5rem;
    }
    
    .attachments h4 {
        color: #F0F0F0;
        margin: 0 0 1rem 0;
    }
    
    .attachment-list {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }
    
    .attachment-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 1rem;
        background: #2B2B2B;
        border-radius: 0.5rem;
        color: #F0F0F0;
        text-decoration: none;
        transition: all 0.2s;
    }
    
    .attachment-item:hover {
        background: #3B3B3B;
    }
    
    .attachment-item svg {
        width: 1.25rem;
        height: 1.25rem;
        color: #85D5C8;
    }
    
    .lesson-actions {
        border-top: 1px solid #3B3B3B;
        padding-top: 2rem;
    }
    
    .action-buttons {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
    }
    
    .nav-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem 1.5rem;
        background: #2B2B2B;
        color: #F0F0F0;
        border: none;
        border-radius: 0.5rem;
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .nav-btn:hover:not(:disabled) {
        background: #3B3B3B;
    }
    
    .nav-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
    
    .complete-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem 2rem;
        background: linear-gradient(135deg, #C392EC, #85D5C8);
        color: #1A1A1A;
        border: none;
        border-radius: 0.5rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .complete-btn:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 10px 25px rgba(195, 146, 236, 0.3);
    }
    
    .complete-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }
    
    .complete-btn.completed {
        background: #059669;
        color: white;
    }
    
    .course-completion {
        margin-top: 2rem;
        text-align: center;
    }
    
    .completion-card {
        background: #2B2B2B;
        border-radius: 1rem;
        padding: 3rem;
        border: 2px solid #C392EC;
    }
    
    .completion-card svg {
        width: 4rem;
        height: 4rem;
        color: #C392EC;
        margin: 0 auto 1rem;
    }
    
    .completion-card h3 {
        color: #F0F0F0;
        font-size: 1.5rem;
        margin: 0 0 0.5rem 0;
    }
    
    .completion-card p {
        color: #A0A0A0;
        margin: 0 0 2rem 0;
    }
    
    .certificate-btn {
        padding: 1rem 2rem;
        background: linear-gradient(135deg, #C392EC, #85D5C8);
        color: #1A1A1A;
        border: none;
        border-radius: 0.5rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .certificate-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 25px rgba(195, 146, 236, 0.3);
    }
    
    .no-lessons {
        text-align: center;
        padding: 4rem 2rem;
        color: #A0A0A0;
    }
    
    .no-lessons svg {
        width: 4rem;
        height: 4rem;
        margin: 0 auto 1rem;
        color: #3B3B3B;
    }
    
    .no-lessons h3 {
        color: #F0F0F0;
        margin: 0 0 0.5rem 0;
    }
    
    @media (max-width: 768px) {
        .header {
            padding: 1rem;
        }
        
        .header-left {
            gap: 1rem;
        }
        
        .course-info h1 {
            font-size: 1.25rem;
        }
        
        .progress-bar {
            width: 150px;
        }
        
        .learning-area {
            padding: 1rem;
        }
        
        .lesson-header h2 {
            font-size: 1.5rem;
        }
        
        .action-buttons {
            flex-direction: column;
            gap: 1rem;
        }
        
        .nav-btn {
            width: 100%;
            justify-content: center;
        }
    }
</style> 