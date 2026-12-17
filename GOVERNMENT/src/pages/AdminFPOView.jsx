import React, { useState } from 'react';

export default function AdminFPOView({ t, bookings = [], signupData }) {
    const [selectedMode, setSelectedMode] = useState('all'); // 'all', 'sell', 'buy'

    // Filter based on admin's hub location
    const adminHubKeyword = signupData?.location?.toLowerCase() || '';
    const myHubBookings = bookings.filter(b => {
        if (!adminHubKeyword) return true;

        const hubStr = (b.hubName || b.district || '').toLowerCase();
        const matchesHub = hubStr.includes(adminHubKeyword);
        const matchesMode = selectedMode === 'all' || b.mode === selectedMode;

        return matchesHub && matchesMode;
    });

    const hubOnlyBookings = bookings.filter(b => {
        if (!adminHubKeyword) return true;
        const hubStr = (b.hubName || b.district || '').toLowerCase();
        return hubStr.includes(adminHubKeyword);
    });

    const totalStats = hubOnlyBookings.reduce((acc, b) => {
        if (b.mode === 'sell') acc.sales += 1;
        else acc.purchases += 1;
        return acc;
    }, { sales: 0, purchases: 0 });

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: '2-digit', month: '2-digit', year: 'numeric'
        });
    };

    return (
        <div className="admin-cold-room-container" style={{ padding: '0 20px' }}>
            {/* Stats Summary Area */}
            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginBottom: '30px', width: '100%', maxWidth: '1200px' }}>
                <div
                    onClick={() => setSelectedMode('sell')}
                    className={`admin-stat-btn ${selectedMode === 'sell' ? 'active' : ''}`}
                    style={{ background: selectedMode === 'sell' ? '#e67e22' : 'rgba(255,255,255,0.1)', cursor: 'pointer', flex: 1, color: '#fff' }}
                >
                    Total Sales: {totalStats.sales}
                </div>
                <div
                    onClick={() => setSelectedMode('buy')}
                    className={`admin-stat-btn ${selectedMode === 'buy' ? 'active' : ''}`}
                    style={{ background: selectedMode === 'buy' ? '#2ecc71' : 'rgba(255,255,255,0.1)', cursor: 'pointer', flex: 1, color: '#fff' }}
                >
                    Total Purchases: {totalStats.purchases}
                </div>
            </div>

            <div className="admin-booking-list-card" style={{ maxWidth: '1200px', background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(10px)' }}>
                {myHubBookings.length === 0 ? (
                    <div className="admin-booking-row" style={{ display: 'flex', justifyContent: 'center' }}>
                        <span className="admin-row-value" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                            No {selectedMode !== 'all' ? selectedMode.toUpperCase() : ''} Transactions Recorded
                        </span>
                    </div>
                ) : (
                    myHubBookings.map((b, idx) => (
                        <div key={b.bookingId || idx} className="admin-booking-row" style={{ gridTemplateColumns: '80px 1.2fr 1.2fr 1fr 1fr 1fr 1fr 1.2fr' }}>
                            <div className="admin-user-icon-circle" style={{ overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #ffcc00' }}>
                                <img
                                    src={'https://www.nicepng.com/png/detail/933-9332131_profile-picture-default-png.png'}
                                    alt="User"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            </div>

                            <div className="admin-row-col">
                                <span className="admin-row-label">Name</span>
                                <span className="admin-row-value">{b.farmerName}</span>
                            </div>

                            <div className="admin-row-col">
                                <span className="admin-row-label">Product</span>
                                <span className="admin-row-value">{b.product}</span>
                            </div>

                            <div className="admin-row-col">
                                <span className="admin-row-label">Qty</span>
                                <span className="admin-row-value">{b.quantity} KG</span>
                            </div>

                            <div className="admin-row-col">
                                <span className="admin-row-label">Rate</span>
                                <span className="admin-row-value">₹{b.finalRate || b.expectedPrize}</span>
                            </div>

                            <div className="admin-row-col">
                                <span className="admin-row-label">Total</span>
                                <span className="admin-row-value" style={{ color: '#ffcc00' }}>₹{(b.quantity * (b.finalRate || b.expectedPrize)).toFixed(2)}</span>
                            </div>

                            <div className="admin-row-col">
                                <span className="admin-row-label">Type</span>
                                <span className="admin-row-value" style={{ color: b.mode === 'sell' ? '#e67e22' : '#2ecc71', fontWeight: 'bold' }}>
                                    {b.mode?.toUpperCase()}
                                </span>
                            </div>

                            <div className="admin-row-col">
                                <span className="admin-row-label">Date</span>
                                <span className="admin-row-value" style={{ fontSize: '0.9rem' }}>{formatDate(b.createdAt)}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
