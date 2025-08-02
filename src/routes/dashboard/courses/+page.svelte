<script lang="ts">
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    
    /** @type {import('./$types').PageData} */
    export let data;
    
    let courses = data.courses || [];
    let filteredCourses = courses;
    let searchTerm = '';
    let loading = false;
    let error = data.error;
    
    // Search functionality
    $: {
        if (searchTerm.trim() === '') {
            filteredCourses = courses;
        } else {
            filteredCourses = courses.filter((course: any) => 
                course.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                course.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                course.category?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
    }
    
    // Refresh courses
    async function refreshCourses() {
        loading = true;
        try {
            const response = await fetch('/api/courses');
            const result = await response.json();
            if (result.success) {
                courses = result.courses || [];
                filteredCourses = courses;
                error = null;
            } else {
                error = result.error || 'Failed to refresh courses';
            }
        } catch (err) {
            error = 'Failed to refresh courses';
            console.error('Error refreshing courses:', err);
        } finally {
            loading = false;
        }
    }
</script>

<svelte:head>
    <title>Courses - Dashboard</title>
</svelte:head>

<div class="courses-container">
    <div class="header">
        <div class="title-section">
            <h1>Courses</h1>
            <p>Explore all available courses</p>
        </div>
        
        <div class="actions">
            <div class="search-box">
                <input 
                    type="text" 
                    placeholder="Search courses..." 
                    bind:value={searchTerm}
                    class="search-input"
                />
                <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="m21 21-4.35-4.35"></path>
                </svg>
            </div>
            
            <button 
                on:click={refreshCourses} 
                disabled={loading}
                class="refresh-btn"
            >
                {loading ? 'Refreshing...' : 'Refresh'}
            </button>
        </div>
    </div>

    {#if error}
        <div class="error-message">
            <p>{error}</p>
            <button on:click={refreshCourses} class="retry-btn">Try Again</button>
        </div>
    {:else if filteredCourses.length === 0}
        <div class="empty-state">
            <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14,2 14,8 20,8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10,9 9,9 8,9"></polyline>
            </svg>
            <h3>No courses found</h3>
            <p>{searchTerm ? 'Try adjusting your search terms' : 'No courses are available at the moment'}</p>
        </div>
    {:else}
        <div class="courses-grid">
            {#each filteredCourses as course (course.id)}
                <button 
                    class="course-card" 
                    on:click={() => goto(`/dashboard/courses/${course.id}`)}
                    on:keydown={(e) => e.key === 'Enter' && goto(`/dashboard/courses/${course.id}`)}
                    aria-label="View course: {course.title || 'Untitled Course'}"
                >
                    {#if course.thumbnail}
                        <div class="course-image">
                            <img src={`https://vin254.pockethost.io/api/files/courses/${course.id}/${course.thumbnail}`} alt={course.title || 'Course'} />
                        </div>
                    {:else if course.image}
                        <div class="course-image">
                            <img src={course.image} alt={course.title || 'Course'} />
                        </div>
                    {:else}
                        <div class="course-image-placeholder">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                <polyline points="14,2 14,8 20,8"></polyline>
                                <line x1="16" y1="13" x2="8" y2="13"></line>
                                <line x1="16" y1="17" x2="8" y2="17"></line>
                                <polyline points="10,9 9,9 8,9"></polyline>
                            </svg>
                        </div>
                    {/if}
                    
                    <div class="course-content">
                        <div class="course-header">
                            <h3 class="course-title">{course.title || 'Untitled Course'}</h3>
                            {#if course.category}
                                <span class="course-category">{course.category}</span>
                            {/if}
                        </div>
                        
                        {#if course.description}
                            <p class="course-description">{course.description}</p>
                        {/if}
                        
                        <div class="course-meta">
                            {#if course.duration}
                                <span class="meta-item">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                        <circle cx="12" cy="12" r="10"></circle>
                                        <polyline points="12,6 12,12 16,14"></polyline>
                                    </svg>
                                    {course.duration}
                                </span>
                            {/if}
                            
                            {#if course.level}
                                <span class="meta-item">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
                                    </svg>
                                    {course.level}
                                </span>
                            {/if}
                        </div>
                        
                        <div class="course-actions">
                            <span class="view-btn">View Course</span>
                            {#if course.price && course.price > 0}
                                <span class="course-price">${course.price}</span>
                            {:else}
                                <span class="course-price free">Free</span>
                            {/if}
                        </div>
                    </div>
                </button>
            {/each}
        </div>
        
        <div class="results-info">
            <p>Showing {filteredCourses.length} of {courses.length} courses</p>
        </div>
    {/if}
</div>

<style>
    .courses-container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 2rem;
        background: #1A1A1A;
        min-height: 100vh;
    }
    
    .header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 2rem;
        gap: 2rem;
    }
    
    .title-section h1 {
        font-size: 2.5rem;
        font-weight: 700;
        color: #F0F0F0;
        margin: 0 0 0.5rem 0;
    }
    
    .title-section p {
        color: #A0A0A0;
        margin: 0;
        font-size: 1.1rem;
    }
    
    .actions {
        display: flex;
        gap: 1rem;
        align-items: center;
    }
    
    .search-box {
        position: relative;
        min-width: 300px;
    }
    
    .search-input {
        width: 100%;
        padding: 0.75rem 1rem 0.75rem 2.5rem;
        border: 1px solid #2B2B2B;
        border-radius: 0.5rem;
        font-size: 1rem;
        background: #2B2B2B;
        color: #F0F0F0;
        transition: border-color 0.2s, box-shadow 0.2s;
    }
    
    .search-input:focus {
        outline: none;
        border-color: #85D5C8;
        box-shadow: 0 0 0 3px rgba(133, 213, 200, 0.1);
    }
    
    .search-icon {
        position: absolute;
        left: 0.75rem;
        top: 50%;
        transform: translateY(-50%);
        width: 1.25rem;
        height: 1.25rem;
        color: #A0A0A0;
    }
    
    .refresh-btn {
        padding: 0.75rem 1.5rem;
        background: #C392EC;
        color: white;
        border: none;
        border-radius: 0.5rem;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 0.2s;
    }
    
    .refresh-btn:hover:not(:disabled) {
        background: #A855F7;
    }
    
    .refresh-btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
    
    .error-message {
        background: #2B2B2B;
        border: 1px solid #dc2626;
        color: #dc2626;
        padding: 1rem;
        border-radius: 0.5rem;
        text-align: center;
        margin-bottom: 2rem;
    }
    
    .retry-btn {
        background: #dc2626;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 0.25rem;
        cursor: pointer;
        margin-top: 0.5rem;
    }
    
    .empty-state {
        text-align: center;
        padding: 4rem 2rem;
        color: #A0A0A0;
    }
    
    .empty-icon {
        width: 4rem;
        height: 4rem;
        margin: 0 auto 1rem;
        color: #2B2B2B;
    }
    
    .empty-state h3 {
        margin: 0 0 0.5rem 0;
        color: #F0F0F0;
    }
    
    .courses-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
        gap: 2rem;
        margin-bottom: 2rem;
    }
    
    .course-card {
        background: #2B2B2B;
        border: 1px solid #2B2B2B;
        border-radius: 0.75rem;
        overflow: hidden;
        transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
        cursor: pointer;
    }
    
    .course-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
        border-color: #85D5C8;
    }
    
    .course-image {
        height: 200px;
        overflow: hidden;
    }
    
    .course-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .course-image-placeholder {
        height: 200px;
        background: #1A1A1A;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #A0A0A0;
    }
    
    .course-image-placeholder svg {
        width: 3rem;
        height: 3rem;
    }
    
    .course-content {
        padding: 1.5rem;
    }
    
    .course-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 1rem;
        gap: 1rem;
    }
    
    .course-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: #1f2937;
        margin: 0;
        line-height: 1.4;
    }
    
    .course-category {
        background: #dbeafe;
        color: #1e40af;
        padding: 0.25rem 0.75rem;
        border-radius: 1rem;
        font-size: 0.875rem;
        font-weight: 500;
        white-space: nowrap;
    }
    
    .course-description {
        color: #6b7280;
        line-height: 1.6;
        margin: 0 0 1rem 0;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    
    .course-meta {
        display: flex;
        gap: 1rem;
        margin-bottom: 1rem;
    }
    
    .meta-item {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        color: #6b7280;
        font-size: 0.875rem;
    }
    
    .meta-item svg {
        width: 1rem;
        height: 1rem;
    }
    
    .course-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .view-btn {
        background: #3b82f6;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 0.375rem;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 0.2s;
    }
    
    .view-btn:hover {
        background: #2563eb;
    }
    
    .course-price {
        font-weight: 600;
        color: #059669;
    }
    
    .course-price.free {
        color: #059669;
    }
    
    .results-info {
        text-align: center;
        color: #6b7280;
        font-size: 0.875rem;
    }
    
    @media (max-width: 768px) {
        .courses-container {
            padding: 1rem;
        }
        
        .header {
            flex-direction: column;
            gap: 1rem;
        }
        
        .title-section h1 {
            font-size: 2rem;
        }
        
        .search-box {
            min-width: auto;
            width: 100%;
        }
        
        .actions {
            width: 100%;
            flex-direction: column;
        }
        
        .courses-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
        }
    }
</style>
