// ForgotPasswordPage.jsx — 3-step: Mobile → OTP → New Password
export default function ForgotPasswordPage({
    t, fpStep, fpMobile, setFpMobile, fpOtp, setFpOtp,
    fpNewPassword, setFpNewPassword, feedback,
    onSendOtp, onVerifyOtp, onResetPassword, onBack, otpTimer, onResendOtp
}) {
    return (
        <div id="forgot-password-page" className="page active">
            <div className="glass-card">
                <h2 className="form-title">{t('reset_password')}</h2>
                {feedback.msg && <div className={`feedback-msg ${feedback.type}`}>{feedback.msg}</div>}

                {/* Step 1: Enter Mobile */}
                {fpStep === 1 && (
                    <form className="form-body" onSubmit={onSendOtp}>
                        <p style={{ color: '#fff', textAlign: 'center', marginBottom: '20px' }}>
                            {t('enter_mobile_otp')}
                        </p>
                        <div className="input-group">
                            <input type="tel" placeholder={t('mobile_number')}
                                value={fpMobile} onChange={e => setFpMobile(e.target.value)}
                                required style={{ color: '#fff' }} />
                        </div>
                        <button type="submit" className="btn-submit">{t('get_otp')}</button>
                    </form>
                )}

                {/* Step 2: Verify OTP */}
                {fpStep === 2 && (
                    <form className="form-body" onSubmit={onVerifyOtp}>
                        <p style={{ color: '#fff', textAlign: 'center', marginBottom: '20px' }}>
                            {t('otp_sent_to')} {fpMobile}
                        </p>
                        <div className="input-group">
                            <input type="text" placeholder={t('enter_otp')}
                                value={fpOtp} onChange={e => setFpOtp(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn-submit">{t('verify')}</button>
                        <div style={{ marginTop: '15px', textAlign: 'center', color: '#fff' }}>
                            {otpTimer > 0 ? (
                                <span style={{ opacity: 0.7 }}>{t('resend_otp_in')} {otpTimer}s</span>
                            ) : (
                                <span onClick={onResendOtp} style={{ cursor: 'pointer', color: '#ffcc00', textDecoration: 'underline' }}>
                                    {t('resend_otp')}
                                </span>
                            )}
                        </div>
                    </form>
                )}

                {/* Step 3: New Password */}
                {fpStep === 3 && (
                    <form className="form-body" onSubmit={onResetPassword}>
                        <div className="input-group">
                            <input type="password" placeholder={t('new_password')}
                                value={fpNewPassword} onChange={e => setFpNewPassword(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn-submit">{t('update_password')}</button>
                    </form>
                )}

                <button className="back-btn" onClick={onBack}>← Back to Login</button>
            </div>
        </div>
    );
}
