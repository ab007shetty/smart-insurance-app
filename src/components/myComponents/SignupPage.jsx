import React, { useState, useEffect } from 'react';
import { createUser, getPasswordStrength, validateEmail, validateUsername } from '../../utils/authService';

const SignupPage = ({ onPressAlreadyReg }) => {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
        phoneNumber: '',
        dateOfBirth: '',
        agreeToTerms: false
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [formTouched, setFormTouched] = useState({});

    // Real-time validation
    useEffect(() => {
        if (formData.password && formTouched.password) {
            const strength = getPasswordStrength(formData.password);
            setPasswordStrength(strength);
        }
    }, [formData.password, formTouched.password]);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        // Clear specific field error when user starts typing
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    const handleBlur = (field) => {
        setFormTouched(prev => ({ ...prev, [field]: true }));
        validateField(field, formData[field]);
    };

    const validateField = (field, value) => {
        const newErrors = { ...errors };

        switch (field) {
            case 'fullName':
                if (!value.trim()) {
                    newErrors.fullName = 'Full name is required';
                } else if (value.trim().length < 2) {
                    newErrors.fullName = 'Full name must be at least 2 characters';
                } else if (!/^[a-zA-Z\s]+$/.test(value.trim())) {
                    newErrors.fullName = 'Full name can only contain letters and spaces';
                } else {
                    delete newErrors.fullName;
                }
                break;

            case 'email':
                const emailValidation = validateEmail(value);
                if (!emailValidation.isValid) {
                    newErrors.email = emailValidation.errors[0];
                } else {
                    delete newErrors.email;
                }
                break;

            case 'username':
                const usernameValidation = validateUsername(value);
                if (!usernameValidation.isValid) {
                    newErrors.username = usernameValidation.errors[0];
                } else {
                    delete newErrors.username;
                }
                break;

            case 'password':
                const passwordValidation = getPasswordStrength(value);
                if (!passwordValidation.isValid) {
                    newErrors.password = passwordValidation.errors[0];
                } else {
                    delete newErrors.password;
                }
                break;

            case 'confirmPassword':
                if (!value) {
                    newErrors.confirmPassword = 'Please confirm your password';
                } else if (value !== formData.password) {
                    newErrors.confirmPassword = 'Passwords do not match';
                } else {
                    delete newErrors.confirmPassword;
                }
                break;

            case 'phoneNumber':
                if (value && !/^\+?[\d\s-()]+$/.test(value)) {
                    newErrors.phoneNumber = 'Please enter a valid phone number';
                } else {
                    delete newErrors.phoneNumber;
                }
                break;

            case 'dateOfBirth':
                if (value) {
                    const birthDate = new Date(value);
                    const today = new Date();
                    const age = today.getFullYear() - birthDate.getFullYear();
                    
                    if (age < 13) {
                        newErrors.dateOfBirth = 'You must be at least 13 years old';
                    } else if (age > 120) {
                        newErrors.dateOfBirth = 'Please enter a valid birth date';
                    } else {
                        delete newErrors.dateOfBirth;
                    }
                }
                break;

            default:
                break;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const getPasswordStrengthColor = (strength) => {
        switch (strength) {
            case 'weak': return 'text-red-500';
            case 'medium': return 'text-yellow-500';
            case 'strong': return 'text-blue-500';
            case 'very-strong': return 'text-green-500';
            default: return 'text-gray-500';
        }
    };

    const getPasswordStrengthWidth = (strength) => {
        switch (strength) {
            case 'weak': return 'w-1/4';
            case 'medium': return 'w-2/4';
            case 'strong': return 'w-3/4';
            case 'very-strong': return 'w-full';
            default: return 'w-0';
        }
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // Mark all fields as touched for validation
        const allFields = Object.keys(formData);
        const newTouched = {};
        allFields.forEach(field => newTouched[field] = true);
        setFormTouched(newTouched);

        // Validate all fields
        let isValid = true;
        allFields.forEach(field => {
            if (!validateField(field, formData[field])) {
                isValid = false;
            }
        });

        // Check required fields
        const requiredFields = ['fullName', 'email', 'username', 'password', 'confirmPassword'];
        const missingFields = requiredFields.filter(field => !formData[field].trim());
        
        if (missingFields.length > 0) {
            const newErrors = { ...errors };
            missingFields.forEach(field => {
                newErrors[field] = 'This field is required';
            });
            setErrors(newErrors);
            isValid = false;
        }

        // Check terms agreement
        if (!formData.agreeToTerms) {
            setErrors(prev => ({ ...prev, agreeToTerms: 'You must agree to the terms and conditions' }));
            isValid = false;
        }

        if (!isValid) {
            setIsLoading(false);
            return;
        }

        try {
            const newUser = await createUser({
                fullName: formData.fullName.trim(),
                email: formData.email.trim(),
                username: formData.username.trim(),
                password: formData.password,
                phoneNumber: formData.phoneNumber.trim() || null,
                dateOfBirth: formData.dateOfBirth || null
            });
            
            // Success notification
            const successMessage = `🎉 Welcome aboard, ${newUser.fullName}! Your account has been created successfully. Please sign in to get started.`;
            alert(successMessage);
            
            // Clear form
            setFormData({
                fullName: '',
                email: '',
                username: '',
                password: '',
                confirmPassword: '',
                phoneNumber: '',
                dateOfBirth: '',
                agreeToTerms: false
            });
            
            onPressAlreadyReg();
        } catch (error) {
            setErrors({ general: error.message });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md mx-auto">
            <div className="bg-white/90 dark:bg-white/10 backdrop-blur-lg border border-slate-200 dark:border-white/20 rounded-2xl p-8 shadow-2xl">
                <div className="text-center mb-8">
                    <div className="text-6xl mb-4">🛡️</div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Create Account</h1>
                    <p className="text-blue-600 dark:text-blue-200">Join Smart Insurance today</p>
                </div>

                <form onSubmit={handleSignup} className="space-y-4">
                    {/* General Error */}
                    {errors.general && (
                        <div className="bg-red-500/20 border border-red-400 rounded-lg p-3">
                            <div className="flex items-center gap-2">
                                <span className="text-red-500">⚠️</span>
                                <p className="text-red-200 text-sm">{errors.general}</p>
                            </div>
                        </div>
                    )}

                    {/* Full Name */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-blue-200 mb-2">
                            Full Name *
                        </label>
                        <input
                            type="text"
                            value={formData.fullName}
                            onChange={(e) => handleInputChange('fullName', e.target.value)}
                            onBlur={() => handleBlur('fullName')}
                            className={`w-full px-4 py-3 bg-white dark:bg-white/10 border rounded-lg text-slate-800 dark:text-white placeholder-slate-500 dark:placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 ${
                                errors.fullName ? 'border-red-400' : 'border-slate-300 dark:border-white/30'
                            }`}
                            placeholder="Enter your full name"
                            autoComplete="name"
                            required
                        />
                        {errors.fullName && (
                            <p className="text-red-400 text-xs mt-1">{errors.fullName}</p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-blue-200 mb-2">
                            Email Address *
                        </label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => handleInputChange('email', e.target.value)}
                            onBlur={() => handleBlur('email')}
                            className={`w-full px-4 py-3 bg-white dark:bg-white/10 border rounded-lg text-slate-800 dark:text-white placeholder-slate-500 dark:placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 ${
                                errors.email ? 'border-red-400' : 'border-slate-300 dark:border-white/30'
                            }`}
                            placeholder="Enter your email address"
                            autoComplete="email"
                            required
                        />
                        {errors.email && (
                            <p className="text-red-400 text-xs mt-1">{errors.email}</p>
                        )}
                    </div>

                    {/* Username */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-blue-200 mb-2">
                            Username *
                        </label>
                        <input
                            type="text"
                            value={formData.username}
                            onChange={(e) => handleInputChange('username', e.target.value)}
                            onBlur={() => handleBlur('username')}
                            className={`w-full px-4 py-3 bg-white dark:bg-white/10 border rounded-lg text-slate-800 dark:text-white placeholder-slate-500 dark:placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 ${
                                errors.username ? 'border-red-400' : 'border-slate-300 dark:border-white/30'
                            }`}
                            placeholder="Choose a unique username"
                            autoComplete="username"
                            required
                        />
                        {errors.username && (
                            <p className="text-red-400 text-xs mt-1">{errors.username}</p>
                        )}
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                            3-20 characters, letters, numbers, and underscores only
                        </p>
                    </div>

                    {/* Phone Number */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-blue-200 mb-2">
                            Phone Number (Optional)
                        </label>
                        <input
                            type="tel"
                            value={formData.phoneNumber}
                            onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                            onBlur={() => handleBlur('phoneNumber')}
                            className={`w-full px-4 py-3 bg-white dark:bg-white/10 border rounded-lg text-slate-800 dark:text-white placeholder-slate-500 dark:placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 ${
                                errors.phoneNumber ? 'border-red-400' : 'border-slate-300 dark:border-white/30'
                            }`}
                            placeholder="+1 (555) 123-4567"
                            autoComplete="tel"
                        />
                        {errors.phoneNumber && (
                            <p className="text-red-400 text-xs mt-1">{errors.phoneNumber}</p>
                        )}
                    </div>

                    {/* Date of Birth */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-blue-200 mb-2">
                            Date of Birth (Optional)
                        </label>
                        <input
                            type="date"
                            value={formData.dateOfBirth}
                            onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                            onBlur={() => handleBlur('dateOfBirth')}
                            className={`w-full px-4 py-3 bg-white dark:bg-white/10 border rounded-lg text-slate-800 dark:text-white placeholder-slate-500 dark:placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 ${
                                errors.dateOfBirth ? 'border-red-400' : 'border-slate-300 dark:border-white/30'
                            }`}
                            max={new Date(new Date().setFullYear(new Date().getFullYear() - 13)).toISOString().split('T')[0]}
                        />
                        {errors.dateOfBirth && (
                            <p className="text-red-400 text-xs mt-1">{errors.dateOfBirth}</p>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-blue-200 mb-2">
                            Password *
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={(e) => handleInputChange('password', e.target.value)}
                                onBlur={() => handleBlur('password')}
                                className={`w-full px-4 py-3 pr-12 bg-white dark:bg-white/10 border rounded-lg text-slate-800 dark:text-white placeholder-slate-500 dark:placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 ${
                                    errors.password ? 'border-red-400' : 'border-slate-300 dark:border-white/30'
                                }`}
                                placeholder="Create a strong password"
                                autoComplete="new-password"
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
                        
                        {/* Password Strength Indicator */}
                        {formData.password && passwordStrength && (
                            <div className="mt-2">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-xs text-slate-600 dark:text-slate-400">Password Strength:</span>
                                    <span className={`text-xs font-medium ${getPasswordStrengthColor(passwordStrength.strength)}`}>
                                        {passwordStrength.strength.charAt(0).toUpperCase() + passwordStrength.strength.slice(1).replace('-', ' ')}
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                    <div className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrengthWidth(passwordStrength.strength)} ${
                                        passwordStrength.strength === 'weak' ? 'bg-red-500' :
                                        passwordStrength.strength === 'medium' ? 'bg-yellow-500' :
                                        passwordStrength.strength === 'strong' ? 'bg-blue-500' : 'bg-green-500'
                                    }`}></div>
                                </div>
                            </div>
                        )}
                        
                        {errors.password && (
                            <p className="text-red-400 text-xs mt-1">{errors.password}</p>
                        )}
                        
                        <div className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                            <p>Password must contain:</p>
                            <ul className="list-disc list-inside ml-2 space-y-1">
                                <li>At least 8 characters</li>
                                <li>Uppercase and lowercase letters</li>
                                <li>At least one number</li>
                                <li>At least one special character</li>
                            </ul>
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-blue-200 mb-2">
                            Confirm Password *
                        </label>
                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={formData.confirmPassword}
                                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                                onBlur={() => handleBlur('confirmPassword')}
                                className={`w-full px-4 py-3 pr-12 bg-white dark:bg-white/10 border rounded-lg text-slate-800 dark:text-white placeholder-slate-500 dark:placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 ${
                                    errors.confirmPassword ? 'border-red-400' : 'border-slate-300 dark:border-white/30'
                                }`}
                                placeholder="Confirm your password"
                                autoComplete="new-password"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                                tabIndex={-1}
                            >
                                {showConfirmPassword ? '👁️‍🗨️' : '👁️'}
                            </button>
                        </div>
                        {errors.confirmPassword && (
                            <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>
                        )}
                        {formData.confirmPassword && formData.password === formData.confirmPassword && (
                            <p className="text-green-500 text-xs mt-1 flex items-center gap-1">
                                <span>✅</span> Passwords match
                            </p>
                        )}
                    </div>

                    {/* Terms and Conditions */}
                    <div>
                        <label className="flex items-start gap-3">
                            <input
                                type="checkbox"
                                checked={formData.agreeToTerms}
                                onChange={(e) => handleInputChange('agreeToTerms', e.target.checked)}
                                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600 mt-0.5"
                                required
                            />
                            <span className="text-sm text-slate-700 dark:text-slate-300">
                                I agree to the{" "}
                                <button
                                    type="button"
                                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 underline"
                                    onClick={() => alert('Terms and Conditions\n\nThis is a demo application. In a real application, this would show the actual terms and conditions.')}
                                >
                                    Terms and Conditions
                                </button>
                                {" "}and{" "}
                                <button
                                    type="button"
                                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 underline"
                                    onClick={() => alert('Privacy Policy\n\nThis is a demo application. In a real application, this would show the actual privacy policy.')}
                                >
                                    Privacy Policy
                                </button>
                            </span>
                        </label>
                        {errors.agreeToTerms && (
                            <p className="text-red-400 text-xs mt-1">{errors.agreeToTerms}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading || Object.keys(errors).length > 0 || !formData.agreeToTerms}
                        className={`w-full py-3 px-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-lg shadow-lg hover:from-green-600 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 focus:ring-offset-transparent transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${
                            isLoading ? 'opacity-70 cursor-not-allowed' : ''
                        }`}
                    >
                        {isLoading ? (
                            <div className="flex items-center justify-center gap-2">
                                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                                <span>Creating Account...</span>
                            </div>
                        ) : (
                            'Create Account'
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <span className="text-slate-600 dark:text-slate-300 text-sm">Already have an account? </span>
                    <button
                        onClick={onPressAlreadyReg}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 text-sm font-medium underline transition-colors"
                    >
                        Sign In
                    </button>
                </div>

                <div className="mt-8 text-center">
                    <p className="text-slate-600 dark:text-blue-200 text-xs">
                        🔒 Your information is secure and encrypted
                    </p>
                </div>
            </div>

            {/* Security and Features Info */}
            <div className="mt-4 bg-green-500/10 border border-green-300 dark:border-green-600 rounded-lg p-3">
                <h4 className="text-green-700 dark:text-green-300 text-xs font-semibold mb-2 text-center">✨ Account Benefits</h4>
                <div className="grid grid-cols-2 gap-2 text-xs text-green-600 dark:text-green-400">
                    <div className="flex items-center gap-1">
                        <span>⚡</span>
                        <span>Instant Claims</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <span>📊</span>
                        <span>Policy Analytics</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <span>🤖</span>
                        <span>AI Assistant</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <span>🛡️</span>
                        <span>Secure Storage</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignupPage;
