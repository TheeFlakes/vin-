<script lang="ts">
    import { page } from '$app/stores';
    import { goto } from '$app/navigation';
    import { session } from '$lib/stores/session';
    
    let course = $page.data.course;
    let loading = false;
    let error = '';
    let success = false;
    
    // Form data
    let formData = {
        firstName: '',
        lastName: '',
        email: '',
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        billingAddress: '',
        city: '',
        zipCode: '',
        country: ''
    };
    
    // Format price
    function formatPrice(price: number) {
        if (!price || price === 0) return 'FREE';
        return `$${price}`;
    }
    
    // Handle form submission
    async function handleSubmit() {
        loading = true;
        error = '';
        
        try {
            // Validate form
            if (!formData.firstName || !formData.lastName || !formData.email) {
                throw new Error('Please fill in all required fields');
            }
            
            if (!formData.cardNumber || !formData.expiryDate || !formData.cvv) {
                throw new Error('Please fill in all payment details');
            }
            
            // Get current user
            const currentUser = $session;
            if (!currentUser) {
                throw new Error('Please log in to purchase this course');
            }
            
            // Simulate payment processing
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Process purchase through API
            const response = await fetch('/api/purchase', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    courseId: course.id,
                    userId: currentUser.id,
                    paymentData: {
                        amount: course.price,
                        method: 'card',
                        email: formData.email
                    }
                })
            });
            
            const result = await response.json();
            
            if (!result.success) {
                throw new Error(result.error || 'Payment failed. Please try again.');
            }
            
            success = true;
            
            // Redirect to course after successful payment
            setTimeout(() => {
                goto(`/dashboard/courses/${course.id}/learn`);
            }, 2000);
            
        } catch (err: any) {
            error = err.message || 'Payment failed. Please try again.';
        } finally {
            loading = false;
        }
    }
    
    // Go back to course
    function goBack() {
        goto(`/dashboard/courses/${course.id}`);
    }
</script>

<svelte:head>
    <title>Checkout - {course.title}</title>
</svelte:head>

