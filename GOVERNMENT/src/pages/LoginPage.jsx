// LoginPage.jsx — Login form for Admin and User roles
import { useState } from 'react';

export default function LoginPage({ t, loginRole, onLogin, onSignup, onForgotPassword, onBack }) {
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        const username = e.target.username.value;
        const password = e.target.password.value;
        onLogin(loginRole, username, password);
    };

    return (
        <div id="login-page" className="page active">
            <div className="login-container">
                {/* Left: Government Logo */}
                <div className="left-section">
                    <div className="big-logo-wrapper">
                        <img
                            src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/TamilNadu_Logo.svg/400px-TamilNadu_Logo.svg.png"
                            alt="Tamil Nadu Government Seal"
                            className="big-logo"
                        />
                    </div>
                    <h1 className="gov-title">{t('govt_tn')}</h1>
                </div>

                {/* Right: Login Form */}
                <div className="right-section">
                    <div className="glass-card">
                        <h2 className="form-title">
                            {t('login')} ({loginRole ? t(loginRole).toUpperCase() : ''})
                        </h2>
                        <form className="form-body" onSubmit={handleSubmit}>
                            <div className="input-group">
                                <input
                                    type="text"
                                    name="username"
                                    id="username"
                                    placeholder={t('username')}
                                    required
                                />
                                <div style={{ fontSize: '0.8rem', color: '#ffcc00', marginTop: '5px', textAlign: 'left', opacity: 0.8 }}>
                                    {loginRole === 'admin'
                                        ? 'Hint: admin.koodam001@tn.gov.in'
                                        : 'Hint: farmer.2024001@tn.gov.in'}
                                </div>
                            </div>
                            <div className="input-group">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    id="password"
                                    placeholder={t('password')}
                                    required
                                    style={{ paddingRight: '50px' }}
                                />
                                <button
                                    type="button"
                                    className="eye-icon"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{ color: '#fff' }}
                                >
                                    {showPassword ? (
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                            <circle cx="12" cy="12" r="3" />
                                        </svg>
                                    ) : (
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                            <line x1="1" y1="1" x2="23" y2="23" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            <a
                                href="#"
                                className="forgot-pwd"
                                onClick={(e) => { e.preventDefault(); onForgotPassword(); }}
                            >
                                {t('forgot_password_q')}
                            </a>
                            <button type="submit" className="btn-submit">{t('login')}</button>
                            <div className="switch-auth">
                                {t('don_t_have_account')} <span onClick={onSignup}>{t('signup')}</span>
                            </div>
                        </form>
                        <button className="back-btn" onClick={onBack}>← Back to Selection</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
