// AdminHomeView.jsx — Admin-specific dashboard home page
import React from 'react';

export default function AdminHomeView({ t, onNext, onLogout, signupData }) {
    return (
        <div id="admin-dashboard-home" className="admin-home-screen">
            <main className="admin-home-main" style={{ justifyContent: 'center' }}>
                <div className="admin-home-right">
                    <div className="admin-action-buttons">
                        <button className="admin-action-btn" onClick={() => onNext('cold-room')}>
                            {t('cold_room')}
                        </button>
                        <button className="admin-action-btn" onClick={() => onNext('transportation')}>
                            {t('transportation')}
                        </button>
                        <button className="admin-action-btn" onClick={() => onNext('fpo')}>
                            {t('fpo')}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}