<div class="checkout-container">
    <!-- Header -->
    <div class="header">
        <button on:click={goBack} class="back-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
            </svg>
            Back to Course
        </button>
        <h1>Complete Your Purchase</h1>
    </div>

    {#if success}
        <div class="success-message">
            <div class="success-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                </svg>
            </div>
            <h2>Payment Successful!</h2>
            <p>Thank you for your purchase. You will be redirected to the course shortly.</p>
        </div>
    {:else}
        <div class="checkout-content">
            <!-- Course Summary -->
            <div class="course-summary">
                <div class="course-image">
                    {#if course.thumbnail}
                        <img src={`https://vin254.pockethost.io/api/files/courses/${course.id}/${course.thumbnail}`} alt={course.title} />
                    {:else if course.image}
                        <img src={course.image} alt={course.title} />
                    {:else}
                        <div class="placeholder">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                <polyline points="14,2 14,8 20,8"></polyline>
                                <line x1="16" y1="13" x2="8" y2="13"></line>
                                <line x1="16" y1="17" x2="8" y2="17"></line>
                            </svg>
                        </div>
                    {/if}
                </div>
                <div class="course-details">
                    <h3>{course.title}</h3>
                    {#if course.description}
                        <p>{course.description}</p>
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
                </div>
            </div>

            <!-- Checkout Form -->
            <form on:submit|preventDefault={handleSubmit} class="checkout-form">
                {#if error}
                    <div class="error-message">
                        <p>{error}</p>
                    </div>
                {/if}

                <!-- Personal Information -->
                <div class="form-section">
                    <h3>Personal Information</h3>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="firstName">First Name *</label>
                            <input 
                                type="text" 
                                id="firstName" 
                                bind:value={formData.firstName}
                                required
                            />
                        </div>
                        <div class="form-group">
                            <label for="lastName">Last Name *</label>
                            <input 
                                type="text" 
                                id="lastName" 
                                bind:value={formData.lastName}
                                required
                            />
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="email">Email Address *</label>
                        <input 
                            type="email" 
                            id="email" 
                            bind:value={formData.email}
                            required
                        />
                    </div>
                </div>

                <!-- Payment Information -->
                <div class="form-section">
                    <h3>Payment Information</h3>
                    <div class="form-group">
                        <label for="cardNumber">Card Number *</label>
                        <input 
                            type="text" 
                            id="cardNumber" 
                            bind:value={formData.cardNumber}
                            placeholder="1234 5678 9012 3456"
                            maxlength="19"
                            required
                        />
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="expiryDate">Expiry Date *</label>
                            <input 
                                type="text" 
                                id="expiryDate" 
                                bind:value={formData.expiryDate}
                                placeholder="MM/YY"
                                maxlength="5"
                                required
                            />
                        </div>
                        <div class="form-group">
                            <label for="cvv">CVV *</label>
                            <input 
                                type="text" 
                                id="cvv" 
                                bind:value={formData.cvv}
                                placeholder="123"
                                maxlength="4"
                                required
                            />
                        </div>
                    </div>
                </div>

                <!-- Billing Address -->
                <div class="form-section">
                    <h3>Billing Address</h3>
                    <div class="form-group">
                        <label for="billingAddress">Address *</label>
                        <input 
                            type="text" 
                            id="billingAddress" 
                            bind:value={formData.billingAddress}
                            required
                        />
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="city">City *</label>
                            <input 
                                type="text" 
                                id="city" 
                                bind:value={formData.city}
                                required
                            />
                        </div>
                        <div class="form-group">
                            <label for="zipCode">ZIP Code *</label>
                            <input 
                                type="text" 
                                id="zipCode" 
                                bind:value={formData.zipCode}
                                required
                            />
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="country">Country *</label>
                        <input 
                            type="text" 
                            id="country" 
                            bind:value={formData.country}
                            required
                        />
                    </div>
                </div>

                <!-- Order Summary -->
                <div class="order-summary">
                    <h3>Order Summary</h3>
                    <div class="summary-item">
                        <span>Course: {course.title}</span>
                        <span>{formatPrice(course.price)}</span>
                    </div>
                    <div class="summary-item">
                        <span>Tax</span>
                        <span>$0.00</span>
                    </div>
                    <div class="summary-total">
                        <span>Total</span>
                        <span>{formatPrice(course.price)}</span>
                    </div>
                </div>

                <!-- Submit Button -->
                <button type="submit" class="submit-btn" disabled={loading}>
                    {#if loading}
                        <svg class="spinner" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" stroke-dasharray="31.416" stroke-dashoffset="31.416">
                                <animate attributeName="stroke-dasharray" dur="2s" values="0 31.416;15.708 15.708;0 31.416" repeatCount="indefinite"/>
                                <animate attributeName="stroke-dashoffset" dur="2s" values="0;-15.708;-31.416" repeatCount="indefinite"/>
                            </circle>
                        </svg>
                        Processing Payment...
                    {:else}
                        Pay {formatPrice(course.price)}
                    {/if}
                </button>

                <p class="security-note">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    </svg>
                    Your payment information is secure and encrypted
                </p>
            </form>
        </div>
    {/if}
</div>

<style>
    .checkout-container {
        max-width: 1000px;
        margin: 0 auto;
        padding: 2rem;
        background: #1A1A1A;
        min-height: 100vh;
    }
    
    .header {
        display: flex;
        align-items: center;
        gap: 2rem;
        margin-bottom: 3rem;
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
    
    .back-btn svg {
        width: 1.25rem;
        height: 1.25rem;
    }
    
    .header h1 {
        font-size: 2.5rem;
        font-weight: 700;
        color: #F0F0F0;
        margin: 0;
    }
    
    .success-message {
        text-align: center;
        padding: 4rem 2rem;
        background: #2B2B2B;
        border-radius: 1rem;
        border: 1px solid #059669;
    }
    
    .success-icon {
        width: 4rem;
        height: 4rem;
        background: #059669;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 2rem;
    }
    
    .success-icon svg {
        width: 2rem;
        height: 2rem;
        color: white;
    }
    
    .success-message h2 {
        color: #F0F0F0;
        margin: 0 0 1rem 0;
        font-size: 2rem;
    }
    
    .success-message p {
        color: #A0A0A0;
        font-size: 1.1rem;
    }
    
    .checkout-content {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 3rem;
    }
    
    .course-summary {
        background: #2B2B2B;
        border-radius: 1rem;
        padding: 2rem;
        border: 1px solid #2B2B2B;
        height: fit-content;
        position: sticky;
        top: 2rem;
    }
    
    .course-image {
        width: 100%;
        height: 200px;
        border-radius: 0.5rem;
        overflow: hidden;
        margin-bottom: 1.5rem;
    }
    
    .course-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .placeholder {
        width: 100%;
        height: 100%;
        background: #1A1A1A;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #A0A0A0;
    }
    
    .placeholder svg {
        width: 3rem;
        height: 3rem;
    }
    
    .course-details h3 {
        color: #F0F0F0;
        margin: 0 0 1rem 0;
        font-size: 1.5rem;
    }
    
    .course-details p {
        color: #A0A0A0;
        line-height: 1.6;
        margin: 0 0 1rem 0;
    }
    
    .course-meta {
        display: flex;
        gap: 1rem;
    }
    
    .meta-item {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        color: #A0A0A0;
        font-size: 0.875rem;
    }
    
    .meta-item svg {
        width: 1rem;
        height: 1rem;
    }
    
    .checkout-form {
        background: #2B2B2B;
        border-radius: 1rem;
        padding: 2rem;
        border: 1px solid #2B2B2B;
    }
    
    .error-message {
        background: #dc2626;
        color: white;
        padding: 1rem;
        border-radius: 0.5rem;
        margin-bottom: 2rem;
    }
    
    .form-section {
        margin-bottom: 2rem;
    }
    
    .form-section h3 {
        color: #F0F0F0;
        margin: 0 0 1.5rem 0;
        font-size: 1.25rem;
        border-bottom: 1px solid #3B3B3B;
        padding-bottom: 0.5rem;
    }
    
    .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
    }
    
    .form-group {
        margin-bottom: 1.5rem;
    }
    
    .form-group label {
        display: block;
        color: #F0F0F0;
        margin-bottom: 0.5rem;
        font-weight: 500;
    }
    
    .form-group input {
        width: 100%;
        padding: 0.75rem;
        border: 1px solid #3B3B3B;
        border-radius: 0.5rem;
        background: #1A1A1A;
        color: #F0F0F0;
        font-size: 1rem;
        transition: border-color 0.2s;
    }
    
    .form-group input:focus {
        outline: none;
        border-color: #85D5C8;
    }
    
    .order-summary {
        background: #1A1A1A;
        border-radius: 0.5rem;
        padding: 1.5rem;
        margin-bottom: 2rem;
    }
    
    .order-summary h3 {
        color: #F0F0F0;
        margin: 0 0 1rem 0;
        font-size: 1.25rem;
    }
    
    .summary-item {
        display: flex;
        justify-content: space-between;
        color: #A0A0A0;
        margin-bottom: 0.5rem;
    }
    
    .summary-total {
        display: flex;
        justify-content: space-between;
        color: #F0F0F0;
        font-weight: 600;
        font-size: 1.1rem;
        border-top: 1px solid #3B3B3B;
        padding-top: 1rem;
        margin-top: 1rem;
    }
    
    .submit-btn {
        width: 100%;
        padding: 1rem;
        background: #C392EC;
        color: white;
        border: none;
        border-radius: 0.5rem;
        font-weight: 600;
        font-size: 1.1rem;
        cursor: pointer;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
    }
    
    .submit-btn:hover:not(:disabled) {
        background: #A855F7;
        transform: translateY(-2px);
    }
    
    .submit-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }
    
    .spinner {
        width: 1.25rem;
        height: 1.25rem;
        animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    
    .security-note {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: #A0A0A0;
        font-size: 0.875rem;
        text-align: center;
        margin-top: 1rem;
    }
    
    .security-note svg {
        width: 1rem;
        height: 1rem;
        color: #85D5C8;
    }
    
    @media (max-width: 768px) {
        .checkout-container {
            padding: 1rem;
        }
        
        .header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
        }
        
        .header h1 {
            font-size: 2rem;
        }
        
        .checkout-content {
            grid-template-columns: 1fr;
            gap: 2rem;
        }
        
        .course-summary {
            position: static;
        }
        
        .form-row {
            grid-template-columns: 1fr;
        }
        
        .checkout-form {
            padding: 1.5rem;
        }
    }
</style> 