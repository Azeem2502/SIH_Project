// DashboardHeader.jsx — Shared header with marquee, profile & language toggle
export default function DashboardHeader({ t, signupData, showProfileModal, setShowProfileModal, onLogout, allBookings, allTransportBookings, allFpoBookings, loginRole }) {
    return (
        <div className="dept-header">
            {/* Left Logo */}
            <div className="header-left">
                <img
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSeK65HPIQn2eAW55RI0njUaHs8ulQmI2Rrzg&s"
                    alt="TN Logo" className="header-logo"
                />
            </div>

            {/* Center Marquee */}
            <div className="header-center">
                <div className="marquee-container">
                    <div className="marquee-track">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                            <span key={i} style={{ display: 'flex', alignItems: 'center' }}>
                                <span className="marquee-text">{t('dept_title')}</span>
                                <span className="marquee-spacer"> &nbsp; • &nbsp; </span>
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right: Profile & Lang toggle */}
            <div className="header-right" style={{ position: 'relative', gap: '6px', flexDirection: 'column', alignItems: 'center' }}>
                <img
                    src={signupData?.photo || 'https://www.nicepng.com/png/detail/933-9332131_profile-picture-default-png.png'}
                    alt="Profile"
                    className="header-logo-circle"
                    onClick={e => { e.stopPropagation(); setShowProfileModal(!showProfileModal); }}
                    style={{ cursor: 'pointer', border: '2px solid #4caf50' }}
                />

                {/* Profile Dropdown */}
                {showProfileModal && (
                    <div className="profile-dropdown" onClick={e => e.stopPropagation()}>
                        <img
                            src={signupData?.photo || 'https://www.nicepng.com/png/detail/933-9332131_profile-picture-default-png.png'}
                            alt="Profile" className="profile-img-dropdown"
                        />
                        <h3 style={{ color: '#ffcc00', marginBottom: '10px', fontSize: '1.2rem' }}>
                            {signupData?.name || t('user_profile')}
                        </h3>
                        <div style={{ textAlign: 'center', color: '#fff', fontSize: '0.9rem', width: '100%' }}>
                            {signupData?.branchName ? (
                                <>
                                    <p style={{ marginBottom: '5px' }}><strong>Branch:</strong> {signupData.branchName}</p>
                                    <p style={{ marginBottom: '5px' }}><strong>Contact:</strong> {signupData.contactNo}</p>
                                    <p style={{ marginBottom: '5px' }}><strong>Mail:</strong> {signupData.mail}</p>
                                </>
                            ) : (
                                <>
                                    <p style={{ marginBottom: '5px' }}><strong>Mobile:</strong> {signupData?.contactNo || signupData?.mobile}</p>
                                    <p style={{ marginBottom: '5px' }}><strong>Location:</strong> {signupData?.location}</p>
                                    <p style={{ marginBottom: '0' }}><strong>Region:</strong> {signupData?.region}</p>
                                </>
                            )}
                        </div>
                        <button
                            className="btn-submit"
                            onClick={() => setShowProfileModal(false)}
                            style={{ marginTop: '15px', padding: '5px 20px', fontSize: '0.8rem', width: 'auto' }}
                        >
                            CLOSE
                        </button>
                        <button
                            className="btn-submit"
                            onClick={onLogout}
                            style={{ marginTop: '10px', padding: '5px 20px', fontSize: '0.8rem', width: 'auto', background: '#d32f2f', border: 'none' }}
                        >
                            {t('logout')}
                        </button>

                        {loginRole !== 'admin' && (
                            <div style={{ marginTop: '20px', width: '100%', textAlign: 'left', borderTop: '1px solid #555', paddingTop: '10px' }}>
                                <h4 style={{ color: '#ffcc00', marginBottom: '8px', fontSize: '0.9rem', textAlign: 'center', fontWeight: 'bold', letterSpacing: '1px' }}>
                                    MY BOOKINGS
                                </h4>
                                <div style={{ maxHeight: '180px', overflowY: 'auto', paddingRight: '5px' }}>
                                    {((allBookings || []).filter(b => b.farmerMobile === (signupData?.mobile || signupData?.contactNo)).length === 0 &&
                                        (allTransportBookings || []).filter(b => b.farmerMobile === (signupData?.mobile || signupData?.contactNo)).length === 0 &&
                                        (allFpoBookings || []).filter(b => b.farmerMobile === (signupData?.mobile || signupData?.contactNo)).length === 0) ? (
                                        <div style={{ color: '#aaa', fontSize: '0.8rem', textAlign: 'center' }}>No bookings found.</div>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            {(allBookings || []).filter(b => b.farmerMobile === (signupData?.mobile || signupData?.contactNo)).map((b, i) => (
                                                <div key={`cr-${i}`} style={{ background: '#333', padding: '8px', borderRadius: '5px', fontSize: '0.75rem', borderLeft: '3px solid #ffcc00' }}>
                                                    <div style={{ fontWeight: 'bold', color: '#fff', fontSize: '0.8rem' }}>❄️ {t('cold_room')}</div>
                                                    <div style={{ color: '#ccc', marginTop: '2px' }}>{b.district} - {b.hubName}</div>
                                                    <div style={{ color: '#aaa' }}>{b.product} ({b.quantity}kg)</div>
                                                </div>
                                            ))}
                                            {(allTransportBookings || []).filter(b => b.farmerMobile === (signupData?.mobile || signupData?.contactNo)).map((b, i) => (
                                                <div key={`tr-${i}`} style={{ background: '#333', padding: '8px', borderRadius: '5px', fontSize: '0.75rem', borderLeft: '3px solid #4cac50' }}>
                                                    <div style={{ fontWeight: 'bold', color: '#fff', fontSize: '0.8rem' }}>🚚 {t('transportation')}</div>
                                                    <div style={{ color: '#ccc', marginTop: '2px' }}>{b.startPlace} ➔ {b.endPlace}</div>
                                                    <div style={{ color: '#aaa' }}>{b.product} ({b.quantity}kg)</div>
                                                </div>
                                            ))}
                                            {(allFpoBookings || []).filter(b => b.farmerMobile === (signupData?.mobile || signupData?.contactNo)).map((b, i) => (
                                                <div key={`fpo-${i}`} style={{ background: '#333', padding: '8px', borderRadius: '5px', fontSize: '0.75rem', borderLeft: '3px solid #2ecc71' }}>
                                                    <div style={{ fontWeight: 'bold', color: '#fff', fontSize: '0.8rem' }}>🌾 {t('fpo')} ({b.mode?.toUpperCase()})</div>
                                                    <div style={{ color: '#ccc', marginTop: '2px' }}>{b.product} ({b.quantity}kg)</div>
                                                    <div style={{ color: '#aaa' }}>Rate: ₹{b.finalRate || b.expectedPrize}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
