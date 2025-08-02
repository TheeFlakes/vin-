# Account Creation with PocketBase API

This project includes a complete account creation system using PocketBase as the backend. The implementation includes both a user interface and utility functions for programmatic account creation.

## Files Created/Modified

1. **`src/routes/register/+page.svelte`** - Registration page with form
2. **`src/lib/auth.js`** - Authentication utility functions
3. **`src/lib/pocketbase.js`** - PocketBase client configuration (already existed)

## Features

- ✅ User registration with email, username, and password
- ✅ Password confirmation validation
- ✅ Email format validation
- ✅ Username length validation
- ✅ Password strength requirements (minimum 8 characters)
- ✅ Optional referral code support
- ✅ Email verification request
- ✅ Error handling and user feedback
- ✅ Form validation
- ✅ Loading states
- ✅ Automatic redirect after successful registration

## Usage Examples

### 1. Using the Registration Page

Navigate to `/register` in your application to use the built-in registration form.

### 2. Programmatic Account Creation

```javascript
import { createAccount } from '$lib/auth.js';

// Example 1: Basic account creation
const userData = {
    email: 'user@example.com',
    username: 'newuser',
    password: 'securepassword123',
    passwordConfirm: 'securepassword123'
};

const result = await createAccount(userData);

if (result.success) {
    console.log('Account created:', result.message);
    console.log('User record:', result.record);
} else {
    console.error('Failed to create account:', result.error);
}

// Example 2: Account creation with referral code
const userDataWithReferral = {
    email: 'user@example.com',
    username: 'newuser',
    password: 'securepassword123',
    passwordConfirm: 'securepassword123',
    referralCode: 'REF123',
    role: 'user'
};

const result2 = await createAccount(userDataWithReferral);
```

### 3. Other Authentication Functions

```javascript
import { signIn, signOut, getCurrentUser, isAuthenticated } from '$lib/auth.js';

// Sign in
const signInResult = await signIn('user@example.com', 'password123');

// Check if user is authenticated
if (isAuthenticated()) {
    const user = getCurrentUser();
    console.log('Current user:', user);
}

// Sign out
signOut();
```

## API Endpoint Details

The account creation uses the following PocketBase API endpoint:

```javascript
// Base URL: https://vin254.pockethost.io
// Collection: users

const data = {
    "password": "12345678",
    "passwordConfirm": "12345678", 
    "email": "test@example.com",
    "emailVisibility": true,
    "verified": false, // Will be verified via email
    "username": "test",
    "role": "user",
    "referralCode": "test",
    "walletBalance": 0,
    "commissionsEarned": 0,
    "referredBy": ""
};

const record = await pb.collection('users').create(data);
await pb.collection('users').requestVerification('test@example.com');
```

## Data Structure

The user account includes the following fields:

- **email** (required) - User's email address
- **username** (required) - Unique username
- **password** (required) - User's password (min 8 characters)
- **passwordConfirm** (required) - Password confirmation
- **emailVisibility** - Set to true for public email visibility
- **verified** - Email verification status (starts as false)
- **role** - User role (defaults to 'user')
- **referralCode** - Optional referral code
- **walletBalance** - User's wallet balance (starts at 0)
- **commissionsEarned** - Commissions earned (starts at 0)
- **referredBy** - ID of user who referred this user

## Validation Rules

- Email must be in valid format
- Username must be at least 3 characters long
- Password must be at least 8 characters long
- Password and password confirmation must match
- All required fields must be provided

## Error Handling

The system provides comprehensive error handling:

- Validation errors for form fields
- Network errors
- PocketBase API errors
- User-friendly error messages

## Security Features

- Password confirmation validation
- Email verification requirement
- Secure password storage (handled by PocketBase)
- Input validation and sanitization

## Next Steps

1. **Email Templates**: Customize email verification templates in PocketBase admin
2. **Referral System**: Implement referral code validation and reward system
3. **Profile Management**: Add user profile editing functionality
4. **Password Reset**: Implement password reset functionality
5. **Social Login**: Add OAuth providers if needed

## Testing

To test the account creation:

1. Start your development server
2. Navigate to `/register`
3. Fill out the registration form
4. Check your email for verification link
5. Verify the account creation in PocketBase admin panel 