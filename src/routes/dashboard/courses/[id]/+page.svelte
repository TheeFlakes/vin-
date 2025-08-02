<script lang="ts">
    import { page } from '$app/stores';
    import { goto } from '$app/navigation';
    import EnrollmentCheck from '$lib/Components/EnrollmentCheck.svelte';
    
    /** @type {import('./$types').PageData} */
    export let data;
    
    let course = data.course;
    let isEnrolled = data.isEnrolled || false;
    
    // Go back to courses list
    function goBack() {
        goto('/dashboard/courses');
    }
    
    // Format duration
    function formatDuration(duration: string) {
        if (!duration) return '';
        return duration;
    }
    
    // Format price
    function formatPrice(price: number) {
        if (!price || price === 0) return 'FREE';
        return `$${price}`;
    }
</script>

<svelte:head>
    <title>{course.title} - Course Details</title>
</svelte:head>

<div class="course-detail-container">
    <!-- Header with back button -->
    <div class="header">
        <button on:click={goBack} class="back-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="w-5 h-5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
            </svg>
            Back to Courses
        </button>
    </div>

    <!-- Course Hero Section -->
    <div class="course-hero">
        <div class="course-image-section">
            {#if course.thumbnail}
                <img src={`https://vin254.pockethost.io/api/files/courses/${course.id}/${course.thumbnail}`} alt={course.title} class="course-hero-image" />
            {:else if course.image}
                <img src={course.image} alt={course.title} class="course-hero-image" />
            {:else}
                <div class="course-hero-placeholder">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14,2 14,8 20,8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                        <polyline points="10,9 9,9 8,9"></polyline>
                    </svg>
                </div>
            {/if}
        </div>
        
        <div class="course-info">
            <div class="course-header">
                <div class="course-badges">
                    {#if course.category}
                        <span class="badge category">{course.category}</span>
                    {/if}
                    {#if course.level}
                        <span class="badge level">{course.level}</span>
                    {/if}
                </div>
                <h1 class="course-title">{course.title}</h1>
                {#if course.description}
                    <p class="course-subtitle">{course.description}</p>
                {/if}
            </div>
            
            <div class="course-meta">
                {#if course.duration}
                    <div class="meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12,6 12,12 16,14"></polyline>
                        </svg>
                        <span>{formatDuration(course.duration)}</span>
                    </div>
                {/if}
                
                {#if course.instructor}
                    <div class="meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                        <span>{course.instructor}</span>
                    </div>
                {/if}
                
                {#if course.rating}
                    <div class="meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
                        </svg>
                        <span>{course.rating} ({course.reviews || 0} reviews)</span>
                    </div>
                {/if}
            </div>
            
            <div class="course-actions">
                <div class="price-section">
                    <span class="price">{formatPrice(course.price)}</span>
                    {#if course.originalPrice && course.originalPrice > course.price}
                        <span class="original-price">${course.originalPrice}</span>
                    {/if}
                </div>
                
                <EnrollmentCheck {course} {isEnrolled} />
            </div>
        </div>
    </div>

    <!-- Course Content -->
    <div class="course-content">
        <div class="content-grid">
            <!-- Main Content -->
            <div class="main-content">
                {#if course.content}
                    <div class="content-card">
                        <div class="card-header">
                            <div class="icon-container">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14,2 14,8 20,8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                </svg>
                            </div>
                            <h2>Course Content</h2>
                        </div>
                        <div class="content-text">
                            {course.content}
                        </div>
                    </div>
                {/if}
                
                {#if course.curriculum}
                    <div class="content-card">
                        <div class="card-header">
                            <div class="icon-container">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                            </div>
                            <h2>Curriculum</h2>
                        </div>
                        <div class="curriculum-list">
                            {#each course.curriculum || [] as item, index}
                                <div class="curriculum-item">
                                    <div class="curriculum-number">{index + 1}</div>
                                    <div class="curriculum-content">
                                        <h4>{item.title}</h4>
                                        {#if item.duration}
                                            <span class="curriculum-duration">{item.duration}</span>
                                        {/if}
                                    </div>
                                </div>
                            {/each}
                        </div>
                    </div>
                {/if}
                
                {#if course.requirements}
                    <div class="content-card">
                        <div class="card-header">
                            <div class="icon-container">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"></path>
                                </svg>
                            </div>
                            <h2>Requirements</h2>
                        </div>
                        <div class="requirements-list">
                            {#each course.requirements || [] as requirement}
                                <div class="requirement-item">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                    </svg>
                                    <span>{requirement}</span>
                                </div>
                            {/each}
                        </div>
                    </div>
                {/if}
                
                {#if course.learningOutcomes}
                    <div class="content-card">
                        <div class="card-header">
                            <div class="icon-container">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                            </div>
                            <h2>What You'll Learn</h2>
                        </div>
                        <div class="outcomes-list">
                            {#each course.learningOutcomes || [] as outcome}
                                <div class="outcome-item">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                    </svg>
                                    <span>{outcome}</span>
                                </div>
                            {/each}
                        </div>
                    </div>
                {/if}
            </div>
            
            <!-- Sidebar -->
            <div class="sidebar">
                {#if course.instructor}
                    <div class="sidebar-card">
                        <div class="card-header">
                            <div class="icon-container">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                    <circle cx="12" cy="7" r="4"></circle>
                                </svg>
                            </div>
                            <h3>Instructor</h3>
                        </div>
                        <div class="instructor-info">
                            <div class="instructor-avatar">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                    <circle cx="12" cy="7" r="4"></circle>
                                </svg>
                            </div>
                            <div class="instructor-details">
                                <h4>{course.instructor}</h4>
                                {#if course.instructorBio}
                                    <p>{course.instructorBio}</p>
                                {/if}
                            </div>
                        </div>
                    </div>
                {/if}
            </div>
        </div>
    </div>
</div>

<style>
    .course-detail-container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 2rem;
        background: #1A1A1A;
        min-height: 100vh;
    }
    
    .header {
        margin-bottom: 2rem;
    }
    
    .back-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem 1.5rem;
        background: #2B2B2B;
        color: #F0F0F0;
        border: none;
        border-radius: 0.5rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .back-btn:hover {
        background: #3B3B3B;
        transform: translateX(-2px);
    }
    
    .course-hero {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 3rem;
        margin-bottom: 3rem;
        background: #2B2B2B;
        border-radius: 1rem;
        overflow: hidden;
        border: 1px solid #2B2B2B;
        transition: all 0.3s;
    }
    
    .course-hero:hover {
        border-color: rgba(133, 213, 200, 0.2);
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
    }
    
    .course-image-section {
        position: relative;
    }
    
    .course-hero-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .course-hero-placeholder {
        width: 100%;
        height: 100%;
        min-height: 400px;
        background: #1A1A1A;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #A0A0A0;
    }
    
    .course-hero-placeholder svg {
        width: 4rem;
        height: 4rem;
    }
    
    .course-info {
        padding: 2rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
    }
    
    .course-header {
        margin-bottom: 2rem;
    }
    
    .course-badges {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1rem;
    }
    
    .badge {
        padding: 0.25rem 0.75rem;
        border-radius: 1rem;
        font-size: 0.875rem;
        font-weight: 500;
    }
    
    .badge.category {
        background: #C392EC;
        color: #1A1A1A;
    }
    
    .badge.level {
        background: #85D5C8;
        color: #1A1A1A;
    }
    
    .course-title {
        font-size: 2.5rem;
        font-weight: 700;
        color: #F0F0F0;
        margin: 0 0 1rem 0;
        line-height: 1.2;
    }
    
    .course-subtitle {
        color: #A0A0A0;
        font-size: 1.1rem;
        line-height: 1.6;
        margin: 0;
    }
    
    .course-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 1.5rem;
        margin-bottom: 2rem;
    }
    
    .meta-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: #A0A0A0;
        font-size: 0.875rem;
    }
    
    .meta-item svg {
        width: 1.25rem;
        height: 1.25rem;
    }
    
    .course-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 2rem;
    }
    
    .price-section {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .price {
        font-size: 2rem;
        font-weight: 700;
        color: #85D5C8;
    }
    
    .original-price {
        font-size: 1.25rem;
        color: #A0A0A0;
        text-decoration: line-through;
    }
    
    .enroll-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 1rem 2rem;
        background: #C392EC;
        color: #FFFFFF;
        border: none;
        border-radius: 0.5rem;
        font-weight: 600;
        font-size: 1.1rem;
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .enroll-btn:hover:not(:disabled) {
        opacity: 0.9;
        transform: translateY(-2px);
    }
    
    .enroll-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }
    
    .enroll-btn.enrolled {
        background: #059669;
        color: white;
    }
    
    .course-content {
        margin-top: 3rem;
    }
    
    .content-grid {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 3rem;
    }
    
    .content-card {
        background: #2B2B2B;
        border-radius: 1rem;
        padding: 2rem;
        margin-bottom: 2rem;
        border: 1px solid #2B2B2B;
        transition: all 0.3s;
    }
    
    .content-card:hover {
        border-color: rgba(133, 213, 200, 0.2);
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
    }
    
    .card-header {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1.5rem;
    }
    
    .icon-container {
        padding: 0.5rem;
        background: rgba(195, 146, 236, 0.1);
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .icon-container svg {
        width: 1.5rem;
        height: 1.5rem;
        color: #C392EC;
    }
    
    .content-card h2,
    .content-card h3 {
        font-size: 1.5rem;
        font-weight: 600;
        color: #F0F0F0;
        margin: 0;
    }
    
    .content-text {
        color: #A0A0A0;
        line-height: 1.7;
    }
    
    .curriculum-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
    
    .curriculum-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        background: #1A1A1A;
        border-radius: 0.5rem;
    }
    
    .curriculum-number {
        width: 2rem;
        height: 2rem;
        background: #C392EC;
        color: #1A1A1A;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        font-size: 0.875rem;
    }
    
    .curriculum-content h4 {
        color: #F0F0F0;
        margin: 0 0 0.25rem 0;
        font-size: 1rem;
    }
    
    .curriculum-duration {
        color: #A0A0A0;
        font-size: 0.875rem;
    }
    
    .requirements-list,
    .outcomes-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }
    
    .requirement-item,
    .outcome-item {
        display: flex;
        align-items: flex-start;
        gap: 0.75rem;
        color: #A0A0A0;
        font-size: 0.875rem;
    }
    
    .requirement-item svg,
    .outcome-item svg {
        width: 1.25rem;
        height: 1.25rem;
        color: #85D5C8;
        flex-shrink: 0;
        margin-top: 0.125rem;
    }
    
    .sidebar {
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }
    
    .sidebar-card {
        background: #2B2B2B;
        border-radius: 1rem;
        padding: 2rem;
        border: 1px solid #2B2B2B;
        transition: all 0.3s;
    }
    
    .sidebar-card:hover {
        border-color: rgba(133, 213, 200, 0.2);
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
    }
    
    .instructor-info {
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    
    .instructor-avatar {
        width: 3rem;
        height: 3rem;
        background: #1A1A1A;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #A0A0A0;
    }
    
    .instructor-avatar svg {
        width: 1.5rem;
        height: 1.5rem;
    }
    
    .instructor-details h4 {
        color: #F0F0F0;
        margin: 0 0 0.5rem 0;
        font-size: 1rem;
    }
    
    .instructor-details p {
        color: #A0A0A0;
        font-size: 0.875rem;
        line-height: 1.5;
        margin: 0;
    }
    
    @media (max-width: 1024px) {
        .course-hero {
            grid-template-columns: 1fr;
        }
        
        .content-grid {
            grid-template-columns: 1fr;
        }
    }
    
    @media (max-width: 768px) {
        .course-detail-container {
            padding: 1rem;
        }
        
        .course-hero {
            gap: 1.5rem;
            margin-bottom: 2rem;
        }
        
        .course-info {
            padding: 1.5rem;
        }
        
        .course-title {
            font-size: 1.75rem;
        }
        
        .course-subtitle {
            font-size: 1rem;
        }
        
        .course-badges {
            flex-wrap: wrap;
        }
        
        .course-meta {
            flex-direction: column;
            gap: 0.75rem;
        }
        
        .course-actions {
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
        }
        
        .price-section {
            justify-content: center;
        }
        
        .enroll-btn {
            width: 100%;
            justify-content: center;
        }
        
        .content-grid {
            gap: 2rem;
        }
        
        .content-card {
            padding: 1.5rem;
            margin-bottom: 1.5rem;
        }
        
        .content-card h2 {
            font-size: 1.25rem;
        }
        
        .curriculum-item {
            padding: 0.75rem;
        }
        
        .curriculum-number {
            width: 1.75rem;
            height: 1.75rem;
            font-size: 0.75rem;
        }
        
        .sidebar-card {
            padding: 1.5rem;
        }
        
        .instructor-info {
            flex-direction: column;
            text-align: center;
            gap: 1rem;
        }
        
        .instructor-avatar {
            width: 4rem;
            height: 4rem;
            margin: 0 auto;
        }
    }
    
    @media (max-width: 480px) {
        .course-detail-container {
            padding: 0.75rem;
        }
        
        .course-hero {
            gap: 1rem;
            margin-bottom: 1.5rem;
        }
        
        .course-info {
            padding: 1rem;
        }
        
        .course-title {
            font-size: 1.5rem;
        }
        
        .course-subtitle {
            font-size: 0.9rem;
        }
        
        .course-meta {
            gap: 0.5rem;
        }
        
        .meta-item {
            font-size: 0.8rem;
        }
        
        .meta-item svg {
            width: 1rem;
            height: 1rem;
        }
        
        .content-card {
            padding: 1rem;
            margin-bottom: 1rem;
        }
        
        .content-card h2 {
            font-size: 1.1rem;
            margin-bottom: 1rem;
        }
        
        .content-text {
            font-size: 0.9rem;
        }
        
        .curriculum-item {
            padding: 0.5rem;
        }
        
        .curriculum-content h4 {
            font-size: 0.9rem;
        }
        
        .curriculum-duration {
            font-size: 0.8rem;
        }
        
        .requirement-item,
        .outcome-item {
            font-size: 0.9rem;
        }
        
        .requirement-item svg,
        .outcome-item svg {
            width: 1rem;
            height: 1rem;
        }
        
        .sidebar-card {
            padding: 1rem;
        }
        
        .sidebar-card h3 {
            font-size: 1.1rem;
            margin-bottom: 1rem;
        }
        
        .instructor-details h4 {
            font-size: 0.9rem;
        }
        
        .instructor-details p {
            font-size: 0.8rem;
        }
        
        .back-btn {
            padding: 0.5rem 1rem;
            font-size: 0.875rem;
        }
        
        .back-btn svg {
            width: 1rem;
            height: 1rem;
        }
    }
</style> 