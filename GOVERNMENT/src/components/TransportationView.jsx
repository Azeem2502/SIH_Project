import React from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { districtProducts, transportationVehicles, transportDistances } from '../data/constants';

export default function TransportationView({
    t,
    selectedDistrict, setSelectedDistrict,
    selectedCategory, setSelectedCategory,
    selectedItem, setSelectedItem,
    manualProduct, setManualProduct,
    quantity, setQuantity,
    startPlace, setStartPlace,
    endPlace, setEndPlace,
    date, setDate,
    showTransportResults, setShowTransportResults,
    onSearch,
    signupData,
    // Lifted State Props
    selectedVehicle, setSelectedVehicle,
    showBookingSummary, setShowBookingSummary,
    showPaymentQR, setShowPaymentQR,
    showFinalReceipt, setShowFinalReceipt,
    transportBookingResult, setTransportBookingResult
}) {
    const labelStyle = {
        display: 'block',
        color: '#fff',
        marginBottom: '10px',
        fontSize: '0.9rem',
        fontWeight: '900',
        textAlign: 'center',
        textTransform: 'uppercase',
        letterSpacing: '1px'
    };

    const boxStyle = {
        width: '100%',
        background: '#fff',
        border: '2px solid #000',
        borderRadius: '15px',
        padding: '15px',
        textAlign: 'center',
        fontWeight: '900',
        fontSize: '1.2rem',
        color: '#000',
        textTransform: 'uppercase',
        outline: 'none',
        cursor: 'pointer',
        appearance: 'none'
    };

    const itemContainerStyle = {
        flex: '1 1 200px',
        minWidth: '200px'
    };

    const containerStyle = {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '25px',
        justifyContent: 'center',
        width: '100%',
        padding: '20px'
    };

    const resultRowStyle = {
        width: '100%',
        background: '#fff',
        border: '2px solid #000',
        borderRadius: '25px',
        padding: '10px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '15px',
        gap: '20px'
    };

    const circleStyle = {
        width: '50px',
        height: '50px',
        background: '#aaa',
        borderRadius: '50%',
        border: '2px solid #000',
        flexShrink: 0
    };

    const detailsBtnStyle = {
        background: '#aaa',
        color: '#000',
        border: '2px solid #000',
        borderRadius: '20px',
        padding: '5px 20px',
        fontWeight: 'bold',
        cursor: 'pointer',
        fontSize: '0.9rem'
    };

    const receiptRef = React.useRef(null);

    const handleDownloadPDF = async () => {
        if (!receiptRef.current) return;
        const canvas = await html2canvas(receiptRef.current, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`receipt_${signupData?.name || 'customer'}.pdf`);
    };

    const foundDistance = React.useMemo(() => {
        if (!startPlace || !endPlace) return null;

        // Find matching start place (case-insensitive)
        const startKey = Object.keys(transportDistances).find(
            k => k.toLowerCase() === startPlace.trim().toLowerCase()
        );

        if (startKey) {
            const destMap = transportDistances[startKey];
            // Find matching end place (case-insensitive)
            const endKey = Object.keys(destMap).find(
                k => k.toLowerCase() === endPlace.trim().toLowerCase()
            );
            if (endKey) return destMap[endKey];
        }
        return null;
    }, [startPlace, endPlace]);

    const distanceNum = React.useMemo(() => {
        if (!foundDistance) return 0;
        // Extract first numeric sequence from distance string (e.g., "19 km" -> 19)
        const match = foundDistance.match(/(\d+)/);
        return match ? parseInt(match[1]) : 0;
    }, [foundDistance]);

    const detailCardStyle = {
        background: '#fff',
        border: '3px solid #000',
        borderRadius: '25px',
        padding: '25px 20px',
        width: '300px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        margin: '0 auto',
        position: 'relative'
    };

    const summaryItemStyle = {
        background: '#aaa',
        border: '2px solid #000',
        borderRadius: '15px',
        width: '100%',
        padding: '5px',
        textAlign: 'center',
        fontSize: '1rem',
        fontWeight: '900',
        color: '#000',
        textTransform: 'capitalize'
    };

    const detailAvatarStyle = {
        width: '90px',
        height: '90px',
        background: '#aaa',
        borderRadius: '50%',
        border: '3px solid #000',
        marginBottom: '10px',
        overflow: 'hidden'
    };

    const detailItemStyle = {
        fontWeight: '800',
        fontSize: '1.3rem',
        color: '#000',
        width: '100%',
        textAlign: 'left',
        marginLeft: '30px'
    };

    const bookBtnStyle = {
        background: '#fff',
        border: '2px solid #000',
        borderRadius: '25px',
        padding: '6px 30px',
        fontWeight: '900',
        fontSize: '1rem',
        cursor: 'pointer',
        marginTop: '10px',
        textTransform: 'capitalize'
    };

    const filteredVehicles = React.useMemo(() => {
        const districtList = transportationVehicles.filter(v => v.district === selectedDistrict);
        const qtyNum = parseFloat(quantity) || 0;

        // Define Group A: Reserved only for Trucks (>= 50 KG)
        const availableOnes = districtList.filter(v => v.available === 'Available');
        const truckGroup = availableOnes.slice(0, 2);
        const truckIds = truckGroup.map(v => v.id);

        // Define Group B: Reserved only for Mini Trucks (< 50 KG)
        // Everything that is NOT in the truck group
        const miniTruckGroup = districtList.filter(v => !truckIds.includes(v.id));

        if (qtyNum >= 50) {
            return truckGroup;
        } else {
            // Show up to 3 different profiles for Mini Truck category
            return miniTruckGroup.slice(0, 3);
        }
    }, [quantity, selectedDistrict]);

    const qtyVal = parseFloat(quantity) || 0;
    const ratePerKg = selectedCategory === 'fruits' ? 8 : 5;
    const ratePerKm = 5;
    const amount = (qtyVal * ratePerKg) + (distanceNum * ratePerKm);
    const currentBooking = transportBookingResult?.booking || selectedVehicle;

    if (showFinalReceipt && currentBooking) {
        const displayVehicle = transportBookingResult?.booking || selectedVehicle;

        return (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0' }}>
                <button
                    onClick={() => setShowFinalReceipt(false)}
                    style={{
                        ...detailsBtnStyle,
                        background: '#fff',
                        borderRadius: '30px',
                        padding: '6px 25px',
                        fontSize: '0.9rem',
                        fontWeight: '900',
                        marginBottom: '10px',
                        alignSelf: 'flex-start',
                        marginLeft: '20px',
                        textTransform: 'uppercase'
                    }}
                >
                    ← {t('back')}
                </button>

                <div
                    ref={receiptRef}
                    style={{
                        background: '#fff',
                        border: '3px solid #000',
                        borderRadius: '35px',
                        padding: '15px 15px',
                        width: '220px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        gap: '8px',
                        color: '#000',
                        boxShadow: '0 8px 15px rgba(0,0,0,0.12)',
                        position: 'relative'
                    }}>
                    <div style={{
                        width: '100%',
                        border: '2px solid #000',
                        borderRadius: '20px',
                        padding: '4px',
                        textAlign: 'center',
                        fontWeight: '900',
                        fontSize: '0.9rem',
                        marginBottom: '4px'
                    }}>
                        {t('recipt')}
                    </div>

                    <div style={{ fontWeight: '800', fontSize: '0.8rem' }}>{signupData?.name || 'Customer Name'}</div>
                    <div style={{ fontWeight: '800', fontSize: '0.8rem' }}>{signupData?.mobile || '9988776655'}</div>
                    <div style={{ fontWeight: '800', fontSize: '0.8rem' }}>{(displayVehicle.owner || displayVehicle.vehicleOwner).toUpperCase()}</div>
                    <div style={{ fontWeight: '800', fontSize: '0.8rem' }}>{displayVehicle.product || (selectedItem === 'Other' ? manualProduct : selectedItem)}</div>
                    <div style={{ fontWeight: '800', fontSize: '0.8rem' }}>{displayVehicle.quantity || quantity} KG</div>
                    <div style={{ fontWeight: '800', fontSize: '0.8rem' }}>{displayVehicle.startPlace || startPlace} - {displayVehicle.endPlace || endPlace}</div>
                    <div style={{ fontWeight: '800', fontSize: '0.8rem' }}>{foundDistance || '0 km'}</div>
                    <div style={{ fontWeight: '800', fontSize: '1.1rem', marginTop: '4px' }}>₹ {displayVehicle.amount || amount}</div>

                    <button
                        style={{
                            alignSelf: 'flex-end',
                            background: '#fff',
                            border: '2px solid #000',
                            borderRadius: '25px',
                            padding: '6px 20px',
                            fontWeight: '900',
                            fontSize: '0.9rem',
                            cursor: 'pointer',
                            marginTop: '5px'
                        }}
                        onClick={handleDownloadPDF}
                    >
                        {t('download')}
                    </button>
                </div>
            </div>
        );
    }

    if (showPaymentQR) {
        return (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0', position: 'relative' }}>
                <button
                    onClick={() => setShowPaymentQR(false)}
                    style={{
                        ...detailsBtnStyle,
                        background: '#fff',
                        borderRadius: '30px',
                        padding: '8px 30px',
                        fontSize: '1rem',
                        fontWeight: '900',
                        marginBottom: '15px',
                        alignSelf: 'flex-start',
                        marginLeft: '30px',
                        textTransform: 'uppercase'
                    }}
                >
                    ← {t('back')}
                </button>

                <div style={{
                    background: '#fff',
                    border: '3px solid #000',
                    borderRadius: '40px',
                    padding: '30px 25px',
                    width: '260px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '30px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.15)'
                }}>
                    <div style={{
                        width: '160px',
                        height: '160px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <img
                            src="https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg"
                            alt="Payment QR Code"
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                    </div>

                    <button
                        style={{
                            background: '#fff',
                            border: '2px solid #000',
                            borderRadius: '30px',
                            width: '100%',
                            padding: '12px',
                            fontSize: '1.2rem',
                            fontWeight: '900',
                            cursor: 'pointer',
                            color: '#000',
                            textAlign: 'center'
                        }}
                        onClick={async () => {
                            const qtyVal = parseFloat(quantity) || 0;
                            const ratePerKg = selectedCategory === 'fruits' ? 8 : 5;
                            const ratePerKm = 5;
                            const amount = (qtyVal * ratePerKg) + (distanceNum * ratePerKm);

                            const payload = {
                                farmerName: signupData?.name || 'Unknown',
                                farmerMobile: signupData?.mobile || 'N/A',
                                district: selectedDistrict,
                                startPlace,
                                endPlace,
                                product: selectedItem === 'Other' ? manualProduct : selectedItem,
                                quantity: qtyVal,
                                vehicleOwner: selectedVehicle.owner,
                                vehicleContact: selectedVehicle.contact,
                                vehicleType: qtyVal >= 50 ? 'TRUCK' : 'MINI TRUCK',
                                amount: amount
                            };

                            try {
                                const res = await fetch('http://localhost:5000/api/confirm-transport-booking', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify(payload)
                                });
                                const data = await res.json();
                                if (data.success) {
                                    setTransportBookingResult(data);
                                    setShowFinalReceipt(true);
                                } else {
                                    alert('Failed to save transport booking.');
                                }
                            } catch (err) {
                                console.error('Booking error:', err);
                                // Fallback to show receipt even if server is down (Demo mode)
                                const demoResult = {
                                    success: true,
                                    booking: {
                                        ...payload,
                                        bookingId: `TR-DEMO-${Date.now().toString(36).toUpperCase()}`
                                    }
                                };
                                setTransportBookingResult(demoResult);
                                setShowFinalReceipt(true);
                            }
                        }}
                    >
                        {t('recipt')}
                    </button>
                </div>
            </div>
        );
    }


    if (showBookingSummary && selectedVehicle) {
        const qtyVal = parseFloat(quantity) || 0;
        const displayType = qtyVal >= 50 ? 'TRUCK' : 'MINI TRUCK';

        // Amount Calculation:
        // Vegetables/Others: (Qty * 5) + (Distance * 5)
        // Fruits: (Qty * 8) + (Distance * 5)
        const ratePerKg = selectedCategory === 'fruits' ? 8 : 5;
        const ratePerKm = 5;
        const amount = (qtyVal * ratePerKg) + (distanceNum * ratePerKm);

        return (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px' }}>
                <button
                    onClick={() => setShowBookingSummary(false)}
                    style={{ ...detailsBtnStyle, marginBottom: '5px', background: '#fff', alignSelf: 'flex-start', transform: 'translateY(-20px)' }}
                >
                    ← {t('back').toUpperCase()}
                </button>

                <div style={{ ...detailCardStyle, width: '260px', gap: '6px', padding: '15px', marginTop: '-40px' }}>
                    <div style={{ ...summaryItemStyle, fontSize: '1.2rem', padding: '8px' }}>{t('booking_summary')}</div>
                    <div style={summaryItemStyle}>{selectedVehicle.district}</div>
                    <div style={summaryItemStyle}>{selectedItem === 'Other' ? manualProduct : selectedItem}</div>
                    <div style={summaryItemStyle}>{quantity} KG</div>
                    <div style={summaryItemStyle}>{displayType}</div>
                    <div style={summaryItemStyle}>{startPlace || 'Start'}</div>
                    <div style={summaryItemStyle}>{endPlace || 'End'}</div>
                    {foundDistance && <div style={{ ...summaryItemStyle, backgroundColor: '#fff', fontSize: '0.8rem' }}>{foundDistance}</div>}
                    <div style={summaryItemStyle}>₹ {amount}</div>

                    <button
                        style={{ ...bookBtnStyle, background: '#aaa', marginTop: '5px' }}
                        onClick={() => setShowPaymentQR(true)}
                    >
                        {t('online_pay')}
                    </button>
                </div>
            </div>
        );
    }


    if (selectedVehicle) {
        const qtyVal = parseFloat(quantity) || 0;
        const displayType = qtyVal >= 50 ? 'TRUCK' : 'MINI TRUCK';

        return (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px' }}>
                <button
                    onClick={() => setSelectedVehicle(null)}
                    style={{ ...detailsBtnStyle, marginBottom: '20px', background: '#fff', alignSelf: 'flex-start' }}
                >
                    ← {t('back').toUpperCase()}
                </button>

                <div style={detailCardStyle}>
                    <div style={detailAvatarStyle}>
                        <img
                            src={selectedVehicle.photo}
                            alt={selectedVehicle.owner}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    </div>

                    <div style={detailItemStyle}>{selectedVehicle.owner.toUpperCase()}</div>
                    <div style={detailItemStyle}>{selectedVehicle.contact}</div>
                    <div style={detailItemStyle}>{displayType}</div>
                    <div style={detailItemStyle}>{selectedVehicle.district.toUpperCase()}</div>

                    <button style={bookBtnStyle} onClick={() => setShowBookingSummary(true)}>
                        {t('book_slot')}
                    </button>
                </div>
            </div>
        );
    }

    if (showTransportResults) {
        return (
            <div style={{ width: '100%', maxWidth: '900px', padding: '20px' }}>
                <button
                    onClick={() => setShowTransportResults(false)}
                    style={{ ...detailsBtnStyle, marginBottom: '20px', background: '#fff' }}
                >
                    ← {t('back').toUpperCase()}
                </button>
                {filteredVehicles.map(v => {
                    const qtyVal = parseFloat(quantity) || 0;
                    const displayType = qtyVal >= 50 ? 'TRUCK' : 'MINI TRUCK';

                    return (
                        <div key={v.id} style={resultRowStyle}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 2 }}>
                                <div style={circleStyle}>
                                    <img
                                        src={v.photo}
                                        alt={v.owner}
                                        style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                                    />
                                </div>
                                <div style={{ fontWeight: '900', fontSize: '1.2rem', color: '#000' }}>{v.owner.toUpperCase()}</div>
                            </div>

                            <div style={{ fontWeight: '900', fontSize: '1rem', color: v.available === 'Available' ? '#2e7d32' : '#c62828', flex: 1, textAlign: 'center' }}>
                                {v.available.toUpperCase()}
                            </div>

                            <div style={{ flex: 1.5, display: 'flex', justifyContent: 'center' }}>
                                <div style={{ fontWeight: '800', fontSize: '1rem', background: '#eee', padding: '5px 15px', borderRadius: '10px', border: '1px solid #000', color: '#000' }}>
                                    {displayType}
                                </div>
                            </div>

                            <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
                                <button
                                    style={{
                                        ...detailsBtnStyle,
                                        opacity: v.available === 'Available' ? 1 : 0.5,
                                        cursor: v.available === 'Available' ? 'pointer' : 'not-allowed'
                                    }}
                                    onClick={() => {
                                        if (v.available === 'Available') {
                                            setSelectedVehicle(v);
                                        }
                                    }}
                                >
                                    {t('details').toUpperCase()}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    }

    return (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '30px' }}>
            <div style={containerStyle}>
                {/* DISTRICTS */}
                <div style={itemContainerStyle}>
                    <label style={labelStyle}>{t('districts')}</label>
                    <select
                        style={boxStyle}
                        value={selectedDistrict}
                        onChange={(e) => setSelectedDistrict(e.target.value)}
                    >
                        {Object.keys(districtProducts).map(d => (
                            <option key={d} value={d}>{t(d).toUpperCase()}</option>
                        ))}
                    </select>
                </div>

                {/* CATEGORY */}
                <div style={itemContainerStyle}>
                    <label style={labelStyle}>{t('category')}</label>
                    <select
                        style={boxStyle}
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                        <option value="vegetables">{t('vegetables').toUpperCase()}</option>
                        <option value="fruits">{t('fruits').toUpperCase()}</option>
                    </select>
                </div>

                {/* SELECT ITEM */}
                <div style={{ ...itemContainerStyle, position: 'relative' }}>
                    <label style={labelStyle}>{t('select_item')}</label>
                    {selectedItem === 'Other' ? (
                        <div style={{ position: 'relative' }}>
                            <input
                                type="text"
                                placeholder={t('type_product_name').toUpperCase()}
                                style={{ ...boxStyle, paddingRight: '45px' }}
                                value={manualProduct}
                                onChange={(e) => setManualProduct(e.target.value)}
                                autoFocus
                            />
                            <button
                                onClick={() => {
                                    setSelectedItem(districtProducts[selectedDistrict][selectedCategory][0] || '');
                                    setManualProduct('');
                                }}
                                style={{
                                    position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                                    background: '#000', color: '#fff', border: 'none', borderRadius: '50%',
                                    width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer', fontSize: '14px', fontWeight: 'bold'
                                }}
                            >
                                ✕
                            </button>
                        </div>
                    ) : (
                        <select
                            style={boxStyle}
                            value={selectedItem}
                            onChange={(e) => {
                                setSelectedItem(e.target.value);
                                if (e.target.value !== 'Other') setManualProduct('');
                            }}
                        >
                            {districtProducts[selectedDistrict][selectedCategory]?.map(p => (
                                <option key={p} value={p}>{t(p).toUpperCase()}</option>
                            ))}
                        </select>
                    )}
                </div>

                {/* QUANTITY */}
                <div style={itemContainerStyle}>
                    <label style={labelStyle}>{t('quantity')}</label>
                    <input
                        type="number"
                        placeholder="5 - 5000"
                        min="5"
                        max="5000"
                        style={boxStyle}
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                    />
                </div>

                {/* Start place */}
                <div style={itemContainerStyle}>
                    <label style={labelStyle}>{t('start_place')}</label>
                    <input
                        type="text"
                        placeholder={t('location').toUpperCase()}
                        style={boxStyle}
                        value={startPlace}
                        onChange={(e) => setStartPlace(e.target.value)}
                    />
                </div>

                {/* End Place */}
                <div style={itemContainerStyle}>
                    <label style={labelStyle}>{t('end_place')}</label>
                    <input
                        type="text"
                        placeholder={t('location').toUpperCase()}
                        style={boxStyle}
                        value={endPlace}
                        onChange={(e) => setEndPlace(e.target.value)}
                    />
                    {foundDistance && (
                        <div style={{
                            marginTop: '10px',
                            color: '#fff',
                            fontWeight: 'bold',
                            fontSize: '0.9rem',
                            background: 'rgba(0,0,0,0.5)',
                            padding: '8px',
                            borderRadius: '10px',
                            textAlign: 'center',
                            border: '1px solid #fff'
                        }}>
                            {foundDistance}
                        </div>
                    )}
                </div>

                {/* DATE */}
                <div style={itemContainerStyle}>
                    <label style={labelStyle}>{t('date')}</label>
                    <input
                        type="date"
                        style={boxStyle}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </div>

            </div>

            {/* SEARCH */}
            <button
                style={{
                    ...boxStyle,
                    width: 'auto',
                    padding: '15px 80px',
                    background: '#fff',
                    cursor: 'pointer',
                    fontSize: '1.4rem',
                    transition: 'all 0.2s',
                    marginTop: '10px'
                }}
                onClick={() => {
                    const qty = parseFloat(quantity);
                    if (qty < 5 || qty > 5000) {
                        alert("Please enter quantity between 5 KG and 5000 KG (5 Ton)");
                        return;
                    }
                    onSearch();
                }}
                onMouseDown={e => e.currentTarget.style.transform = 'scale(0.95)'}
                onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
            >
                {t('search').toUpperCase()}
            </button>
        </div>
    );
}
