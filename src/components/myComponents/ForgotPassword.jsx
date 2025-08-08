import React, { useState } from 'react';
import { resetPassword, validateEmail } from '../../utils/authService';

const ForgotPassword = ({ onBackToLogin }) => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isEmailSent, setIsEmailSent] = useState(false);
    const [error, setError] = useState('');

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        // Validate email
        const emailValidation = validateEmail(email);
        if (!emailValidation.isValid) {
            setError(emailValidation.errors[0]);
            setIsLoading(false);
            return;
        }

        try {
            await resetPassword(email);
            setIsEmailSent(true);
        } catch (error) {
            setError('Failed to send reset email. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isEmailSent) {
        return (
            <div className="w-full max-w-md mx-auto">
                <div className="bg-white/90 dark:bg-white/10 backdrop-blur-lg border border-slate-200 dark:border-white/20 rounded-2xl p-8 shadow-2xl text-center">
                    <div className="text-6xl mb-4">✅</div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-4">Email Sent!</h1>
                    <p className="text-slate-600 dark:text-slate-300 mb-6">
                        We've sent a password reset link to <strong>{email}</strong>. 
                        Please check your inbox and follow the instructions to reset your password.
                    </p>
                    
                    <div className="space-y-4">
                        <button
                            onClick={() => {
                                setIsEmailSent(false);
                                setEmail('');
                            }}
                            className="w-full py-3 px-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-[1.02]"
                        >
                            Send Another Email
                        </button>
                        
                        {onBackToLogin && (
                            <button
                                onClick={onBackToLogin}
                                className="w-full py-3 px-6 bg-slate-500 hover:bg-slate-600 text-white font-semibold rounded-lg shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
                            >
                                Back to Sign In
                            </button>
                        )}
                    </div>
                    
                    <div className="mt-8 text-center">
                        <p className="text-slate-600 dark:text-blue-200 text-xs">
                            📧 Check your spam folder if you don't see the email
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-md mx-auto">
            <div className="bg-white/90 dark:bg-white/10 backdrop-blur-lg border border-slate-200 dark:border-white/20 rounded-2xl p-8 shadow-2xl">
                <div className="text-center mb-8">
                    <div className="text-6xl mb-4">🔑</div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Forgot Password</h1>
                    <p className="text-blue-600 dark:text-blue-200">Enter your email to reset your password</p>
                </div>

                <form onSubmit={handleResetPassword} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-blue-200 mb-2">
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 bg-white dark:bg-white/10 border border-slate-300 dark:border-white/30 rounded-lg text-slate-800 dark:text-white placeholder-slate-500 dark:placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                            placeholder="Enter your email address"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-3 px-6 bg-gradient-to-r from-orange-500 to-red-600 text-white font-semibold rounded-lg shadow-lg hover:from-orange-600 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-offset-2 focus:ring-offset-transparent transition-all duration-200 transform hover:scale-[1.02] ${
                            isLoading ? 'opacity-70 cursor-not-allowed' : ''
                        }`}
                    >
                        {isLoading ? (
                            <div className="flex items-center justify-center gap-2">
                                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                                <span>Sending Reset Link...</span>
                            </div>
                        ) : (
                            'Send Reset Link'
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    {onBackToLogin && (
                        <button
                            onClick={onBackToLogin}
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 text-sm font-medium underline transition-colors"
                        >
                            ← Back to Sign In
                        </button>
                    )}
                </div>

                <div className="mt-8 text-center">
                    <p className="text-slate-600 dark:text-blue-200 text-xs">
                        🔒 We'll send you a secure link to reset your password
                    </p>
                </div>
            </div>

            {/* Information box */}
            <div className="mt-6 bg-blue-500/20 border border-blue-400 rounded-lg p-3">
                <p className="text-blue-700 dark:text-blue-200 text-xs text-center">
                    <strong>Demo Mode:</strong><br />
                    In demo mode, no actual email will be sent.<br />
                    This simulates the password reset flow.
                </p>
            </div>
        </div>
    );
};

export default ForgotPassword;
