// Enhanced authentication service with real-world security features
import bcrypt from 'bcryptjs';

const USER_STORAGE_KEY = 'smartInsurance_users';
const CURRENT_USER_KEY = 'smartInsurance_currentUser';
const LOGIN_ATTEMPTS_KEY = 'smartInsurance_loginAttempts';
const BLOCKED_USERS_KEY = 'smartInsurance_blockedUsers';

// Security configurations
const SECURITY_CONFIG = {
    MAX_LOGIN_ATTEMPTS: 5,
    LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
    SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
    PASSWORD_MIN_LENGTH: 8,
    PASSWORD_REQUIRE_UPPERCASE: true,
    PASSWORD_REQUIRE_LOWERCASE: true,
    PASSWORD_REQUIRE_NUMBERS: true,
    PASSWORD_REQUIRE_SPECIAL: true
};

// Demo user with hashed password
const initializeDemoUser = async () => {
    const hashedPassword = await bcrypt.hash('11012005', 12);
    return {
        id: 'demo-user',
        username: 'Bitsync_4',
        password: hashedPassword,
        email: 'demo@smartinsurance.com',
        fullName: 'Demo User',
        isEmailVerified: true,
        createdAt: new Date().toISOString(),
        lastLoginAt: null,
        loginAttempts: 0,
        isLocked: false,
        lockoutUntil: null,
        role: 'user',
        twoFactorEnabled: false
    };
};

// Password strength validation
const validatePasswordStrength = (password) => {
    const errors = [];
    
    if (password.length < SECURITY_CONFIG.PASSWORD_MIN_LENGTH) {
        errors.push(`Password must be at least ${SECURITY_CONFIG.PASSWORD_MIN_LENGTH} characters long`);
    }
    
    if (SECURITY_CONFIG.PASSWORD_REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
    }
    
    if (SECURITY_CONFIG.PASSWORD_REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
    }
    
    if (SECURITY_CONFIG.PASSWORD_REQUIRE_NUMBERS && !/\d/.test(password)) {
        errors.push('Password must contain at least one number');
    }
    
    if (SECURITY_CONFIG.PASSWORD_REQUIRE_SPECIAL && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        errors.push('Password must contain at least one special character (!@#$%^&*(),.?":{}|<>)');
    }
    
    // Check for common weak patterns
    const commonPatterns = [
        /123456/,
        /password/i,
        /qwerty/i,
        /abc123/i,
        /admin/i
    ];
    
    if (commonPatterns.some(pattern => pattern.test(password))) {
        errors.push('Password contains common patterns and is not secure');
    }
    
    return {
        isValid: errors.length === 0,
        errors,
        strength: calculatePasswordStrength(password)
    };
};

// Calculate password strength score
const calculatePasswordStrength = (password) => {
    let score = 0;
    
    // Length bonus
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;
    
    // Character variety bonus
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;
    
    // Uniqueness bonus
    const uniqueChars = new Set(password).size;
    if (uniqueChars > password.length * 0.7) score += 1;
    
    if (score <= 3) return 'weak';
    if (score <= 5) return 'medium';
    if (score <= 7) return 'strong';
    return 'very-strong';
};

// Email validation
const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(email);
    
    // Additional checks
    const errors = [];
    if (!isValid) {
        errors.push('Please enter a valid email address');
    }
    
    if (email.length > 254) {
        errors.push('Email address is too long');
    }
    
    // Check for disposable email domains (basic list)
    const disposableDomains = ['10minutemail.com', 'tempmail.org', 'guerrillamail.com'];
    const domain = email.split('@')[1];
    if (domain && disposableDomains.includes(domain.toLowerCase())) {
        errors.push('Disposable email addresses are not allowed');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
};

// Username validation
const validateUsername = (username) => {
    const errors = [];
    
    if (username.length < 3) {
        errors.push('Username must be at least 3 characters long');
    }
    
    if (username.length > 20) {
        errors.push('Username must be no more than 20 characters long');
    }
    
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        errors.push('Username can only contain letters, numbers, and underscores');
    }
    
    if (/^\d+$/.test(username)) {
        errors.push('Username cannot be only numbers');
    }
    
    // Reserved usernames
    const reserved = ['admin', 'root', 'user', 'test', 'guest', 'null', 'undefined'];
    if (reserved.includes(username.toLowerCase())) {
        errors.push('This username is reserved and cannot be used');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
};

// Initialize storage with demo user
const initializeUserStore = async () => {
    const existingUsers = localStorage.getItem(USER_STORAGE_KEY);
    if (!existingUsers) {
        const demoUser = await initializeDemoUser();
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify([demoUser]));
    }
};

