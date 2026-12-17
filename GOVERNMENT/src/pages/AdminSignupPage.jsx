// AdminSignupPage.jsx — Split layout signup for Admin
import { useState } from 'react';

export default function AdminSignupPage({ t, onSuccess, onBackToLogin, otpTimer, setOtpTimer }) {
    const [step, setStep] = useState(1); // 1: Form, 2: OTP, 3: Success
    const [signupData, setSignupData] = useState({
        name: '', branchName: '', contactNo: '', mail: '',
        photo: null, password: '', confirmPassword: ''
    });
    const [otp, setOtp] = useState('');
    const [feedback, setFeedback] = useState({ msg: '', type: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handlePhotoUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setSignupData({ ...signupData, photo: reader.result });
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFeedback({ msg: '', type: '' });

        // Validation for Mail and Password patterns (Admin Format)
        const mailRegex = /^admin\.koodam(00[1-9]|0[1-9]\d|100)@tn\.gov\.in$/;
        const passRegex = /^admin@(00[1-9]|0[1-9]\d|100)$/;

        if (!mailRegex.test(signupData.mail)) {
            return setFeedback({ msg: 'Mail must be admin.koodam001-100@tn.gov.in', type: 'error' });
        }
        if (!passRegex.test(signupData.password)) {
            return setFeedback({ msg: 'Password must be admin@001-100', type: 'error' });
        }

        const mailDigitsMatch = signupData.mail.match(/(\d{3})@tn\.gov\.in$/);
        const mailNum = mailDigitsMatch ? mailDigitsMatch[1] : null;
        const passNum = signupData.password.slice(-3);

        if (mailNum !== passNum) {
            return setFeedback({ msg: 'Last 3 digits of mail and password must match (e.g., 001 and admin@001)', type: 'error' });
        }

        if (signupData.password !== signupData.confirmPassword) {
            return setFeedback({ msg: 'Passwords do not match.', type: 'error' });
        }

        if (!signupData.contactNo || signupData.contactNo.length < 10) {
            return setFeedback({ msg: 'Please enter a valid contact number.', type: 'error' });
        }

        try {
            const res = await fetch('http://localhost:5000/api/send-otp', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mobile: signupData.contactNo })
            });
            const data = await res.json();
            if (data.success) {
                setFeedback({ msg: data.message, type: 'success' });
                setTimeout(() => { setStep(2); setOtpTimer(60); setFeedback({ msg: '', type: '' }); }, 1500);
            } else {
                setFeedback({ msg: data.message || 'Failed to send OTP', type: 'error' });
            }
        } catch {
            setFeedback({ msg: 'Error connecting to server', type: 'error' });
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setFeedback({ msg: 'Verifying OTP...', type: 'success' });
        try {
            const verifyRes = await fetch('http://localhost:5000/api/verify-otp', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mobile: signupData.contactNo, otp })
            });
            const verifyData = await verifyRes.json();
            if (verifyData.success) {
                setFeedback({ msg: 'OTP Verified! Creating profile...', type: 'success' });
                const payload = {
                    ...signupData,
                    role: 'admin',
                    mobile: signupData.contactNo,
                    location: signupData.branchName
                };
                const signupRes = await fetch('http://localhost:5000/api/signup', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (signupRes.ok) {
                    setStep(3);
                    setFeedback({ msg: '', type: '' });
                } else {
                    const d = await signupRes.json();
                    setFeedback({ msg: d.message || 'Signup failed.', type: 'error' });
                }
            } else {
                setFeedback({ msg: verifyData.message || 'Invalid OTP. Please try again.', type: 'error' });
            }
        } catch {
            setFeedback({ msg: 'Failed to connect to the server.', type: 'error' });
        }
    };

    const EyeIcon = ({ show }) => show ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
        </svg>
    ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    );

    return (
        <div id="admin-signup-page" className="page active">
            <div className="login-container">
                {/* Left: Government Logo (Same as Login Page) */}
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

                {/* Right: Signup Form */}
                <div className="right-section">
                    {step === 1 && (
                        <div className="glass-card">
                            <h2 className="form-title" style={{ color: '#fff', fontSize: '1.5rem', marginBottom: '30px' }}>
                                {t('create_profile')} (ADMIN)
                            </h2>
                            {feedback.msg && <div className={`feedback-msg ${feedback.type}`}>{feedback.msg}</div>}
                            <form onSubmit={handleSubmit} style={{ width: '100%' }}>
                                <div className="profile-upload-container" onClick={() => document.getElementById('admin-photo-upload').click()}>
                                    <img
                                        src={signupData.photo || 'https://www.nicepng.com/png/detail/933-9332131_profile-picture-default-png.png'}
                                        alt="Profile" className="profile-img"
                                    />
                                    <input type="file" id="admin-photo-upload" hidden accept="image/*" onChange={handlePhotoUpload} />
                                </div>

                                <input type="text" placeholder={t('name')} className="yellow-input"
                                    value={signupData.name} onChange={e => setSignupData({ ...signupData, name: e.target.value })}
                                    required style={{ marginBottom: '15px' }} />

                                <input type="text" placeholder={t('branch_name')} className="yellow-input"
                                    value={signupData.branchName} onChange={e => setSignupData({ ...signupData, branchName: e.target.value })}
                                    required style={{ marginBottom: '15px' }} />

                                <input type="tel" placeholder={t('contact_no')} className="yellow-input"
                                    value={signupData.contactNo} onChange={e => setSignupData({ ...signupData, contactNo: e.target.value })}
                                    required style={{ marginBottom: '15px' }} />

                                <input type="email" placeholder={t('mail')} className="yellow-input"
                                    value={signupData.mail} onChange={e => setSignupData({ ...signupData, mail: e.target.value })}
                                    required style={{ marginBottom: '15px' }} />

                                <div className="input-wrapper" style={{ marginBottom: '15px' }}>
                                    <input type={showPassword ? 'text' : 'password'} placeholder={t('new_password')}
                                        className="yellow-input has-eye" value={signupData.password}
                                        onChange={e => setSignupData({ ...signupData, password: e.target.value })} required />
                                    <button type="button" className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
                                        <EyeIcon show={showPassword} />
                                    </button>
                                </div>

                                <div className="input-wrapper" style={{ marginBottom: '15px' }}>
                                    <input type={showConfirmPassword ? 'text' : 'password'} placeholder={t('confirm_password')}
                                        className="yellow-input has-eye" value={signupData.confirmPassword}
                                        onChange={e => setSignupData({ ...signupData, confirmPassword: e.target.value })} required />
                                    <button type="button" className="eye-icon" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                        <EyeIcon show={showConfirmPassword} />
                                    </button>
                                </div>

                                <button type="submit" className="btn-outline-yellow">{t('get_otp')}</button>
                            </form>
                            <button className="back-btn" onClick={onBackToLogin}>← Back to Login</button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="glass-card">
                            <h2 className="form-title">{t('verify_otp')}</h2>
                            <p style={{ textAlign: 'center', marginBottom: '20px', color: '#ccc' }}>
                                {t('enter_otp_sent_to')} {signupData.contactNo}
                            </p>
                            {feedback.msg && <div className={`feedback-msg ${feedback.type}`}>{feedback.msg}</div>}
                            <form onSubmit={handleVerifyOtp} style={{ width: '100%' }}>
                                <input type="text" placeholder={t('enter_otp')} className="yellow-input"
                                    value={otp} onChange={e => setOtp(e.target.value)} required
                                    style={{ marginBottom: '20px', textAlign: 'center' }} />
                                <button type="submit" className="btn-submit">{t('verify')}</button>
                            </form>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="glass-card success-card" style={{ textAlign: 'center' }}>
                            <div className="success-icon">✓</div>
                            <h2 className="form-title" style={{ color: '#4cd137' }}>{t('success')}</h2>
                            <p style={{ fontSize: '1.2rem', marginBottom: '30px', color: '#fff' }}>
                                Admin Account Created Successfully!
                            </p>
                            <button className="btn-submit" onClick={() => onSuccess(signupData)}>{t('continue')}</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
