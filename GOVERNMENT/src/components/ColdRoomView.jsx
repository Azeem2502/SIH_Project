// ColdRoomView.jsx — Search form, Hub list, and Hub detail card
import { districtProducts, districtHubs, hubsDetailedData } from '../data/constants';

export default function ColdRoomView({
    t,
    selectedDistrict, setSelectedDistrict,
    selectedCategory, setSelectedCategory,
    selectedItem, setSelectedItem,
    manualProduct, setManualProduct,
    quantity, setQuantity,
    cultivationDate, setCultivationDate,
    storingDays, setStoringDays,
    storingUnit, setStoringUnit,
    showHubResults, setShowHubResults,
    selectedHub, setSelectedHub,
    feedback, setFeedback,
    onBookSlot
}) {
    const selectStyle = {
        width: '100%', padding: '12px', borderRadius: '30px',
        border: '2.5px solid #000', background: '#fff', color: '#000',
        fontWeight: '900', appearance: 'none', textAlign: 'center', fontSize: '1rem',
        textTransform: 'uppercase'
    };
    const inputStyle = {
        width: '100%', padding: '12px', borderRadius: '30px',
        border: '2.5px solid #000', background: '#fff', color: '#000',
        fontWeight: '900', textAlign: 'center', fontSize: '1rem',
        textTransform: 'uppercase'
    };
    const labelStyle = {
        display: 'block', color: '#fff', marginBottom: '8px',
        fontSize: '0.9rem', fontWeight: '900', textAlign: 'center',
        textTransform: 'uppercase'
    };

    return (
        <div style={{ width: '100%' }}>
            {!showHubResults ? (
                /* ── Search Form ── */
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center', width: '100%', padding: '20px' }}>
                    {/* District */}
                    <div style={{ flex: '1 1 250px', maxWidth: '300px' }}>
                        <label style={labelStyle}>{t('districts')}</label>
                        <select value={selectedDistrict}
                            onChange={e => {
                                const v = e.target.value;
                                setSelectedDistrict(v);
                                setSelectedCategory('vegetables');
                                setSelectedItem(districtProducts[v]['vegetables'][0]);
                                setManualProduct('');
                            }}
                            style={selectStyle}
                        >
                            {Object.keys(districtProducts).map(d => <option key={d} value={d}>{t(d)}</option>)}
                        </select>
                    </div>

                    {/* Category */}
                    <div style={{ flex: '1 1 250px', maxWidth: '300px' }}>
                        <label style={labelStyle}>{t('category')}</label>
                        <select value={selectedCategory}
                            onChange={e => {
                                const c = e.target.value;
                                setSelectedCategory(c);
                                if (districtProducts[selectedDistrict][c])
                                    setSelectedItem(districtProducts[selectedDistrict][c][0]);
                                setManualProduct('');
                            }}
                            style={selectStyle}
                        >
                            <option value="vegetables">{t('vegetables')}</option>
                            <option value="fruits">{t('fruits')}</option>
                        </select>
                    </div>

                    {/* Item */}
                    {selectedCategory && (
                        <div style={{ flex: '1 1 250px', maxWidth: '300px' }}>
                            <label style={labelStyle}>{t('select_item')}</label>
                            <select value={selectedItem}
                                onChange={e => setSelectedItem(e.target.value)}
                                style={selectStyle}
                            >
                                {districtProducts[selectedDistrict][selectedCategory].map(p =>
                                    <option key={p} value={p}>{t(p)}</option>
                                )}
                            </select>
                        </div>
                    )}

                    {/* Manual product input */}
                    {selectedItem === 'Other' && (
                        <div style={{ flex: '1 1 180px', minWidth: '180px' }}>
                            <label style={labelStyle}>{t('specify_product')}</label>
                            <input type="text" placeholder={t('type_product_name')}
                                value={manualProduct} onChange={e => setManualProduct(e.target.value)}
                                style={inputStyle}
                            />
                        </div>
                    )}

                    {/* Quantity */}
                    <div style={{ flex: '1 1 45%', minWidth: '280px', maxWidth: '500px' }}>
                        <label style={labelStyle}>{t('quantity')} (KG)</label>
                        <input type="text" placeholder={t('quantity') + ' (KG)'}
                            value={quantity} onChange={e => setQuantity(e.target.value)}
                            style={inputStyle}
                        />
                    </div>


                    {/* Cultivation Date */}
                    <div style={{ flex: '1 1 45%', minWidth: '280px', maxWidth: '500px' }}>
                        <label style={labelStyle}>{t('date_of_cultivation')}</label>
                        <input type="date"
                            value={cultivationDate} onChange={e => setCultivationDate(e.target.value)}
                            style={inputStyle}
                        />
                    </div>

                    {/* Storing Duration & Unit */}
                    <div style={{ flex: '1 1 100%', maxWidth: '825px', marginTop: '10px' }}>
                        <label style={labelStyle}>{t('storing_hours_days') || 'STORING HOURS / DAYS'}</label>
                        <div style={{ display: 'flex', gap: '5px' }}>
                            <input type="number" placeholder="0"
                                value={storingDays} onChange={e => setStoringDays(e.target.value)}
                                style={{ ...inputStyle, flex: 1 }}
                            />
                            <select
                                value={storingUnit}
                                onChange={e => setStoringUnit(e.target.value)}
                                style={{ ...selectStyle, width: '100px' }}
                            >
                                <option value="hours">{t('hours')}</option>
                                <option value="days">{t('days')}</option>
                            </select>
                        </div>
                    </div>

                    {/* Search Button */}
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '30px' }}>
                        {feedback.msg && (
                            <div className={`feedback-msg ${feedback.type}`} style={{ marginBottom: '15px', padding: '10px 20px', borderRadius: '8px' }}>
                                {feedback.msg}
                            </div>
                        )}
                        <button
                            onClick={() => {
                                const isOther = selectedItem === 'Other';
                                const itemValid = isOther ? (manualProduct && manualProduct.trim()) : !!selectedItem;
                                if (!selectedDistrict || !selectedCategory || !itemValid || !String(quantity).trim() || !cultivationDate || !String(storingDays).trim()) {
                                    setFeedback({ msg: 'Please fill all details correctly.', type: 'error' });
                                    setTimeout(() => setFeedback({ msg: '', type: '' }), 3000);
                                    return;
                                }
                                setShowHubResults(true);
                            }}
                            className="btn-submit"
                            style={{ padding: '12px 40px', borderRadius: '15px', background: '#fff', color: '#000', fontWeight: 'bold', border: '2px solid #000', cursor: 'pointer', fontSize: '1rem', textTransform: 'uppercase', boxShadow: '0 4px 15px rgba(0,0,0,0.3)' }}
                        >
                            {t('search_hub')}
                        </button>
                    </div>
                </div>
            ) : !selectedHub ? (
                /* ── Hub List ── */
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '15px', padding: '20px' }}>
                    <div style={{ width: '100%', padding: '20px', background: '#fff', borderRadius: '15px', border: '2px solid #000', textAlign: 'center', color: '#000', fontWeight: '900', fontSize: '1.5rem', letterSpacing: '2px' }}>
                        {t('available_hubs')}
                    </div>
                    {(districtHubs[selectedDistrict] || []).map((hub, i) => (
                        <div
                            key={i}
                            style={{ width: '100%', padding: '20px', background: '#fff', borderRadius: '15px', border: '2px solid #000', textAlign: 'center', color: '#000', fontWeight: '900', fontSize: '1.5rem', cursor: 'pointer', transition: 'all 0.3s' }}
                            onClick={() => setSelectedHub(hub)}
                        >
                            {t(hub)}
                        </div>
                    ))}
                </div>
            ) : (
                /* ── Hub Detail Card (Updated to Template 1 Style) ── */
                <div style={{ width: '100%', maxWidth: '540px', margin: '-30px auto 0', display: 'flex', flexDirection: 'column', gap: '12px', padding: '10px' }}>

                    {/* Header Title Bar */}
                    <div style={{ width: '100%', padding: '15px', background: '#fff', borderRadius: '15px', border: '3.5px solid #000', textAlign: 'center', color: '#000', fontWeight: '900', fontSize: '1.4rem', letterSpacing: '2px', textTransform: 'uppercase' }}>
                        {t('hub_details')}
                    </div>

                    {/* Owner Photo */}
                    <div style={{ alignSelf: 'center', width: '120px', height: '120px', borderRadius: '50%', background: '#fff', margin: '5px 0 10px', border: '4px solid #ffcc00', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
                        <img
                            src={hubsDetailedData[selectedHub]?.photo || 'https://www.nicepng.com/png/detail/933-9332131_profile-picture-default-png.png'}
                            alt="Owner" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    </div>

                    {/* Owner Name Box */}
                    <div style={{ width: '100%', padding: '15px', background: '#fff', borderRadius: '15px', border: '3.5px solid #000', textAlign: 'center', color: '#000', fontWeight: '900', fontSize: '1.3rem' }}>
                        <span style={{ color: '#4caf50' }}>{t('owner_name')}:</span> {t(hubsDetailedData[selectedHub]?.owner) || 'N/A'}
                    </div>

                    {/* Branch Name Box */}
                    <div style={{ width: '100%', padding: '15px', background: '#fff', borderRadius: '15px', border: '3.5px solid #000', textAlign: 'center', color: '#000', fontWeight: '900', fontSize: '1.3rem', textTransform: 'uppercase' }}>
                        <span style={{ color: '#4caf50' }}>{t('branch_name')}:</span> {t(selectedHub.replace(' Hub', ''))}
                    </div>

                    {/* Contact Box */}
                    <div style={{ width: '100%', padding: '15px', background: '#fff', borderRadius: '15px', border: '3.5px solid #000', textAlign: 'center', color: '#000', fontWeight: '900', fontSize: '1.3rem' }}>
                        <span style={{ color: '#4caf50' }}>{t('owner_contact')}:</span> {hubsDetailedData[selectedHub]?.contact || 'N/A'}
                    </div>

                    {/* Directions Box (Actionable Bar) */}
                    <div
                        style={{ width: '100%', padding: '15px', background: '#ffcc00', borderRadius: '15px', border: '3.5px solid #000', textAlign: 'center', color: '#000', fontWeight: '900', fontSize: '1.2rem', cursor: 'pointer', transition: 'all 0.3s', textTransform: 'uppercase' }}
                        onClick={() => {
                            const loc = selectedHub.replace(' Hub', '');
                            window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc + ' Bus Stand')}`, '_blank');
                        }}
                        onMouseOver={e => e.currentTarget.style.transform = 'scale(1.02)'}
                        onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                    >
                        📍 {t('direction')}: {t(selectedHub.replace(' Hub', ''))} {t('bus_stand')}
                    </div>

                    {/* Book Slot Button (Large Action Bar) */}
                    <button
                        style={{ marginTop: '5px', width: '100%', padding: '20px', background: '#000', color: '#ffcc00', borderRadius: '20px', border: '4px solid #ffcc00', fontWeight: '900', fontSize: '1.6rem', cursor: 'pointer', transition: 'all 0.3s', textTransform: 'uppercase', boxShadow: '0 10px 20px rgba(0,0,0,0.4)' }}
                        onClick={() => onBookSlot(selectedHub)}
                        onMouseOver={e => { e.currentTarget.style.transform = 'scale(1.03)'; e.currentTarget.style.background = '#222'; }}
                        onMouseOut={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.background = '#000'; }}
                    >
                        {t('book_slot')}
                    </button>
                </div>
            )}
        </div>
    );
}
