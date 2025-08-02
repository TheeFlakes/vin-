<script lang="ts">
    import { session } from '$lib/stores/session';
    import { goto } from '$app/navigation';
    
    export let course: any;
    export let isEnrolled: boolean = false;
    
    // Check if user can access the course
    function canAccessCourse() {
        // Free courses can be accessed by anyone
        if (!course.price || course.price === 0) {
            return true;
        }
        
        // Paid courses require enrollment
        return isEnrolled;
    }
    
    // Handle course access
    function handleCourseAccess() {
        if (canAccessCourse()) {
            goto(`/dashboard/courses/${course.id}/learn`);
        } else {
            // Redirect to checkout for paid courses
            goto(`/checkout?courseId=${course.id}`);
        }
    }
    
    // Get button text based on enrollment status
    function getButtonText() {
        if (!course.price || course.price === 0) {
            return 'Start Learning';
        }
        
        if (isEnrolled) {
            return 'Continue Learning';
        }
        
        return `Purchase for $${course.price}`;
    }
    
    // Get button class based on enrollment status
    function getButtonClass() {
        if (canAccessCourse()) {
            return 'enrolled-btn';
        }
        return 'purchase-btn';
    }
</script>

<div class="enrollment-check">
    {#if !canAccessCourse()}
        <div class="access-notice">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
            <p>Purchase this course to unlock all content</p>
        </div>
    {/if}
    
    <button 
        class="access-btn {getButtonClass()}"
        on:click={handleCourseAccess}
    >
        {getButtonText()}
    </button>
</div>

<style>
    .enrollment-check {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
    
    .access-notice {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem;
        background: rgba(195, 146, 236, 0.1);
        border: 1px solid rgba(195, 146, 236, 0.3);
        border-radius: 0.5rem;
        color: #C392EC;
        font-size: 0.875rem;
    }
    
    .access-notice svg {
        width: 1rem;
        height: 1rem;
        flex-shrink: 0;
    }
    
    .access-btn {
        padding: 0.75rem 1.5rem;
        border: none;
        border-radius: 0.5rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
    }
    
    .access-btn.enrolled-btn {
        background: #059669;
        color: white;
    }
    
    .access-btn.enrolled-btn:hover {
        background: #047857;
        transform: translateY(-2px);
    }
    
    .access-btn.purchase-btn {
        background: #C392EC;
        color: white;
    }
    
    .access-btn.purchase-btn:hover {
        background: #A855F7;
        transform: translateY(-2px);
    }
    
    .access-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
        transform: none;
    }
</style> 