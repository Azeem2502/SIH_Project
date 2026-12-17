// AdminTransportationView.jsx — Admin-specific transportation dashboard
import React from 'react';
import { transportationVehicles, districtHubs } from '../data/constants';

export default function AdminTransportationView({ t, signupData }) {
    const [view, setView] = React.useState('summary'); // 'summary', 'traveling', or 'drivers'

    const adminLocation = signupData?.location || '';

    // Find district for the admin's hub
    const adminDistrict = Object.keys(districtHubs).find(district =>
        districtHubs[district].some(hub =>
            hub.toLowerCase().includes(adminLocation.toLowerCase()) ||
            adminLocation.toLowerCase().includes(hub.toLowerCase().replace(' hub', ''))
        )
    );

    // Filter vehicles by admin's district
    const regionalVehicles = adminDistrict
        ? transportationVehicles.filter(v => v.district === adminDistrict)
        : transportationVehicles;

    // Live progress state for trips
    const [trips, setTrips] = React.useState([]);
    const [transportBookings, setTransportBookings] = React.useState([]);
    const [selectedTrip, setSelectedTrip] = React.useState(null);

    React.useEffect(() => {
        const fetchTrips = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/transport-bookings');
                const data = await res.json();
                if (data.success) {
                    // Filter: Only show active (traveling) bookings
                    let filteredBookings = data.bookings.filter(b => b.status !== 'Completed');

                    // Filter by region if admin is linked to a district
                    if (adminDistrict) {
                        filteredBookings = filteredBookings.filter(b => b.district === adminDistrict);
                    }

                    setTransportBookings(filteredBookings);

                    // Map to the format used by the view, preserving existing local progress
                    setTrips(prevTrips => {
                        return filteredBookings.map(b => {
                            const existing = prevTrips.find(t => t.id === b._id);
                            return {
                                from: b.startPlace || b.district,
                                to: b.endPlace || 'Destination',
                                progress: existing ? existing.progress : (b.progress || 0),
                                id: b._id,
                                owner: b.vehicleOwner
                            };
                        });
                    });
                }
            } catch (err) {
                console.error('Fetch trips error:', err);
            }
        };
        fetchTrips();
        const poll = setInterval(fetchTrips, 15000); // Poll every 15s for new bookings
        return () => clearInterval(poll);
    }, []);

    // Calculate dynamic counts based on unique busy vehicles
    const busyVehicles = new Set(transportBookings.map(b => b.vehicleOwner));
    const busyCount = busyVehicles.size;
    const totalCount = regionalVehicles.length;
    const availableCount = totalCount - busyCount;

    React.useEffect(() => {
        if (view === 'traveling' && trips.length > 0) {
            const interval = setInterval(() => {
                setTrips(currentTrips => {
                    const nextTrips = currentTrips.map(trip => {
                        const nextProgress = trip.progress >= 100 ? 100 : trip.progress + 0.5; // Slightly faster for testing/demo

                        // If it just reached 100, sync with server to trigger notification
                        if (nextProgress >= 100 && trip.progress < 100) {
                            fetch(`http://localhost:5000/api/update-transport-progress/${trip.id}`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ progress: 100 })
                            }).catch(err => console.error('Sync progress error:', err));
                        }

                        return { ...trip, progress: nextProgress };
                    });
                    return nextTrips;
                });
            }, 500); // 0.5s updates for visible movement
            return () => clearInterval(interval);
        }
    }, [view, trips.length]);

    const containerStyle = {
        position: 'fixed',
        top: '80px',
        left: 0,
        width: '100%',
        height: 'calc(100% - 80px)',
        background: 'transparent',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: view === 'summary' ? 'center' : 'flex-start',
        padding: '20px',
        gap: '20px',
        zIndex: 5,
        overflowY: 'auto'
    };

    const barStyle = {
        width: '100%',
        maxWidth: '420px',
        background: 'rgba(25, 45, 45, 0.85)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: '35px',
        padding: '25px',
        textAlign: 'center',
        fontSize: '1.5rem',
        fontWeight: '900',
        color: '#ffcc00',
        boxShadow: '0 15px 35px rgba(0,0,0,0.5)',
        cursor: 'pointer',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        transition: 'transform 0.2s'
    };

    const tripRowStyle = {
        width: '100%',
        maxWidth: '800px',
        background: 'rgba(25, 45, 45, 0.85)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: '50px',
        padding: '15px 30px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '20px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
        color: '#fff'
    };

    const driverRowStyle = {
        ...tripRowStyle,
        maxWidth: '900px',
        borderRadius: '15px',
        padding: '20px',
        marginBottom: '10px'
    };

    const locationBoxStyle = {
        background: 'rgba(255, 255, 255, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        borderRadius: '15px',
        padding: '8px 25px',
        fontWeight: '900',
        fontSize: '1rem',
        minWidth: '150px',
        textAlign: 'center',
        color: '#fff'
    };

    const backBtnStyle = {
        background: 'rgba(255, 255, 255, 0.2)',
        color: '#fff',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        borderRadius: '50%',
        width: '40px',
        height: '40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        fontSize: '1.2rem',
        fontWeight: 'bold',
        boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
        backdropFilter: 'blur(10px)',
        alignSelf: 'flex-start',
        marginBottom: '10px'
    };

    if (view === 'traveling') {
        return (
            <div style={containerStyle}>
                <div style={{ width: '100%', maxWidth: '800px' }}>
                    <button onClick={() => setView('summary')} style={backBtnStyle}>{t('back') === 'BACK' ? '←' : '←'}</button>
                </div>

                {selectedTrip && (() => {
                    const routeStopsMap = {
                        // From Palacode
                        'palacode_harur': ['Palacode', 'Marandahalli', 'Pappireddipat', 'Harur'],
                        'palacode_pennagaram': ['Palacode', 'Karimangalam', 'Dharmapuri', 'Pennagaram'],
                        'palacode_atur': ['Palacode', 'Harur', 'Pethanaickenpalayam', 'Atur'],
                        'palacode_omalur': ['Palacode', 'Karimangalam', 'Dharmapuri', 'Omalur'],
                        'palacode_metur': ['Palacode', 'Pennagaram', 'Kolathur', 'Metur'],
                        'palacode_shoolagiri': ['Palacode', 'Rayakotai', 'Hosur', 'Shoolagiri'],
                        'palacode_rayakotai': ['Palacode', 'Panchapalli', 'Denkanikotai Road', 'Rayakotai'],
                        'palacode_pochampalli': ['Palacode', 'Kambainallur', 'Morappur Road', 'Pochampalli'],
                        'palacode_gandhipuram': ['Palacode', 'Salem', 'Avinashi', 'Gandhipuram'],
                        'palacode_sulur': ['Palacode', 'Salem', 'Avinashi', 'Sulur'],
                        'palacode_pollachi': ['Palacode', 'Salem', 'Coimbatore', 'Pollachi'],
                        'palacode_chengam': ['Palacode', 'Harur', 'Tiruvannamalai', 'Chengam'],
                        'palacode_arani': ['Palacode', 'Harur', 'Tiruvannamalai', 'Arani'],
                        'palacode_polur': ['Palacode', 'Harur', 'Tiruvannamalai', 'Polur'],

                        // From Harur
                        'harur_palacode': ['Harur', 'Pappireddipat', 'Marandahalli', 'Palacode'],
                        'harur_pennagaram': ['Harur', 'Morappur', 'Dharmapuri', 'Pennagaram'],
                        'harur_atur': ['Harur', 'Pethanaickenpalayam', 'Narasingapuram', 'Atur'],
                        'harur_omalur': ['Harur', 'Morappur', 'Salem', 'Omalur'],
                        'harur_metur': ['Harur', 'Morappur', 'Dharmapuri', 'Metur'],
                        'harur_shoolagiri': ['Harur', 'Dharmapuri', 'Hosur', 'Shoolagiri'],
                        'harur_rayakotai': ['Harur', 'Dharmapuri', 'Panchapalli', 'Rayakotai'],
                        'harur_arani': ['Harur', 'Tiruvannamalai', 'Polur', 'Arani'],
                        'harur_polur': ['Harur', 'Tiruvannamalai', 'Kalasapakkam', 'Polur'],

                        // From Pennagaram
                        'pennagaram_palacode': ['Pennagaram', 'Dharmapuri', 'Karimangalam', 'Palacode'],
                        'pennagaram_harur': ['Pennagaram', 'Dharmapuri', 'Morappur', 'Harur'],
                        'pennagaram_atur': ['Pennagaram', 'Dharmapuri', 'Salem', 'Atur'],
                        'pennagaram_omalur': ['Pennagaram', 'Dharmapuri', 'Salem', 'Omalur'],
                        'pennagaram_metur': ['Pennagaram', 'Kolathur', 'Mecheri', 'Metur'],
                        'pennagaram_shoolagiri': ['Pennagaram', 'Dharmapuri', 'Rayakotai', 'Shoolagiri'],
                        'pennagaram_rayakotai': ['Pennagaram', 'Dharmapuri', 'Panchapalli', 'Rayakotai'],
                        'pennagaram_pochampalli': ['Pennagaram', 'Dharmapuri', 'Karimangalam', 'Pochampalli'],
                        'pennagaram_gandhipuram': ['Pennagaram', 'Dharmapuri', 'Salem', 'Gandhipuram'],
                        'pennagaram_sulur': ['Pennagaram', 'Dharmapuri', 'Salem', 'Sulur'],
                        'pennagaram_pollachi': ['Pennagaram', 'Dharmapuri', 'Salem', 'Pollachi'],
                        'pennagaram_chengam': ['Pennagaram', 'Dharmapuri', 'Harur', 'Chengam'],
                        'pennagaram_arani': ['Pennagaram', 'Dharmapuri', 'Harur', 'Arani'],
                        'pennagaram_polur': ['Pennagaram', 'Dharmapuri', 'Harur', 'Polur'],

                        // From Atur
                        'atur_palacode': ['Atur', 'Pethanaickenpalayam', 'Harur', 'Palacode'],
                        'atur_harur': ['Atur', 'Narasingapuram', 'Pethanaickenpalayam', 'Harur'],
                        'atur_pennagaram': ['Atur', 'Salem', 'Dharmapuri', 'Pennagaram'],
                        'atur_omalur': ['Atur', 'Salem', 'Omalur', 'Town Center'],
                        'atur_metur': ['Atur', 'Salem', 'Mecheri', 'Metur'],
                        'atur_shoolagiri': ['Atur', 'Salem', 'Dharmapuri', 'Shoolagiri'],
                        'atur_rayakotai': ['Atur', 'Salem', 'Dharmapuri', 'Rayakotai'],
                        'atur_pochampalli': ['Atur', 'Salem', 'Dharmapuri', 'Pochampalli'],
                        'atur_gandhipuram': ['Atur', 'Salem', 'Avinashi', 'Gandhipuram'],
                        'atur_sulur': ['Atur', 'Salem', 'Avinashi', 'Sulur'],
                        'atur_pollachi': ['Atur', 'Salem', 'Coimbatore', 'Pollachi'],
                        'atur_chengam': ['Atur', 'Harur', 'Tiruvannamalai', 'Chengam'],
                        'atur_arani': ['Atur', 'Harur', 'Tiruvannamalai', 'Arani'],
                        'atur_polur': ['Atur', 'Harur', 'Tiruvannamalai', 'Polur'],

                        // From Omalur
                        'omalur_palacode': ['Omalur', 'Dharmapuri', 'Karimangalam', 'Palacode'],
                        'omalur_harur': ['Omalur', 'Salem', 'Morappur', 'Harur'],
                        'omalur_pennagaram': ['Omalur', 'Dharmapuri', 'Pennagaram'],
                        'omalur_atur': ['Omalur', 'Salem', 'Pethanaickenpalayam', 'Atur'],
                        'omalur_metur': ['Omalur', 'Mecheri', 'Kolathur', 'Metur'],
                        'omalur_shoolagiri': ['Omalur', 'Dharmapuri', 'Rayakotai', 'Shoolagiri'],
                        'omalur_rayakotai': ['Omalur', 'Dharmapuri', 'Panchapalli', 'Rayakotai'],
                        'omalur_pochampalli': ['Omalur', 'Dharmapuri', 'Karimangalam', 'Pochampalli'],
                        'omalur_gandhipuram': ['Omalur', 'Salem', 'Avinashi', 'Gandhipuram'],
                        'omalur_sulur': ['Omalur', 'Salem', 'Avinashi', 'Sulur'],
                        'omalur_pollachi': ['Omalur', 'Salem', 'Coimbatore', 'Pollachi'],
                        'omalur_chengam': ['Omalur', 'Salem', 'Harur', 'Chengam'],
                        'omalur_arani': ['Omalur', 'Salem', 'Harur', 'Arani'],
                        'omalur_polur': ['Omalur', 'Salem', 'Harur', 'Polur'],

                        // From Metur
                        'metur_palacode': ['Metur', 'Kolathur', 'Pennagaram', 'Palacode'],
                        'metur_harur': ['Metur', 'Pennagaram', 'Dharmapuri', 'Harur'],
                        'metur_pennagaram': ['Metur', 'Kolathur', 'Pennagaram'],
                        'metur_atur': ['Metur', 'Mecheri', 'Salem', 'Atur'],
                        'metur_omalur': ['Metur', 'Kolathur', 'Mecheri', 'Omalur'],
                        'metur_shoolagiri': ['Metur', 'Pennagaram', 'Dharmapuri', 'Shoolagiri'],
                        'metur_rayakotai': ['Metur', 'Pennagaram', 'Dharmapuri', 'Rayakotai'],
                        'metur_pochampalli': ['Metur', 'Pennagaram', 'Dharmapuri', 'Pochampalli'],
                        'metur_gandhipuram': ['Metur', 'Salem', 'Avinashi', 'Gandhipuram'],
                        'metur_sulur': ['Metur', 'Salem', 'Avinashi', 'Sulur'],
                        'metur_pollachi': ['Metur', 'Salem', 'Coimbatore', 'Pollachi'],
                        'metur_chengam': ['Metur', 'Pennagaram', 'Harur', 'Chengam'],
                        'metur_arani': ['Metur', 'Pennagaram', 'Harur', 'Arani'],
                        'metur_polur': ['Metur', 'Pennagaram', 'Harur', 'Polur'],

                        // From Shoolagiri
                        'shoolagiri_palacode': ['Shoolagiri', 'Rayakotai', 'Panchapalli', 'Palacode'],
                        'shoolagiri_harur': ['Shoolagiri', 'Rayakotai', 'Dharmapuri', 'Harur'],
                        'shoolagiri_pennagaram': ['Shoolagiri', 'Rayakotai', 'Dharmapuri', 'Pennagaram'],
                        'shoolagiri_atur': ['Shoolagiri', 'Dharmapuri', 'Salem', 'Atur'],
                        'shoolagiri_omalur': ['Shoolagiri', 'Rayakotai', 'Dharmapuri', 'Omalur'],
                        'shoolagiri_metur': ['Shoolagiri', 'Rayakotai', 'Dharmapuri', 'Metur'],
                        'shoolagiri_rayakotai': ['Shoolagiri', 'Hosur', 'Mathigiri', 'Rayakotai'],
                        'shoolagiri_pochampalli': ['Shoolagiri', 'Rayakotai', 'Dharmapuri', 'Pochampalli'],
                        'shoolagiri_gandhipuram': ['Shoolagiri', 'Hosur', 'Salem', 'Gandhipuram'],

                        // Others and custom combos
                        'sulur_gandhipuram': ['Sulur', 'Pappampatti pirivi', 'Ondipudhur', 'Singanallur', 'Gandhipuram'],
                        'pollachi_sulur': ['Pollachi', 'Kinathukadavu', 'Malumichampatti', 'Eachanari', 'Sulur']
                    };
                    const liveTrip = trips.find(t => t.id === selectedTrip.id) || trips.find(t => t.from === selectedTrip.from && t.to === selectedTrip.to) || selectedTrip;
                    const fromLow = selectedTrip.from.toLowerCase();
                    const toLow = selectedTrip.to.toLowerCase();
                    const key1 = `${fromLow}_${toLow}`;
                    const key2 = `${toLow}_${fromLow}`;

                    let stops = [selectedTrip.from, 'Intermediate 1', 'Intermediate 2', selectedTrip.to];

                    if (routeStopsMap[key1]) {
                        stops = routeStopsMap[key1];
                    } else if (routeStopsMap[key2]) {
                        stops = [...routeStopsMap[key2]].reverse();
                    }

                    return (
                        <div style={{
                            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10
                        }} onClick={() => setSelectedTrip(null)}>
                            <div style={{
                                width: '100%', maxWidth: '350px', display: 'flex', flexDirection: 'column',
                                alignItems: 'center', background: '#e0e0e0', padding: '40px 20px',
                                borderRadius: '30px', position: 'relative', boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                            }} onClick={e => e.stopPropagation()}>
                                <button
                                    onClick={() => setSelectedTrip(null)}
                                    style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', fontSize: '1.2rem', fontWeight: 'bold', cursor: 'pointer', color: '#000' }}
                                >
                                    ✕
                                </button>
                                <div style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    {/* Background Line */}
                                    <div style={{
                                        position: 'absolute',
                                        top: 0,
                                        bottom: 0,
                                        width: '4px',
                                        background: '#000',
                                        zIndex: 0
                                    }}></div>

                                    {/* Active Progress Line */}
                                    <div style={{
                                        position: 'absolute',
                                        top: 0,
                                        width: '4px',
                                        height: `${liveTrip.progress}%`,
                                        background: '#ffcc00',
                                        zIndex: 1,
                                        transition: 'height 0.2s linear'
                                    }}></div>

                                    {stops.map((stop, i) => {
                                        const stopProgressTrigger = (i / (stops.length - 1)) * 100;
                                        const isPassed = liveTrip.progress >= (stopProgressTrigger - 5);
                                        return (
                                            <React.Fragment key={i}>
                                                <div style={{
                                                    background: isPassed ? '#4caf50' : '#999',
                                                    border: '2px solid #000',
                                                    borderRadius: '20px',
                                                    padding: '10px 20px',
                                                    width: '80%',
                                                    textAlign: 'center',
                                                    fontWeight: '900',
                                                    fontSize: '1.1rem',
                                                    color: '#000',
                                                    zIndex: 2,
                                                    transition: 'background 0.3s ease'
                                                }}>
                                                    {stop.toLowerCase()}
                                                </div>
                                                {i < stops.length - 1 && (
                                                    <div style={{
                                                        width: '2px',
                                                        height: '40px',
                                                        background: 'transparent',
                                                        zIndex: 2
                                                    }}></div>
                                                )}
                                            </React.Fragment>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    );
                })()}

                {trips.map((trip, idx) => {
                    const driver = transportationVehicles.find(v => v.owner === trip.owner);
                    return (
                        <div key={idx} style={{ ...tripRowStyle, cursor: 'pointer', transition: 'transform 0.2s' }} onClick={() => setSelectedTrip(trip)} onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'} onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', minWidth: '60px' }}>
                                <img
                                    src={driver?.photo || 'https://www.nicepng.com/png/detail/933-9332131_profile-picture-default-png.png'}
                                    alt="Driver"
                                    style={{ width: '50px', height: '50px', borderRadius: '50%', border: '2px solid #ffcc00', objectFit: 'cover' }}
                                />
                            </div>

                            <div style={locationBoxStyle}>
                                {t(trip.from).toUpperCase()}
                            </div>

                            {/* Progress Line */}
                            <div style={{ flex: 1, position: 'relative', height: '6px', display: 'flex', alignItems: 'center', margin: '0 20px', borderRadius: '3px', background: 'rgba(255,255,255,0.05)' }}>
                                {/* Dotted section (Background) */}
                                <div style={{
                                    position: 'absolute', width: '100%', borderTop: '2px dashed rgba(255,255,255,0.2)'
                                }}></div>
                                {/* Solid Progress section (Foreground) */}
                                <div
                                    className={trip.progress >= 100 ? "progress-line-completed" : "progress-line-animated"}
                                    style={{
                                        position: 'absolute',
                                        width: `${Math.min(trip.progress, 100)}%`,
                                        transition: 'width 0.1s linear'
                                    }}
                                ></div>
                            </div>

                            <div style={locationBoxStyle}>
                                {t(trip.to).toUpperCase()}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    }

    function renderDriversList() {
        return (
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px', color: 'white' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: '900', color: '#ffcc00', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {t('total_truck_count')}
                </h2>
                {regionalVehicles.map((v) => (
                    <div key={v.id} style={{ ...driverRowStyle, transition: 'transform 0.2s', cursor: 'default' }} onMouseOver={(e) => e.currentTarget.style.transform = 'translateX(5px)'} onMouseOut={(e) => e.currentTarget.style.transform = 'translateX(0)'}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1 }}>
                            <img
                                src={v.photo || 'https://www.nicepng.com/png/detail/933-9332131_profile-picture-default-png.png'}
                                alt={v.owner}
                                style={{ width: '65px', height: '65px', borderRadius: '50%', border: '3px solid #ffcc00', objectFit: 'cover', background: 'rgba(255,255,255,0.1)' }}
                                onError={(e) => { e.target.src = 'https://www.nicepng.com/png/detail/933-9332131_profile-picture-default-png.png'; }}
                            />
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontWeight: '900', fontSize: '1.2rem', color: '#ffcc00' }}>{v.owner.toUpperCase()}</span>
                                <span style={{ opacity: 0.8, fontSize: '0.9rem' }}>{v.name} | {v.type}</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px' }}>
                            <span style={{ fontWeight: '800', fontSize: '1rem' }}>{t(v.district).toUpperCase()}</span>
                            <span style={{ color: busyVehicles.has(v.owner) ? '#e67e22' : '#2ecc71', fontWeight: '900', fontSize: '0.9rem' }}>
                                {busyVehicles.has(v.owner) ? t('Busy').toUpperCase() : t('Available').toUpperCase()}
                            </span>
                            <span style={{ fontSize: '0.9rem', opacity: 0.9 }}>{v.contact}</span>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (view === 'drivers') {
        return (
            <div style={containerStyle}>
                <div style={{ width: '100%', maxWidth: '900px' }}>
                    <button onClick={() => setView('summary')} style={backBtnStyle}>{t('back') === 'BACK' ? '←' : '←'}</button>
                </div>
                {renderDriversList()}
            </div>
        );
    }

    return (
        <div id="admin-transport-dashboard" style={containerStyle}>
            <div style={barStyle} onClick={() => setView('drivers')}>
                {t('total_truck_count')}: {totalCount}
            </div>

            <div style={{ ...barStyle, cursor: 'default' }}>
                {t('availability')}: {availableCount}
            </div>

            <div style={barStyle} onClick={() => setView('traveling')}>
                {t('traveling')}: {busyCount}
            </div>
        </div>
    );
}
