import React, { useState, useEffect } from 'react';
import { authenticateUser } from '../../utils/authService';

const LoginPage = ({ onPressCreateAcc, onPressForgotPass, onLogin }) => {
    const [identifier, setIdentifier] = useState(''); // Can be username or email
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [loginAttempts, setLoginAttempts] = useState(0);

    // Load remembered credentials on component mount
    useEffect(() => {
        const rememberedUser = localStorage.getItem('smartInsurance_rememberedUser');
        if (rememberedUser) {
            try {
                const { identifier } = JSON.parse(rememberedUser);
                setIdentifier(identifier);
                setRememberMe(true);
            } catch (error) {
                localStorage.removeItem('smartInsurance_rememberedUser');
            }
        }
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        if (!identifier.trim()) {
            setError('Please enter your username or email address.');
            setIsLoading(false);
            return;
        }

        if (!password) {
            setError('Please enter your password.');
            setIsLoading(false);
            return;
        }

        try {
            const user = await authenticateUser(identifier.trim(), password);
            
            // Handle remember me functionality
            if (rememberMe) {
                localStorage.setItem('smartInsurance_rememberedUser', JSON.stringify({
                    identifier: identifier.trim()
                }));
            } else {
                localStorage.removeItem('smartInsurance_rememberedUser');
            }
            
            setLoginAttempts(0);
            onLogin(user);
        } catch (error) {
            setLoginAttempts(prev => prev + 1);
            setError(error.message);
            
            // Clear password on error for security
            setPassword('');
            
            // Add shake animation class
            const form = e.target;
            form.classList.add('animate-shake');
            setTimeout(() => form.classList.remove('animate-shake'), 500);
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (setter) => (e) => {
        setter(e.target.value);
        if (error) setError(''); // Clear error when user starts typing
    };

    return (
        <div className="w-full max-w-md mx-auto">
            <div className="bg-white/90 dark:bg-white/10 backdrop-blur-lg border border-slate-200 dark:border-white/20 rounded-2xl p-8 shadow-2xl">
                <div className="text-center mb-8">
                    <div className="text-6xl mb-4">🛡️</div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Sign In</h1>
                    <p className="text-blue-600 dark:text-blue-200">Welcome back to Smart Insurance</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-blue-200 mb-2">
                            Username or Email
                        </label>
                        <input
                            type="text"
                            value={identifier}
                            onChange={handleInputChange(setIdentifier)}
                            className="w-full px-4 py-3 bg-white dark:bg-white/10 border border-slate-300 dark:border-white/30 rounded-lg text-slate-800 dark:text-white placeholder-slate-500 dark:placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                            placeholder="Enter your username or email"
                            autoComplete="username"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-blue-200 mb-2">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={handleInputChange(setPassword)}
                                className="w-full px-4 py-3 pr-12 bg-white dark:bg-white/10 border border-slate-300 dark:border-white/30 rounded-lg text-slate-800 dark:text-white placeholder-slate-500 dark:placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                                tabIndex={-1}
                            >
                                {showPassword ? '👁️‍🗨️' : '👁️'}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                            />
                            <span className="ml-2 text-sm text-slate-700 dark:text-slate-300">Remember me</span>
                        </label>
                        
                        <button
                            type="button"
                            onClick={onPressForgotPass}
                            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 font-medium underline transition-colors"
                        >
                            Forgot Password?
                        </button>
                    </div>

                    {error && (
                        <div className="bg-red-500/20 border border-red-400 rounded-lg p-3 animate-shake">
                            <p className="text-red-200 text-sm text-center">{error}</p>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-3 px-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-transparent transition-all duration-200 transform hover:scale-[1.02] ${
                            isLoading ? 'opacity-70 cursor-not-allowed' : ''
                        }`}
                    >
                        {isLoading ? (
                            <div className="flex items-center justify-center gap-2">
                                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                                <span>Signing In...</span>
                            </div>
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>

                <div className="mt-6 space-y-4">
                    <div className="text-center">
                        <button
                            onClick={onPressForgotPass}
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 text-sm font-medium underline transition-colors"
                        >
                            Forgot Password?
                        </button>
                    </div>
                    
                    <div className="text-center">
                        <span className="text-slate-600 dark:text-slate-300 text-sm">Don't have an account? </span>
                        <button
                            onClick={onPressCreateAcc}
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 text-sm font-medium underline transition-colors"
                        >
                            Create Account
                        </button>
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <p className="text-slate-600 dark:text-blue-200 text-xs">
                        🔒 Secure access to your insurance dashboard
                    </p>
                </div>
            </div>

            {/* Demo credentials hint */}
            <div className="mt-6 bg-yellow-500/20 border border-yellow-400 rounded-lg p-3">
                <p className="text-yellow-700 dark:text-yellow-200 text-xs text-center">
                    <strong>Demo Credentials:</strong><br />
                    Username: Bitsync_4<br />
                    Password: 11012005
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
