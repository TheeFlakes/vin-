import { pb } from './pocketbase.js';

/**
 * Create a new user account
 * @param {Object} userData - User registration data
 * @param {string} userData.email - User's email address
 * @param {string} userData.username - User's username
 * @param {string} userData.password - User's password
 * @param {string} userData.passwordConfirm - Password confirmation
 * @param {string} [userData.referralCode] - Optional referral code
 * @param {string} [userData.role='user'] - User role
 * @returns {Promise<Object>} Created user record
 */
export async function createAccount(userData) {
    try {
        // Validate required fields
        if (!userData.email || !userData.username || !userData.password || !userData.passwordConfirm) {
            throw new Error('All required fields must be provided');
        }

        // Validate password match
        if (userData.password !== userData.passwordConfirm) {
            throw new Error('Passwords do not match');
        }

        // Validate password length
        if (userData.password.length < 8) {
            throw new Error('Password must be at least 8 characters long');
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(userData.email)) {
            throw new Error('Please enter a valid email address');
        }

        // Validate username length
        if (userData.username.length < 3) {
            throw new Error('Username must be at least 3 characters long');
        }

        // Prepare data for PocketBase
        const data = {
            password: userData.password,
            passwordConfirm: userData.passwordConfirm,
            email: userData.email,
            emailVisibility: true,
            verified: false, // Will be verified via email
            username: userData.username,
            role: userData.role || 'user',
            referralCode: userData.referralCode || '',
            walletBalance: 0,
            commissionsEarned: 0,
            referredBy: '' // Will be set if referral code is valid
        };

        // Create the user account
        const record = await pb.collection('users').create(data);

        // Send email verification
        await pb.collection('users').requestVerification(userData.email);

        return {
            success: true,
            record,
            message: 'Account created successfully! Please check your email for verification.'
        };

    } catch (error) {
        console.error('Account creation error:', error);
        return {
            success: false,
            error: error && error.message ? error.message : 'Failed to create account. Please try again.'
        };
    }
}

/**
 * Sign in user
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<Object>} Authentication result
 */
export async function signIn(email, password) {
    try {
        const authData = await pb.collection('users').authWithPassword(email, password);
        return {
            success: true,
            user: authData.record,
            token: authData.token
        };
    } catch (error) {
        console.error('Sign in error:', error);
        return {
            success: false,
            error: error && error.message ? error.message : 'Invalid email or password'
        };
    }
}

/**
 * Sign out user
 */
export function signOut() {
    pb.authStore.clear();
}

/**
 * Get current authenticated user
 * @returns {Object|null} Current user or null if not authenticated
 */
export function getCurrentUser() {
    return pb.authStore.model;
}

/**
 * Check if user is authenticated
 * @returns {boolean} True if user is authenticated
 */
export function isAuthenticated() {
    return pb.authStore.isValid;
}

/**
 * Request password reset
 * @param {string} email - User's email address
 * @returns {Promise<Object>} Reset request result
 */
export async function requestPasswordReset(email) {
    try {
        await pb.collection('users').requestPasswordReset(email);
        return {
            success: true,
            message: 'Password reset email sent. Please check your inbox.'
        };
    } catch (error) {
        console.error('Password reset request error:', error);
        return {
            success: false,
            error: error && error.message ? error.message : 'Failed to send password reset email'
        };
    }
}

/**
 * Confirm password reset
 * @param {string} token - Reset token
 * @param {string} password - New password
 * @param {string} passwordConfirm - Password confirmation
 * @returns {Promise<Object>} Reset confirmation result
 */
export async function confirmPasswordReset(token, password, passwordConfirm) {
    try {
        await pb.collection('users').confirmPasswordReset(token, password, passwordConfirm);
        return {
            success: true,
            message: 'Password reset successfully'
        };
    } catch (error) {
        console.error('Password reset confirmation error:', error);
        return {
            success: false,
            error: error && error.message ? error.message : 'Failed to reset password'
        };
    }
} 