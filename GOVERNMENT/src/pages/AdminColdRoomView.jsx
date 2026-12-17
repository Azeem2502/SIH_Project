import React, { useState, useEffect } from 'react';

export default function AdminColdRoomView({ t, bookings = [], signupData }) {
    const [currentView, setCurrentView] = useState('selection'); // 'selection', 'booking-list', 'booking-details'
    const [selectedCat, setSelectedCat] = useState(null);
    const [selectedBooking, setSelectedBooking] = useState(null);

    // Logical base temps based on hub location (different hubs focus on different produce)
    const hubBaseTemps = {
        'gandhipuram': 4.2, 'sulur': 3.8, 'pollachi': 12.5, // Pollachi often handles fruits/coconut
        'shoolagiri': 2.5, 'rayakottai': 5.0, 'pochampalli': 4.5, // Cooler regions
        'attur': 8.5, 'omalur': 7.2, 'mettur': 9.0, // Hotter regions, higher set points for specific crops
        'palacode': 3.0, 'harur': 4.2, 'pennagaram': 3.5,
        'chengam': 6.5, 'arani': 5.8, 'polur': 6.2
    };

    const adminLoc = signupData?.location?.toLowerCase() || 'default';
    const baseTemp = hubBaseTemps[adminLoc] || 4.0;
    const [temp, setTemp] = useState(baseTemp);

    useEffect(() => {
        const interval = setInterval(() => {
            setTemp(prev => {
                // Keep fluctuation within 0.5 degrees of the base temp for a stable look
                const offset = (Math.random() - 0.5) * 0.2;
                const nextTemp = prev + offset;
                if (Math.abs(nextTemp - baseTemp) > 0.5) return prev;
                return parseFloat(nextTemp.toFixed(1));
            });
        }, 3000);
        return () => clearInterval(interval);
    }, [baseTemp]);

    const renderTempMonitor = () => (
        <div style={{
            position: 'absolute', top: '20px', right: '20px',
            background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(10px)',
            padding: '12px 20px', borderRadius: '20px',
            border: '2px solid rgba(255, 204, 0, 0.5)',
            display: 'flex', alignItems: 'center', gap: '12px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            zIndex: 100, pointerEvents: 'none'
        }}>
            <div style={{
                width: '10px', height: '10px', borderRadius: '50%',
                background: '#ffcc00', boxShadow: '0 0 10px #ffcc00',
                animation: 'pulse 2s infinite'
            }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.7rem', color: '#aaa', fontWeight: 'bold', textTransform: 'uppercase' }}>Live Storage Temp</span>
                <span style={{ fontSize: '1.4rem', color: '#ffcc00', fontWeight: '900', fontFamily: 'monospace' }}>{temp}°C</span>
            </div>
            <style>{`
                @keyframes pulse {
                    0% { opacity: 0.4; transform: scale(0.9); }
                    50% { opacity: 1; transform: scale(1.1); }
                    100% { opacity: 0.4; transform: scale(0.9); }
                }
            `}</style>
        </div>
    );

    const categories = [
        { id: 'vegetable', title: 'Vegitable', key: 'vegetables' },
        { id: 'fruits', title: 'Fruits', key: 'fruits' }
    ];

    // Filter based on admin's hub location
    const adminHubKeyword = signupData?.location?.toLowerCase() || '';
    const myHubBookings = bookings.filter(b => {
        if (!adminHubKeyword) return true;
        // Hubs are named e.g., "Gandhipuram Hub", Admin location is "gandhipuram"
        return b.hubName && b.hubName.toLowerCase().includes(adminHubKeyword);
    });

    // Filter bookings based on the selected category if needed, or show all
    const filteredBookings = selectedCat
        ? myHubBookings.filter(b => b.category === selectedCat)
        : myHubBookings;

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: '2-digit', month: '2-digit', year: 'numeric'
        });
    };

    const getDeadline = (b) => {
        if (!b?.createdAt || !b?.storingDays) return 'N/A';
        const start = new Date(b.createdAt);
        const daysToAdd = b.storingUnit === 'hours' ? (b.storingDays / 24) : b.storingDays;
        const deadline = new Date(start.getTime() + (daysToAdd * 24 * 60 * 60 * 1000));
        return deadline.toLocaleDateString('en-IN', {
            day: '2-digit', month: '2-digit', year: 'numeric'
        });
    };

    const handleReminder = async (booking) => {
        try {
            const res = await fetch(`http://localhost:5000/api/send-reminder/${booking.bookingId}`, {
                method: 'POST'
            });
            const data = await res.json();
            if (data.success) {
                alert(`✅ Reminder WhatsApp sent to ${booking.farmerName}!`);
            } else {
                alert(`❌ Failed to send reminder: ${data.message}`);
            }
        } catch (err) {
            alert('❌ Network error while sending reminder.');
        }
    };

    if (currentView === 'booking-details' && selectedBooking) {
        return (
            <div className="admin-cold-room-container" style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
                {renderTempMonitor()}
                <div style={{
                    transform: 'translateY(-50px)',
                    background: 'rgba(25, 45, 45, 0.95)',
                    backdropFilter: 'blur(30px)',
                    borderRadius: '40px',
                    padding: '40px',
                    width: '100%',
                    maxWidth: '500px',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    boxShadow: '0 30px 70px rgba(0,0,0,0.6)',
                    position: 'relative'
                }}>
                    <button
                        style={{ position: 'absolute', top: '20px', left: '20px', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
                        onClick={() => setCurrentView('booking-list')}
                    >←</button>

                    <div style={{
                        padding: '10px 40px',
                        background: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '30px',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        fontWeight: '900',
                        color: '#ffcc00',
                        marginBottom: '40px',
                        textTransform: 'uppercase'
                    }}>Details</div>

                    <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', marginBottom: '100px', padding: '0 20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <div style={{ fontWeight: '900', fontSize: '1.4rem', color: '#ffcc00' }}>Storage Date</div>
                            <div style={{ fontSize: '1.2rem', color: '#eee', fontWeight: '500' }}>{formatDate(selectedBooking.createdAt)}</div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'right' }}>
                            <div style={{ fontWeight: '900', fontSize: '1.4rem', color: '#ffcc00' }}>Deadline Date</div>
                            <div style={{ fontSize: '1.2rem', color: '#eee', fontWeight: '500' }}>{getDeadline(selectedBooking)}</div>
                        </div>
                    </div>

                    <div style={{ alignSelf: 'flex-end', marginRight: '20px' }}>
                        <button
                            style={{
                                padding: '12px 30px',
                                background: '#ffcc00',
                                color: '#000',
                                borderRadius: '30px',
                                border: 'none',
                                fontWeight: '900',
                                cursor: 'pointer',
                                boxShadow: '0 4px 15px rgba(0,0,0,0.3)'
                            }}
                            onClick={() => handleReminder(selectedBooking)}
                        >Reminder</button>
                    </div>
                </div>
            </div>
        )
    }

    if (currentView === 'booking-list') {
        return (
            <div className="admin-cold-room-container" style={{ position: 'relative' }}>
                {renderTempMonitor()}
                <div className="admin-booking-list-card">
                    <button className="admin-view-back" onClick={() => setCurrentView('selection')}>←</button>

                    {filteredBookings.length === 0 ? (
                        <div className="admin-booking-row" style={{ display: 'flex', justifyContent: 'flex-start', paddingLeft: '50px' }}>
                            <span className="admin-row-value" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                                No Bookings Yet For {selectedCat ? selectedCat.charAt(0).toUpperCase() + selectedCat.slice(1) : 'Categories'}
                            </span>
                        </div>
                    ) : (
                        filteredBookings.map((b, idx) => (
                            <div key={b.bookingId || idx} className="admin-booking-row">
                                <div className="admin-user-icon-circle" style={{ overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <img
                                        src={b.farmerPhoto || 'https://www.nicepng.com/png/detail/933-9332131_profile-picture-default-png.png'}
                                        alt="User"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                </div>

                                <div className="admin-row-col">
                                    <span className="admin-row-label">Name</span>
                                    <span className="admin-row-value">{b.farmerName}</span>
                                </div>

                                <div className="admin-row-col">
                                    <span className="admin-row-label">Phone</span>
                                    <span className="admin-row-value">{b.farmerMobile}</span>
                                </div>

                                <div className="admin-row-col">
                                    <span className="admin-row-label">product</span>
                                    <span className="admin-row-value">{b.product}</span>
                                </div>

                                <div className="admin-row-col">
                                    <span className="admin-row-label">Quantity</span>
                                    <span className="admin-row-value">{b.quantity} KG</span>
                                </div>

                                <div className="admin-row-col">
                                    <span className="admin-row-label">Slot No</span>
                                    <span className="admin-row-value">{b.slotNumber}</span>
                                </div>

                                <div className="admin-row-col">
                                    <span className="admin-row-label">Amount</span>
                                    <span className="admin-row-value">₹ {b.totalAmount}</span>
                                </div>

                                <div className="admin-row-col">
                                    <span className="admin-row-label">payment</span>
                                    <span className="admin-row-value" style={{ color: b.paymentStatus === 'Paid' ? '#2ecc71' : '#e67e22' }}>
                                        {b.paymentMethod?.toUpperCase()}
                                    </span>
                                </div>

                                <button
                                    className="admin-details-btn"
                                    onClick={() => {
                                        setSelectedBooking(b);
                                        setCurrentView('booking-details');
                                    }}
                                >Details</button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        );
    }

    const getSlotStats = (catKey) => {
        const totalSlots = 20;
        const booked = myHubBookings.filter(b => b.category === catKey).length;
        const available = totalSlots - booked;
        return { total: totalSlots, booked, available };
    };

    return (
        <div className="admin-cold-room-container" style={{ position: 'relative' }}>
            {renderTempMonitor()}
            <div className="admin-cold-room-grid">
                {categories.map(cat => {
                    const stats = getSlotStats(cat.key);
                    return (
                        <div key={cat.id} className="admin-category-card">
                            <div className="admin-category-header">
                                <h2>{cat.title}</h2>
                            </div>
                            <div className="admin-category-body">
                                <button className="admin-stat-btn">Total slot : {stats.total}</button>
                                <button
                                    className="admin-stat-btn"
                                    onClick={() => { setSelectedCat(cat.key); setCurrentView('booking-list'); }}
                                >
                                    slot Booking : {stats.booked}
                                </button>
                                <button className="admin-stat-btn">Availability : {stats.available}</button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
