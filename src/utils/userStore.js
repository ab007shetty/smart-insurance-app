// Simple user management utility for demo purposes
// In a real application, this would be handled by a backend API

const USER_STORAGE_KEY = 'smartInsurance_users';
const CURRENT_USER_KEY = 'smartInsurance_currentUser';

// Demo user that already exists
const demoUser = {
    id: 'demo-user',
    username: 'Bitsync_4',
    password: '11012005', // In real app, this would be hashed
    email: 'demo@smartinsurance.com',
    fullName: 'Demo User',
    createdAt: new Date().toISOString()
};

// Initialize with demo user if not exists
const initializeUserStore = () => {
    const existingUsers = localStorage.getItem(USER_STORAGE_KEY);
    if (!existingUsers) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify([demoUser]));
    }
};

// Get all users from storage
const getUsers = () => {
    const users = localStorage.getItem(USER_STORAGE_KEY);
    return users ? JSON.parse(users) : [];
};

// Add a new user
const createUser = (userData) => {
    const users = getUsers();
    
    // Check if username or email already exists
    const existingUser = users.find(user => 
        user.username === userData.username || user.email === userData.email
    );
    
    if (existingUser) {
        throw new Error('Username or email already exists');
    }
    
    const newUser = {
        id: Date.now().toString(),
        ...userData,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
    
    return newUser;
};

// Authenticate user
const authenticateUser = (username, password) => {
    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        // Store current user (without password for security)
        const userSession = {
            id: user.id,
            username: user.username,
            email: user.email,
            fullName: user.fullName,
            createdAt: user.createdAt
        };
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userSession));
        return userSession;
    }
    
    return null;
};

// Get current user session
const getCurrentUser = () => {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
};

// Logout user
const logoutUser = () => {
    localStorage.removeItem(CURRENT_USER_KEY);
};

// Reset password (demo implementation)
const resetPassword = (email) => {
    const users = getUsers();
    const user = users.find(u => u.email === email);
    
    if (user) {
        // In a real app, this would send an email
        console.log(`Password reset link sent to ${email}`);
        return true;
    }
    
    return false;
};

// Initialize on module load
initializeUserStore();

export {
    createUser,
    authenticateUser,
    getCurrentUser,
    logoutUser,
    resetPassword
};