// Get all users from storage
const getUsers = () => {
    const users = localStorage.getItem(USER_STORAGE_KEY);
    return users ? JSON.parse(users) : [];
};

// Save users to storage
const saveUsers = (users) => {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
};

// Get login attempts for a user
const getLoginAttempts = (identifier) => {
    const attempts = localStorage.getItem(LOGIN_ATTEMPTS_KEY);
    const attemptsData = attempts ? JSON.parse(attempts) : {};
    return attemptsData[identifier] || { count: 0, lastAttempt: null };
};

// Update login attempts
const updateLoginAttempts = (identifier, success = false) => {
    const attempts = localStorage.getItem(LOGIN_ATTEMPTS_KEY);
    const attemptsData = attempts ? JSON.parse(attempts) : {};
    
    if (success) {
        delete attemptsData[identifier];
    } else {
        attemptsData[identifier] = {
            count: (attemptsData[identifier]?.count || 0) + 1,
            lastAttempt: new Date().toISOString()
        };
    }
    
    localStorage.setItem(LOGIN_ATTEMPTS_KEY, JSON.stringify(attemptsData));
    return attemptsData[identifier] || { count: 0, lastAttempt: null };
};

// Check if user is locked out
const isUserLockedOut = (identifier) => {
    const attempts = getLoginAttempts(identifier);
    if (attempts.count >= SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS) {
        const lastAttempt = new Date(attempts.lastAttempt);
        const lockoutEnd = new Date(lastAttempt.getTime() + SECURITY_CONFIG.LOCKOUT_DURATION);
        
        if (new Date() < lockoutEnd) {
            const remainingTime = Math.ceil((lockoutEnd - new Date()) / (1000 * 60));
            return {
                isLocked: true,
                remainingMinutes: remainingTime
            };
        } else {
            // Lockout period expired, reset attempts
            updateLoginAttempts(identifier, true);
            return { isLocked: false };
        }
    }
    
    return { isLocked: false };
};

// Create new user with validation
const createUser = async (userData) => {
    const users = getUsers();
    
    // Validate input data
    const usernameValidation = validateUsername(userData.username);
    if (!usernameValidation.isValid) {
        throw new Error(usernameValidation.errors.join('. '));
    }
    
    const emailValidation = validateEmail(userData.email);
    if (!emailValidation.isValid) {
        throw new Error(emailValidation.errors.join('. '));
    }
    
    const passwordValidation = validatePasswordStrength(userData.password);
    if (!passwordValidation.isValid) {
        throw new Error(passwordValidation.errors.join('. '));
    }
    
    // Check for existing users
    const existingUser = users.find(user => 
        user.username.toLowerCase() === userData.username.toLowerCase() || 
        user.email.toLowerCase() === userData.email.toLowerCase()
    );
    
    if (existingUser) {
        if (existingUser.username.toLowerCase() === userData.username.toLowerCase()) {
            throw new Error('Username already exists. Please choose a different username.');
        }
        if (existingUser.email.toLowerCase() === userData.email.toLowerCase()) {
            throw new Error('Email address already registered. Please use a different email or try logging in.');
        }
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 12);
    
    const newUser = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        username: userData.username.trim(),
        email: userData.email.toLowerCase().trim(),
        fullName: userData.fullName.trim(),
        password: hashedPassword,
        isEmailVerified: false, // In real app, would send verification email
        createdAt: new Date().toISOString(),
        lastLoginAt: null,
        loginAttempts: 0,
        isLocked: false,
        lockoutUntil: null,
        role: 'user',
        twoFactorEnabled: false,
        profilePicture: null,
        phoneNumber: userData.phoneNumber || null,
        dateOfBirth: userData.dateOfBirth || null,
        address: userData.address || null
    };
    
    users.push(newUser);
    saveUsers(users);
    
    // Return user without password
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
};

// Authenticate user
const authenticateUser = async (identifier, password) => {
    // Check for lockout first
    const lockoutStatus = isUserLockedOut(identifier);
    if (lockoutStatus.isLocked) {
        throw new Error(`Account is temporarily locked due to too many failed login attempts. Try again in ${lockoutStatus.remainingMinutes} minutes.`);
    }
    
    const users = getUsers();
    const user = users.find(u => 
        u.username.toLowerCase() === identifier.toLowerCase() || 
        u.email.toLowerCase() === identifier.toLowerCase()
    );
    
    if (!user) {
        updateLoginAttempts(identifier);
        throw new Error('Invalid username/email or password.');
    }
    
    // Check if user account is locked
    if (user.isLocked) {
        throw new Error('Your account has been locked. Please contact support.');
    }
    
    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
        updateLoginAttempts(identifier);
        const attempts = getLoginAttempts(identifier);
        const remainingAttempts = SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS - attempts.count;
        
        if (remainingAttempts > 0) {
            throw new Error(`Invalid username/email or password. ${remainingAttempts} attempts remaining.`);
        } else {
            throw new Error('Too many failed login attempts. Account temporarily locked.');
        }
    }
    
    // Successful login
    updateLoginAttempts(identifier, true);
    
    // Update user's last login
    user.lastLoginAt = new Date().toISOString();
    user.loginAttempts = 0;
    saveUsers(users);
    
    // Create session
    const session = {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt,
        sessionCreatedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + SECURITY_CONFIG.SESSION_TIMEOUT).toISOString()
    };
    
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(session));
    return session;
};

