import React, { useMemo } from 'react';

export default function BookingForm({
    selectedHub, bookingData, setBookingData,
    hubCapacityInfo, capacityLoading,
    selectedItem, manualProduct, quantity, storingDays, cultivationDate, selectedDistrict,
    selectedCategory, storingUnit,
    bookingFeedback, bookingLoading,
    onConfirm, onCancel
}) {
    const ratePerHour = selectedCategory === 'fruits' ? 10 : 4;
    const duration = parseInt(storingDays || 0);
    const totalAmount = storingUnit === 'days'
        ? quantity * duration * 24 * ratePerHour
        : quantity * duration * ratePerHour;
    const productName = selectedItem === 'Other' ? manualProduct : selectedItem;

    const [showQRCode, setShowQRCode] = React.useState(false);
    const slotNumber = useMemo(() => Math.floor(Math.random() * 20) + 1, []);

    const rowStyle = {
        width: '100%',
        padding: '18px',
        background: '#a0a0a0', // Greyish bar like the image
        borderRadius: '30px',
        border: '2.5px solid #000',
        textAlign: 'center',
        color: '#000',
        fontWeight: '900',
        fontSize: '1.4rem',
        marginBottom: '10px'
    };

    const inputRowStyle = {
        ...rowStyle,
        background: '#fff', // White for inputs
        textAlign: 'left',
        paddingLeft: '25px',
        outline: 'none',
        fontSize: '1.1rem'
    };

    const payBtnStyle = (method) => ({
        flex: 1,
        padding: '15px',
        background: bookingData.paymentMethod === method ? '#ffcc00' : '#a0a0a0',
        borderRadius: '15px',
        border: '2.5px solid #000',
        fontWeight: '900',
        fontSize: '1rem',
        cursor: 'pointer',
        textTransform: 'uppercase'
    });

    if (showQRCode) {
        return (
            <div style={{
                position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                background: 'rgba(0,0,0,0.7)', zIndex: 1000,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '20px'
            }}>
                <div style={{
                    background: '#fff',
                    borderRadius: '40px',
                    padding: '40px',
                    width: '100%',
                    maxWidth: '400px',
                    border: '3px solid #000',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                    textAlign: 'center'
                }}>
                    <div style={{ marginBottom: '30px' }}>
                        <img
                            src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=KULIRKOODAM-PAYMENT"
                            alt="Payment QR Code"
                            style={{ width: '250px', height: '250px', border: '5px solid #000', borderRadius: '15px' }}
                        />
                    </div>

                    {/* Show feedback here too so users know why it failed */}
                    {bookingFeedback.msg && (
                        <div style={{
                            color: bookingFeedback.type === 'error' ? '#ff3333' : '#2ecc71',
                            fontWeight: '900',
                            marginBottom: '15px',
                            background: '#f8f8f8',
                            padding: '10px',
                            borderRadius: '10px',
                            border: '1px solid currentColor'
                        }}>
                            {bookingFeedback.msg}
                        </div>
                    )}

                    <button
                        onClick={() => onConfirm(`V${slotNumber}`)}
                        disabled={bookingLoading}
                        style={{
                            width: '100%',
                            padding: '20px',
                            borderRadius: '30px',
                            background: '#fff',
                            color: '#000',
                            border: '3.5px solid #000',
                            fontWeight: '900',
                            fontSize: '1.4rem',
                            cursor: 'pointer',
                            textTransform: 'uppercase'
                        }}
                    >
                        {bookingLoading ? '...' : 'VIEW RECEIPT'}
                    </button>
                    <button
                        onClick={() => setShowQRCode(false)}
                        style={{
                            marginTop: '15px',
                            background: 'none',
                            border: 'none',
                            textDecoration: 'underline',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                        }}
                    >
                        Back to Details
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            background: 'rgba(0,0,0,0.7)', zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px'
        }}>
            <div style={{
                background: '#fff',
                borderRadius: '40px',
                padding: '40px',
                width: '100%',
                maxWidth: '480px',
                border: '3px solid #000',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
            }}>
                {/* Title Bar */}
                <div style={{ ...rowStyle, background: '#a0a0a0' }}>
                    BOOKING
                </div>

                <div style={{ width: '100%', marginTop: '10px' }}>
                    {/* Farmer Details (Locked Display Match Header Color) */}
                    <div style={{ ...rowStyle, background: '#a0a0a0', textAlign: 'left', paddingLeft: '25px', fontSize: '1.2rem' }}>
                        {bookingData.farmerName?.toUpperCase() || 'FARMER NAME'}
                    </div>
                    <div style={{ ...rowStyle, background: '#a0a0a0', textAlign: 'left', paddingLeft: '25px', fontSize: '1.2rem' }}>
                        {bookingData.farmerMobile || 'CONTACT NUMBER'}
                    </div>

                    {/* Branch Name (Display) */}
                    <div style={rowStyle}>
                        BRANCH: {selectedHub.replace(' Hub', '').toUpperCase()}
                    </div>

                    {/* Product Info (Display) */}
                    <div style={{ ...rowStyle, display: 'flex', justifyContent: 'space-between', padding: '18px 25px' }}>
                        <span>PRODUCT:</span>
                        <span>{productName?.toUpperCase() || 'N/A'}</span>
                    </div>

                    <div style={{ ...rowStyle, display: 'flex', justifyContent: 'space-between', padding: '18px 25px' }}>
                        <span>QUANTITY:</span>
                        <span>{quantity} KG</span>
                    </div>


                    <div style={{ ...rowStyle, display: 'flex', justifyContent: 'space-between', padding: '18px 25px' }}>
                        <span>TOTAL AMOUNT:</span>
                        <span style={{ color: '#ffcc00' }}>₹ {totalAmount}</span>
                    </div>
                </div>

                {/* Feedback */}
                {bookingFeedback.msg && (
                    <div style={{ color: bookingFeedback.type === 'error' ? 'red' : 'green', fontWeight: 'bold', marginBottom: '10px', textAlign: 'center' }}>
                        {bookingFeedback.msg}
                    </div>
                )}

                {/* Payment Option Buttons */}
                <div style={{ display: 'flex', gap: '15px', width: '100%', marginTop: '10px' }}>
                    <button
                        style={payBtnStyle('online')}
                        onClick={() => {
                            setBookingData({ ...bookingData, paymentMethod: 'online' });
                            setShowQRCode(true);
                        }}
                    >
                        ONLINE PAY
                    </button>
                    <button
                        style={payBtnStyle('offline')}
                        onClick={() => {
                            setBookingData({ ...bookingData, paymentMethod: 'offline' });
                            onConfirm(`V${slotNumber}`);
                        }}
                    >
                        OFFLINE PAY
                    </button>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '10px', width: '100%', marginTop: '20px' }}>
                    <button
                        onClick={onCancel}
                        style={{ flex: 1, padding: '15px', borderRadius: '15px', background: '#eee', border: '2px solid #000', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                        CANCEL
                    </button>
                    <button
                        onClick={() => {
                            if (bookingData.paymentMethod === 'online') {
                                setShowQRCode(true);
                            } else {
                                onConfirm(`V${slotNumber}`);
                            }
                        }}
                        disabled={bookingLoading}
                        style={{ flex: 2, padding: '15px', borderRadius: '15px', background: '#000', color: '#ffcc00', border: '2px solid #ffcc00', fontWeight: '900', fontSize: '1.2rem', cursor: 'pointer' }}
                    >
                        {bookingLoading ? '...' : 'CONFIRM'}
                    </button>
                </div>
            </div>
        </div>
    );
}
