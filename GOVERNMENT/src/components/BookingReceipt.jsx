// BookingReceipt.jsx — Match the user's clean "Receipt" template with actual download logic
import React from 'react';

export default function BookingReceipt({ bookingResult, onBack }) {
    const { booking } = bookingResult;

    const containerStyle = {
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
        background: 'rgba(0,0,0,0.5)', zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px'
    };

    const cardStyle = {
        background: '#fff',
        borderRadius: '35px',
        padding: '40px',
        width: '100%',
        maxWidth: '420px',
        border: '3px solid #000',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
        position: 'relative'
    };

    const headerBarStyle = {
        width: '80%',
        margin: '0 auto 40px',
        padding: '12px',
        borderRadius: '25px',
        border: '2.5px solid #000',
        textAlign: 'center',
        fontWeight: '900',
        fontSize: '1.4rem',
        textTransform: 'uppercase',
        color: '#000'
    };

    const rowStyle = {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '15px',
        fontSize: '1.2rem',
        fontWeight: '800'
    };

    const labelStyle = { color: '#000' };
    const valueStyle = { color: '#000', textAlign: 'right', flex: 1, paddingLeft: '20px' };

    const downloadBtnStyle = {
        alignSelf: 'flex-end',
        marginTop: '20px',
        padding: '10px 25px',
        borderRadius: '20px',
        border: '2.5px solid #000',
        background: '#fff',
        color: '#000',
        fontWeight: '900',
        fontSize: '1.1rem',
        cursor: 'pointer'
    };

    const closeBtnStyle = {
        position: 'absolute',
        top: '20px',
        right: '25px',
        fontSize: '1.5rem',
        fontWeight: 'bold',
        cursor: 'pointer',
        border: 'none',
        background: 'none'
    };

    const handleDownload = () => {
        const content = `
---------------------------
      RECEIPT
---------------------------
Name     : ${booking.farmerName}
Contact  : ${booking.farmerMobile}
Product  : ${booking.product}
Quantity : ${booking.quantity} KG
Slot no  : ${booking.slotNumber}
Amount   : ₹ ${booking.totalAmount}
Payment  : ${booking.paymentMethod.toUpperCase()}
---------------------------
ID       : ${booking.bookingId || 'N/A'}
Date     : ${new Date().toLocaleString()}
Thank you for using KulirKoodam!
---------------------------
        `;
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `KulirKoodam_Receipt_${booking.bookingId || 'temp'}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div style={containerStyle}>
            <div style={cardStyle}>
                <button style={closeBtnStyle} onClick={onBack}>✕</button>

                <div style={headerBarStyle}>Receipt</div>

                <div style={{ width: '100%' }}>
                    <div style={rowStyle}>
                        <span style={labelStyle}>Name</span>
                        <span style={valueStyle}>{booking.farmerName}</span>
                    </div>
                    <div style={rowStyle}>
                        <span style={labelStyle}>Contact</span>
                        <span style={valueStyle}>{booking.farmerMobile}</span>
                    </div>
                    <div style={rowStyle}>
                        <span style={labelStyle}>Product</span>
                        <span style={valueStyle}>{booking.product}</span>
                    </div>
                    <div style={rowStyle}>
                        <span style={labelStyle}>Quantity</span>
                        <span style={valueStyle}>{booking.quantity} KG</span>
                    </div>
                    <div style={rowStyle}>
                        <span style={labelStyle}>Slot no</span>
                        <span style={valueStyle}>{booking.slotNumber}</span>
                    </div>
                    <div style={rowStyle}>
                        <span style={labelStyle}>Amount</span>
                        <span style={valueStyle}>₹ {booking.totalAmount}</span>
                    </div>
                    <div style={rowStyle}>
                        <span style={labelStyle}>Payment</span>
                        <span style={valueStyle}>{booking.paymentMethod.toUpperCase()}</span>
                    </div>
                </div>

                <button style={downloadBtnStyle} onClick={handleDownload}>
                    Download
                </button>
            </div>
        </div>
    );
}