// Get current user session
const getCurrentUser = () => {
    const session = localStorage.getItem(CURRENT_USER_KEY);
    if (!session) return null;
    
    try {
        const user = JSON.parse(session);
        
        // Check if session has expired
        if (new Date() > new Date(user.expiresAt)) {
            localStorage.removeItem(CURRENT_USER_KEY);
            return null;
        }
        
        return user;
    } catch (error) {
        localStorage.removeItem(CURRENT_USER_KEY);
        return null;
    }
};

// Refresh session (extend expiry)
const refreshSession = () => {
    const currentUser = getCurrentUser();
    if (currentUser) {
        currentUser.expiresAt = new Date(Date.now() + SECURITY_CONFIG.SESSION_TIMEOUT).toISOString();
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
        return currentUser;
    }
    return null;
};

// Logout user
const logoutUser = () => {
    localStorage.removeItem(CURRENT_USER_KEY);
};

// Change password
const changePassword = async (userId, oldPassword, newPassword) => {
    const users = getUsers();
    const user = users.find(u => u.id === userId);
    
    if (!user) {
        throw new Error('User not found.');
    }
    
    // Verify old password
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isOldPasswordValid) {
        throw new Error('Current password is incorrect.');
    }
    
    // Validate new password
    const passwordValidation = validatePasswordStrength(newPassword);
    if (!passwordValidation.isValid) {
        throw new Error(passwordValidation.errors.join('. '));
    }
    
    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    user.password = hashedPassword;
    user.lastPasswordChange = new Date().toISOString();
    
    saveUsers(users);
    return true;
};

// Reset password (demo implementation)
const resetPassword = async (email) => {
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
        // Don't reveal if email exists for security
        return true;
    }
    
    // In real app, would generate secure token and send email
    const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour
    
    saveUsers(users);
    
    // In real app, would send email here
    console.log(`Password reset token for ${email}: ${resetToken}`);
    return true;
};

// Update user profile
const updateUserProfile = (userId, updates) => {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
        throw new Error('User not found.');
    }
    
    // Validate updates
    if (updates.email) {
        const emailValidation = validateEmail(updates.email);
        if (!emailValidation.isValid) {
            throw new Error(emailValidation.errors.join('. '));
        }
        
        // Check if email is already taken
        const existingUser = users.find(u => u.id !== userId && u.email.toLowerCase() === updates.email.toLowerCase());
        if (existingUser) {
            throw new Error('Email address is already in use.');
        }
        
        updates.email = updates.email.toLowerCase().trim();
        updates.isEmailVerified = false; // Would need re-verification
    }
    
    if (updates.username) {
        const usernameValidation = validateUsername(updates.username);
        if (!usernameValidation.isValid) {
            throw new Error(usernameValidation.errors.join('. '));
        }
        
        // Check if username is already taken
        const existingUser = users.find(u => u.id !== userId && u.username.toLowerCase() === updates.username.toLowerCase());
        if (existingUser) {
            throw new Error('Username is already taken.');
        }
        
        updates.username = updates.username.trim();
    }
    
    // Apply updates
    users[userIndex] = { ...users[userIndex], ...updates, updatedAt: new Date().toISOString() };
    saveUsers(users);
    
    // Update session if needed
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === userId) {
        const updatedSession = { ...currentUser, ...updates };
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedSession));
        return updatedSession;
    }
    
    const { password, ...userWithoutPassword } = users[userIndex];
    return userWithoutPassword;
};

// Get password strength for UI
const getPasswordStrength = (password) => {
    return validatePasswordStrength(password);
};

// Check session validity
const isSessionValid = () => {
    const user = getCurrentUser();
    return user !== null;
};

// Initialize on module load
initializeUserStore();

export {
    createUser,
    authenticateUser,
    getCurrentUser,
    refreshSession,
    logoutUser,
    changePassword,
    resetPassword,
    updateUserProfile,
    getPasswordStrength,
    isSessionValid,
    validateEmail,
    validateUsername,
    validatePasswordStrength,
    SECURITY_CONFIG
};
