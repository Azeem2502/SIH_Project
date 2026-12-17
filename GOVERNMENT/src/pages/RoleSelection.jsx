import React from 'react';

export default function RoleSelection({ t, onSelectRole }) {
    return (
        <div id="role-selection-page" className="page active">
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

                {/* Right: Role Selection */}
                <div className="right-section">
                    <div className="glass-card">
                        <div className="logo-wrapper">
                            <img src="https://ih1.redbubble.net/image.1032891923.8327/st,small,507x507-pad,600x600,f8f8f8.jpg" alt="Logo" className="logo" />
                        </div>
                        <h2 className="form-title">{t('login')}</h2>
                        <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '30px', fontWeight: '600' }}>
                            {t('select_role')}
                        </p>
                        <div className="button-group">
                            <button className="btn btn-primary" onClick={() => onSelectRole('user')}>
                                {t('user')}
                            </button>
                            <button className="btn btn-outline" onClick={() => onSelectRole('admin')}>
                                {t('admin')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
