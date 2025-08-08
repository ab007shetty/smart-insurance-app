import React, { useState } from 'react';
import LoginPage from './myComponents/LoginPage';
import SignupPage from './myComponents/SignupPage';
import ForgotPassword from './myComponents/ForgotPassword';
import QuantumParticleSwarm from './QuantumParticleSwarm';

const AuthenticationWrapper = ({ onLogin }) => {
    const [currentView, setCurrentView] = useState('login'); // 'login', 'signup', 'forgot'

    const handleSwitchToSignup = () => {
        setCurrentView('signup');
    };

    const handleSwitchToLogin = () => {
        setCurrentView('login');
    };

    const handleSwitchToForgot = () => {
        setCurrentView('forgot');
    };

    const renderCurrentView = () => {
        switch (currentView) {
            case 'signup':
                return (
                    <SignupPage 
                        onPressAlreadyReg={handleSwitchToLogin}
                    />
                );
            case 'forgot':
                return (
                    <ForgotPassword 
                        onBackToLogin={handleSwitchToLogin}
                    />
                );
            case 'login':
            default:
                return (
                    <LoginPage 
                        onLogin={onLogin}
                        onPressCreateAcc={handleSwitchToSignup}
                        onPressForgotPass={handleSwitchToForgot}
                    />
                );
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
            <QuantumParticleSwarm />
            
            <div className="relative z-10 w-full max-w-md">
                {renderCurrentView()}
                
                {/* Navigation hint */}
                <div className="mt-6 text-center">
                    <div className="flex justify-center space-x-4 text-xs text-blue-200">
                        <button
                            onClick={handleSwitchToLogin}
                            className={`px-3 py-1 rounded transition-colors ${
                                currentView === 'login' 
                                    ? 'bg-blue-500/30 text-white' 
                                    : 'hover:bg-blue-500/20'
                            }`}
                        >
                            Sign In
                        </button>
                        <button
                            onClick={handleSwitchToSignup}
                            className={`px-3 py-1 rounded transition-colors ${
                                currentView === 'signup' 
                                    ? 'bg-green-500/30 text-white' 
                                    : 'hover:bg-green-500/20'
                            }`}
                        >
                            Sign Up
                        </button>
                        <button
                            onClick={handleSwitchToForgot}
                            className={`px-3 py-1 rounded transition-colors ${
                                currentView === 'forgot' 
                                    ? 'bg-orange-500/30 text-white' 
                                    : 'hover:bg-orange-500/20'
                            }`}
                        >
                            Reset
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthenticationWrapper;
