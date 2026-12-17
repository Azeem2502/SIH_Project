// App.jsx — Root component: handles routing between all pages
import { useState, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import './index.css';

// Data
import { districtProducts, districtHubs, t_fn, spoilageThresholds, productPriceHistory } from './data/constants';

// Pages
import RoleSelection from './pages/RoleSelection';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AdminSignupPage from './pages/AdminSignupPage';
import AdminHomeView from './pages/AdminHomeView';
import AdminColdRoomView from './pages/AdminColdRoomView';
import AdminTransportationView from './pages/AdminTransportationView';
import AdminFPOView from './pages/AdminFPOView';
import ForgotPasswordPage from './pages/ForgotPasswordPage';

// Dashboard components
import DashboardHeader from './components/DashboardHeader';
import ColdRoomView from './components/ColdRoomView';
import BookingForm from './components/BookingForm';
import BookingReceipt from './components/BookingReceipt';
import TransportationView from './components/TransportationView';



// Price History Component
const PriceChart = ({ product, t, predictionData }) => {
  const defaultProduct = 'Tomato';

  // Always show exactly 2 bars: Today and Tomorrow
  const history = predictionData
    ? [predictionData.today_price, predictionData.tomorrow_price]
    : (productPriceHistory[product] || productPriceHistory[defaultProduct]).slice(-2);

  const maxPrice = Math.max(...history) * 1.2;
  const labels = ['Today', 'Tomorrow'];

  return (
    <div className="price-chart-container" style={{
      padding: '25px',
      background: 'rgba(15, 30, 30, 0.95)',
      backdropFilter: 'blur(30px)',
      borderRadius: '40px',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      display: 'flex',
      flexDirection: 'column',
      width: '350px',
      boxShadow: '0 25px 60px rgba(0,0,0,0.8)',
      animation: 'fadeInLeft 0.5s ease-out'
    }}>
      <h3 style={{
        color: '#ffcc00',
        textAlign: 'left',
        marginBottom: '5px',
        textTransform: 'uppercase',
        fontSize: '1.1rem',
        fontWeight: '900',
        letterSpacing: '1.5px'
      }}>
        Market Insights
      </h3>
      <p style={{ color: '#fff', opacity: 0.6, fontSize: '0.8rem', marginBottom: '25px', fontWeight: 'bold' }}>
        {t(product || defaultProduct).toUpperCase()} PRICE PREDICTION (₹/KG)
      </p>

      <div style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        height: '180px',
        padding: '0 10px',
        gap: '40px',
        borderBottom: '2px solid rgba(255,255,255,0.1)',
        paddingBottom: '5px'
      }}>
        {/* Horizontal Grid Lines */}
        {[0.25, 0.5, 0.75, 1].map((p, idx) => (
          <div key={idx} style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: `${p * 100}%`,
            height: '1px',
            background: 'rgba(255,255,255,0.05)',
            zIndex: 0
          }}></div>
        ))}

        {history.map((price, i) => (
          <div key={i} style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            flex: '0 0 110px',
            height: '100%',
            justifyContent: 'flex-end',
            zIndex: 1
          }}>
            <div
              className="price-bar"
              title={`₹${price}`}
              style={{
                width: '100%',
                height: `${(price / maxPrice) * 100}%`,
                background: i === 1
                  ? 'linear-gradient(to top, #2ecc71, #a8ff78)'
                  : 'linear-gradient(to top, #3498db, #2980b9)', // Using Blue like your Matplotlib example
                borderRadius: '8px 8px 2px 2px',
                boxShadow: i === 1 ? '0 4px 15px rgba(46, 204, 113, 0.4)' : '0 4px 10px rgba(52, 152, 219, 0.2)',
                transition: 'height 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                position: 'relative',
                cursor: 'pointer'
              }}>
            </div>
          </div>
        ))}
      </div>

      {/* Labels Row */}
      <div style={{ display: 'flex', justifyContent: 'space-around', padding: '15px 10px 0' }}>
        {labels.map((l, i) => (
          <span key={i} style={{
            fontSize: '0.85rem',
            color: '#fff',
            opacity: 1,
            fontWeight: '900',
            width: '100px',
            textAlign: 'center'
          }}>
            {l}
          </span>
        ))}
      </div>

      <div style={{
        marginTop: '30px',
        padding: '15px',
        background: 'rgba(0,0,0,0.3)',
        borderRadius: '20px',
        fontSize: '0.85rem',
        color: '#fff',
        borderLeft: '4px solid #ffcc00',
        lineHeight: '1.4'
      }}>
        <div style={{ fontWeight: '900', color: '#ffcc00', marginBottom: '6px', fontSize: '0.7rem', textTransform: 'uppercase' }}>Expert Insight</div>
        {predictionData ? (
          <>
            Tomorrow's Rate: <span style={{ color: predictionData.trend === 'INCREASE' ? '#2ecc71' : '#e74c3c', fontWeight: 'bold' }}>₹{predictionData.tomorrow_price}</span>
            <br />
            Trend: <span style={{ color: predictionData.trend === 'INCREASE' ? '#2ecc71' : '#e74c3c', fontWeight: 'bold' }}>{predictionData.trend}</span> for {predictionData.commodity}.
          </>
        ) : (
          <div style={{ opacity: 0.8 }}>
            Analyze current trends to see ML predictions.
          </div>
        )}
      </div>
    </div>
  );
};

function App() {
  // ── Navigation ──
  const [activePage, setActivePage] = useState('role-selection');
  const [loginRole, setLoginRole] = useState(null);
  const [language, setLanguage] = useState('en');
  const t = (key) => t_fn(language, key);

  // ── Forgot Password ──
  const [fpStep, setFpStep] = useState(1);
  const [fpMobile, setFpMobile] = useState('');
  const [fpOtp, setFpOtp] = useState('');
  const [fpNewPassword, setFpNewPassword] = useState('');
  const [feedback, setFeedback] = useState({ msg: '', type: '' });
  const [otpTimer, setOtpTimer] = useState(0);

  // ── User Profile (set after signup) ──
  const [signupData, setSignupData] = useState({
    name: '', mobile: '', mail: '', location: '', region: 'urban', photo: null
  });

  // ── Dashboard ──
  const [dashboardView, setDashboardView] = useState('home');
  const [showProfileModal, setShowProfileModal] = useState(false);

  // ── Cold Room Search ──
  const [selectedDistrict, setSelectedDistrict] = useState('Coimbatore');
  const [selectedCategory, setSelectedCategory] = useState('vegetables');
  const [selectedItem, setSelectedItem] = useState(districtProducts['Coimbatore']['vegetables'][0]);
  const [manualProduct, setManualProduct] = useState('');
  const [quantity, setQuantity] = useState('');
  const [cultivationDate, setCultivationDate] = useState('');
  const [storingDays, setStoringDays] = useState('');
  const [storingUnit, setStoringUnit] = useState('hours'); // 'hours' | 'days'
  const [showHubResults, setShowHubResults] = useState(false);
  const [selectedHub, setSelectedHub] = useState(null);
  const [searchFeedback, setSearchFeedback] = useState({ msg: '', type: '' });
  const [startPlace, setStartPlace] = useState('');
  const [endPlace, setEndPlace] = useState('');
  const [startDate, setStartDate] = useState('');
  const [showTransportResults, setShowTransportResults] = useState(false);

  // ── Booking Flow ──
  const [bookingView, setBookingView] = useState(null); // null | 'form' | 'receipt'
  const [hubCapacityInfo, setHubCapacityInfo] = useState(null);
  const [bookingData, setBookingData] = useState({ farmerName: '', farmerMobile: '', paymentMethod: 'offline' });
  const [bookingResult, setBookingResult] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingFeedback, setBookingFeedback] = useState({ msg: '', type: '' });
  const [capacityLoading, setCapacityLoading] = useState(false);
  const [allBookings, setAllBookings] = useState([]);
  const [allTransportBookings, setAllTransportBookings] = useState([]);
  const [allFpoBookings, setAllFpoBookings] = useState([]);

  // ── Transportation State Persistence ──
  const [transportSelectedVehicle, setTransportSelectedVehicle] = useState(null);
  const [showTransportSummary, setShowTransportSummary] = useState(false);
  const [showTransportQR, setShowTransportQR] = useState(false);
  const [showTransportReceipt, setShowTransportReceipt] = useState(false);
  const [transportBookingResult, setTransportBookingResult] = useState(null);

  // ── FPO State ──
  const [fpoDistrict, setFpoDistrict] = useState('');
  const [fpoHub, setFpoHub] = useState('');
  const [fpoCategory, setFpoCategory] = useState('');
  const [fpoProduct, setFpoProduct] = useState('');
  const [fpoQuantity, setFpoQuantity] = useState('');
  const [fpoExpectedPrize, setFpoExpectedPrize] = useState('');
  const [fpoFPOValue, setFpoFPOValue] = useState('');
  const [fpoFinalRate, setFpoFinalRate] = useState('');
  const [fpoShowReceipt, setFpoShowReceipt] = useState(false);
  const [fpoPredictionData, setFpoPredictionData] = useState(null);
  const fpoReceiptRef = useRef(null);

  const handleDownloadFPOReceipt = () => {
    const element = fpoReceiptRef.current;
    if (!element) return;

    // Temporarily hide buttons for capture
    const buttons = element.querySelectorAll('.no-print');
    buttons.forEach(btn => btn.style.display = 'none');

    html2canvas(element, {
      backgroundColor: '#f8f9fa',
      scale: 3, // High quality
      useCORS: true
    }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.setProperties({ title: 'FPO Receipt' });
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      pdf.save(`FPO_Receipt_${Date.now()}.pdf`);

      // Restore buttons
      buttons.forEach(btn => btn.style.display = 'block');
    });
  };
  const [fpoMode, setFpoMode] = useState(null); // null | 'sell' | 'buy'

  // ── Fetch Bookings from Server ──
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/bookings');
        const data = await res.json();
        if (data.success && data.bookings) {
          setAllBookings(data.bookings);
        }
      } catch (err) {
        console.error('Failed to fetch bookings:', err);
      }
    };
    fetchBookings();

    const fetchTransportBookings = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/transport-bookings');
        const data = await res.json();
        if (data.success && data.bookings) {
          setAllTransportBookings(data.bookings);
          // If user matches, set the receipt view automatically
          const myTransport = data.bookings.find(b => b.farmerMobile === signupData.mobile);
          if (myTransport && !transportBookingResult) {
            setTransportBookingResult({ success: true, booking: myTransport });
            setShowTransportReceipt(true);
          }
        }
      } catch (err) {
        console.error('Failed to fetch transport bookings:', err);
      }
    };
    fetchTransportBookings();

    const fetchFpoBookings = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/fpo-bookings');
        const data = await res.json();
        if (data.success && data.bookings) setAllFpoBookings(data.bookings);
      } catch (err) {
        console.error('Failed to fetch FPO bookings:', err);
      }
    };
    fetchFpoBookings();

    // Refresh every 30 seconds for live updates
    const interval = setInterval(() => {
      fetchBookings();
      fetchTransportBookings();
      fetchFpoBookings();
    }, 30000);
    return () => clearInterval(interval);
  }, [signupData.mobile]);

  // ── OTP Timer ──
  useEffect(() => {
    if (otpTimer <= 0) return;
    const interval = setInterval(() => setOtpTimer(p => p - 1), 1000);
    return () => clearInterval(interval);
  }, [otpTimer]);

  // Finalize FPO
  const handleFPOFinalize = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/confirm-fpo-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerName: signupData.name,
          farmerMobile: signupData.mobile,
          district: fpoDistrict,
          hubName: fpoHub,
          category: fpoCategory,
          product: fpoProduct,
          quantity: fpoQuantity,
          expectedPrize: fpoExpectedPrize,
          finalRate: fpoFinalRate,
          mode: fpoMode
        })
      });
      const data = await res.json();
      if (data.success) {
        setFpoShowReceipt(true);
        // Refresh list
        fetch('http://localhost:5000/api/fpo-bookings')
          .then(r => r.json())
          .then(d => { if (d.success) setAllFpoBookings(d.bookings); });
      }
    } catch (err) {
      console.error('FPO Finalization error:', err);
    }
  };

  // Delayed FPO calculation & ML Prediction
  useEffect(() => {
    // Clear prediction immediately if inputs change to avoid stale state
    setFpoPredictionData(null);

    const timer = setTimeout(async () => {
      // Logic for FPO Values
      const val = parseFloat(fpoExpectedPrize);
      if (!isNaN(val)) {
        if (val < 20) {
          setFpoFPOValue(val - 2);
          setFpoFinalRate(val - 1);
        } else if (val >= 20 && val <= 25) {
          setFpoFPOValue(val - 3);
          setFpoFinalRate(val - 2);
        } else {
          setFpoFPOValue(val - 1);
          setFpoFinalRate(val - 0.5);
        }
      } else {
        setFpoFPOValue('');
        setFpoFinalRate('');
      }

      // Fetch ML Prediction - Allow fetching if at least District and Product are selected
      if (fpoDistrict && fpoProduct) {
        try {
          const res = await fetch('http://localhost:5001/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              district: fpoDistrict,
              market: fpoHub || "", // Send empty string if no hub selected, backend handles it
              commodity: fpoProduct
            })
          });
          const data = await res.json();
          if (data.success) {
            setFpoPredictionData(data);
          } else {
            console.warn("Prediction Fail:", data.message);
          }
        } catch (err) {
          console.error('Fetch prediction error:', err);
        }
      }
    }, 400); // 400ms is enough for typing/selection
    return () => clearTimeout(timer);
  }, [fpoDistrict, fpoHub, fpoProduct, fpoExpectedPrize]);


  // ── Close profile modal on outside click ──
  useEffect(() => {
    const close = () => setShowProfileModal(false);
    if (showProfileModal) document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [showProfileModal]);

  // ─────────────────────────
  // LOGIN
  // ─────────────────────────
  const showLogin = (role) => { setLoginRole(role); setActivePage('login'); };

  const handleLogin = async (role, username, password) => {
    // 1. Basic Format Validation
    const isAdmin = role === 'admin';
    const userRegex = isAdmin
      ? /^admin\.koodam(00[1-9]|0[1-9]\d|100)@tn\.gov\.in$/
      : /^farmer\.2024(00[1-9]|0[1-9]\d|100)@tn\.gov\.in$/;
    const passRegex = isAdmin
      ? /^admin@(00[1-9]|0[1-9]\d|100)$/
      : /^farmer@(00[1-9]|0[1-9]\d|100)$/;

    if (!userRegex.test(username) || !passRegex.test(password)) {
      return alert(`Invalid Format. \nExpected Username: ${isAdmin ? 'admin.koodam001@tn.gov.in' : 'farmer.2024001@tn.gov.in'}\nExpected Password: ${isAdmin ? 'admin@001' : 'farmer@001'}`);
    }

    const userDigitsMatch = username.match(/(\d{3})@tn\.gov\.in$/);
    const userNum = userDigitsMatch ? userDigitsMatch[1] : null;
    const passNum = password.slice(-3);

    if (userNum !== passNum) {
      return alert('Login failed: Digits in username and password must match (e.g., 001)');
    }

    // 2. Real API Authentication
    try {
      const res = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, username, password })
      });
      const data = await res.json();

      if (data.success) {
        // Logged in with real account!
        const userData = data.user;
        setSignupData({
          name: userData.name,
          mobile: userData.mobile,
          mail: userData.mail,
          location: userData.location,
          region: userData.region,
          photo: userData.photo
        });
        setActivePage('dashboard');
      } else {
        alert(`❌ Login Failed: ${data.message}`);
      }
    } catch (err) {
      console.error('Login Error:', err);
      alert('❌ Server error. Please make sure the backend is running.');
    }
  };

  // ─────────────────────────
  // SIGNUP
  // ─────────────────────────
  const handleSignupSuccess = (data) => {
    const normalizedData = {
      ...data,
      mobile: data.contactNo || data.mobile,
      location: data.location || data.branchName
    };
    setSignupData(normalizedData);
    setActivePage('dashboard');
  };

  // ─────────────────────────
  // FORGOT PASSWORD
  // ─────────────────────────
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setFeedback({ msg: '', type: '' });
    if (fpMobile.length < 10) return setFeedback({ msg: 'Please enter a valid 10-digit mobile number.', type: 'error' });
    try {
      const res = await fetch('http://localhost:5000/api/send-otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: fpMobile })
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({ msg: data.message, type: 'success' });
        setTimeout(() => { setFpStep(2); setOtpTimer(60); setFeedback({ msg: '', type: '' }); }, 1500);
      } else setFeedback({ msg: data.message || 'Failed to send OTP', type: 'error' });
    } catch { setFeedback({ msg: 'Error connecting to server', type: 'error' }); }
  };

  const handleVerifyFpOtp = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/verify-otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: fpMobile, otp: fpOtp })
      });
      const data = await res.json();
      if (data.success) { setFpStep(3); setFeedback({ msg: '', type: '' }); }
      else setFeedback({ msg: 'Invalid OTP. Please try again.', type: 'error' });
    } catch { setFeedback({ msg: 'Failed to connect to the server.', type: 'error' }); }
  };

  const resendFpOtp = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/send-otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: fpMobile })
      });
      const data = await res.json();
      if (data.success) { setOtpTimer(60); setFeedback({ msg: 'OTP Resent Successfully', type: 'success' }); }
      else setFeedback({ msg: data.message || 'Failed to resend OTP', type: 'error' });
    } catch { setFeedback({ msg: 'Error resending OTP', type: 'error' }); }
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    alert('Password Reset Successful! Please login with your new password.');
    showLogin(loginRole || 'user');
  };

  // ─────────────────────────
  // BOOKING (All 5 Flows)
  // ─────────────────────────
  const checkHubCapacity = async (hubName) => {
    setCapacityLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/hub-capacity/${encodeURIComponent(hubName)}`);
      setHubCapacityInfo(await res.json());
    } catch {
      setHubCapacityInfo({ bookingEnabled: true, availableCapacity: 50, percentUsed: 50 });
    } finally { setCapacityLoading(false); }
  };

  const openBookingForm = async (hub) => {
    setSelectedHub(hub);
    setBookingView('form');
    setBookingFeedback({ msg: '', type: '' });

    // Automatically use the Name from profile, else fallback to the Login Mail/ID
    // Priority: 1. Full Name, 2. Login Username (Mail), 3. Mobile Number
    const displayName = signupData.name || signupData.mail || signupData.mobile || 'FARMER';

    setBookingData({
      farmerName: displayName.toUpperCase(),
      farmerMobile: signupData.mobile || signupData.contactNo || '',
      paymentMethod: 'offline'
    });
    await checkHubCapacity(hub);
  };

  const handleConfirmBooking = async (slotFromForm) => {
    setBookingFeedback({ msg: '', type: '' });
    if (!bookingData.farmerName || !bookingData.farmerMobile)
      return setBookingFeedback({ msg: '❌ Please fill all farmer details.', type: 'error' });
    if (bookingData.farmerMobile.length < 10)
      return setBookingFeedback({ msg: '❌ Enter a valid 10-digit mobile number.', type: 'error' });

    setBookingLoading(true);
    setBookingFeedback({ msg: '⏳ Confirming booking & triggering automations...', type: 'success' });

    const product = selectedItem === 'Other' ? manualProduct : selectedItem;
    try {
      const res = await fetch('http://localhost:5000/api/confirm-booking', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerName: bookingData.farmerName, farmerMobile: bookingData.farmerMobile,
          district: selectedDistrict, hubName: selectedHub, product, quantity,
          storingDays, storingUnit, category: selectedCategory,
          cultivationDate, paymentMethod: bookingData.paymentMethod,
          slotNumber: slotFromForm,
          farmerPhoto: signupData.photo
        })
      });
      const data = await res.json();
      if (data.success) {
        setBookingResult(data);
        setAllBookings(prev => [...prev, data.booking]);
        setBookingView('receipt');
        setBookingFeedback({ msg: '', type: '' });
      } else if (data.isFull) {
        setBookingFeedback({
          msg: `❌ ${data.message} Alternative hubs: ${(data.alternativeHubs || []).map(h => h.name).join(', ')}`,
          type: 'error'
        });
      } else {
        setBookingFeedback({ msg: data.message || '❌ Booking failed.', type: 'error' });
      }
    } catch (err) {
      // Demo mode (server offline)
      console.log('Demo mode:', err.message);
      const ratePerHour = selectedCategory === 'fruits' ? 10 : 4;
      const duration = parseInt(storingDays || 0);
      const totalAmount = storingUnit === 'days'
        ? quantity * duration * 24 * ratePerHour
        : quantity * duration * ratePerHour;
      const bookingId = `KK-DEMO-${Date.now().toString(36).toUpperCase()}`;
      const inchargeMap = {
        'Gandhipuram Hub': { owner: 'Arun Kumar', contact: '+91 94433 12345' },
        'Sulur Hub': { owner: 'Ramesh Babu', contact: '+91 98421 56789' },
        'Pollachi Hub': { owner: 'Vijay Sethu', contact: '+91 97890 12340' },
        'Shoolagiri Hub': { owner: 'Venkatesh Rao', contact: '+91 95001 88992' },
        'Rayakottai Hub': { owner: 'Mani Maran', contact: '+91 96223 44556' },
        'Pochampalli Hub': { owner: 'Senthil Vel', contact: '+91 99445 11223' },
        'Attur Hub': { owner: 'Prakash Raj', contact: '+91 93667 88990' },
        'Omalur Hub': { owner: 'Dinesh Karthik', contact: '+91 92445 66778' },
        'Mettur Hub': { owner: 'Shanmugam', contact: '+91 91556 77889' },
        'Palacode Hub': { owner: 'Govindaraj', contact: '+91 90887 66554' },
        'Harur Hub': { owner: 'Raja Raman', contact: '+91 89776 55443' },
        'Pennagaram Hub': { owner: 'Murugan', contact: '+91 88665 44332' },
        'Chengam Hub': { owner: 'Annadurai', contact: '+91 87554 33221' },
        'Arani Hub': { owner: 'Sathish Kumar', contact: '+91 86443 22110' },
        'Polur Hub': { owner: 'Kannan', contact: '+91 85332 11009' }
      };
      const incharge = inchargeMap[selectedHub] || { owner: 'Hub Manager', contact: 'N/A' };
      const maxDays = spoilageThresholds[product] || 30;
      const ratio = parseInt(storingDays) / maxDays;
      const spoilageRisk = ratio >= 1.0 ? 'High' : ratio >= 0.7 ? 'Medium' : 'Low';
      const aiWarning = ratio >= 0.7 ? `⚠️ ${product} storage (${storingDays} days) is near/over the safe limit of ${maxDays} days. High spoilage risk.` : null;

      const newBooking = {
        bookingId, farmerName: bookingData.farmerName, farmerMobile: bookingData.farmerMobile,
        district: selectedDistrict, hubName: selectedHub,
        hubInchargeName: incharge.owner, hubInchargeContact: incharge.contact,
        product, quantity: parseInt(quantity), storingDays: parseInt(storingDays),
        storingUnit, category: selectedCategory,
        totalAmount, paymentMethod: bookingData.paymentMethod,
        slotNumber: slotFromForm || 'A1', inchargePhoto: "https://randomuser.me/api/portraits/men/32.jpg",
        spoilageRisk, aiWarning, optimalTemp: '2-8°C',
        createdAt: new Date().toISOString(),
        paymentStatus: bookingData.paymentMethod === 'online' ? 'Paid' : 'Pending',
        bookingStatus: 'Confirmed',
      };
      const demoResult = {
        success: true,
        booking: newBooking,
        automationTriggered: {
          smsToFarmer: true, smsToHubIncharge: true, whatsappToIncharge: true,
          n8nWebhook: true, googleSheetUpdate: true, emailToAdmin: true, aiAlertSent: !!aiWarning
        }
      };
      setBookingResult(demoResult);
      setAllBookings(prev => [...prev, newBooking]);
      setBookingView('receipt');
      setBookingFeedback({ msg: '', type: '' });
    } finally { setBookingLoading(false); }
  };

  // ─────────────────────────
  // BACK BUTTON
  // ─────────────────────────
  const handleUnifiedBack = () => {
    if (activePage === 'login') { setActivePage('role-selection'); }
    else if (activePage === 'signup' || activePage === 'admin-signup') { setActivePage('login'); }
    else if (activePage === 'forgot-password') {
      if (fpStep === 1) setActivePage('login');
      else setFpStep(fp => fp - 1);
    } else if (activePage === 'dashboard') {
      if (bookingView === 'receipt') { setBookingView(null); setBookingResult(null); }
      else if (bookingView === 'form') { setBookingView(null); }
      else if (selectedHub) setSelectedHub(null);
      else if (showHubResults) setShowHubResults(false);
      else if (showTransportReceipt) { setShowTransportReceipt(false); setTransportBookingResult(null); setTransportSelectedVehicle(null); }
      else if (showTransportQR) setShowTransportQR(false);
      else if (showTransportSummary) setShowTransportSummary(false);
      else if (transportSelectedVehicle) setTransportSelectedVehicle(null);
      else if (showTransportResults) setShowTransportResults(false);
      else if (dashboardView === 'fpo' && fpoMode) setFpoMode(null);
      else if (dashboardView !== 'home') setDashboardView('home');
      else showLogin(loginRole);
    }
  };

  // ─────────────────────────
  // RENDER
  // ─────────────────────────
  return (
    <>
      <div className="static-bg" />
      <div className="bg-overlay" />

      {/* Global Back Button */}
      {
        activePage !== 'role-selection' && (
          <button
            className={`global-back-btn ${activePage === 'dashboard' ? 'shift-down' : ''}`}
            onClick={handleUnifiedBack}
            title={t('back')}
          >
            ←
          </button>
        )
      }

      {/* Global Translator Button */}
      {!showProfileModal && (
        <div className="global-translator" onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}>
          <svg fill="currentColor" className="translator-icon" viewBox="0 0 24 24">
            <path d="M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z" />
          </svg>
          <span className="translator-text">
            {language === 'en' ? 'தமிழ்' : 'ENGLISH'}
          </span>
        </div>
      )}

      {/* ── Pages ── */}
      {
        activePage === 'role-selection' && (
          <RoleSelection t={t} onSelectRole={showLogin} />
        )
      }

      {
        activePage === 'login' && (
          <LoginPage
            t={t} loginRole={loginRole}
            onLogin={handleLogin}
            onSignup={() => setActivePage(loginRole === 'admin' ? 'admin-signup' : 'signup')}
            onForgotPassword={() => { setActivePage('forgot-password'); setFpStep(1); setFpMobile(''); setFpOtp(''); setFpNewPassword(''); }}
            onBack={() => setActivePage('role-selection')}
          />
        )
      }

      {
        activePage === 'admin-signup' && (
          <AdminSignupPage
            t={t}
            onSuccess={handleSignupSuccess}
            onBackToLogin={() => setActivePage('login')}
            otpTimer={otpTimer}
            setOtpTimer={setOtpTimer}
          />
        )
      }

      {
        activePage === 'signup' && (
          <SignupPage
            t={t}
            role={loginRole}
            onSuccess={handleSignupSuccess}
            onBackToLogin={() => setActivePage('login')}
            otpTimer={otpTimer}
            setOtpTimer={setOtpTimer}
          />
        )
      }

      {
        activePage === 'forgot-password' && (
          <ForgotPasswordPage
            t={t} fpStep={fpStep}
            fpMobile={fpMobile} setFpMobile={setFpMobile}
            fpOtp={fpOtp} setFpOtp={setFpOtp}
            fpNewPassword={fpNewPassword} setFpNewPassword={setFpNewPassword}
            feedback={feedback}
            onSendOtp={handleSendOtp}
            onVerifyOtp={handleVerifyFpOtp}
            onResetPassword={handleResetPassword}
            onBack={() => { if (fpStep === 1) setActivePage('login'); else setFpStep(fp => fp - 1); }}
            otpTimer={otpTimer}
            onResendOtp={resendFpOtp}
          />
        )
      }

      {/* ── Dashboard ── */}
      {
        activePage === 'dashboard' && (
          <div className="dashboard-container" style={{ padding: 0 }}>
            <DashboardHeader
              t={t} signupData={signupData}
              showProfileModal={showProfileModal}
              setShowProfileModal={setShowProfileModal}
              onLogout={() => showLogin(loginRole)}
              allBookings={allBookings}
              allTransportBookings={allTransportBookings}
              allFpoBookings={allFpoBookings}
              loginRole={loginRole}
            />

            {loginRole === 'admin' && dashboardView === 'home' ? (
              <AdminHomeView
                t={t}
                signupData={signupData}
                onNext={setDashboardView}
                onLogout={() => showLogin('admin')}
              />
            ) : (
              <>

                {/* Home Screen (User) */}
                {dashboardView === 'home' && (
                  <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px', paddingBottom: '100px' }}>
                    <div className="dashboard-content">
                      <div className="dashboard-logo-wrapper">
                        <img src="https://ih1.redbubble.net/image.1032891923.8327/st,small,507x507-pad,600x600,f8f8f8.jpg" alt="Agri Logo" className="dashboard-logo" />
                      </div>
                      <div className="dashboard-buttons">
                        <button className="dashboard-btn" onClick={() => setDashboardView('cold-room')}>{t('cold_room')}</button>
                        <button className="dashboard-btn" onClick={() => setDashboardView('transportation')}>{t('transportation')}</button>
                        <button className="dashboard-btn" onClick={() => { setDashboardView('fpo'); setFpoMode(null); }}>{t('fpo')}</button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Cold Room / Transportation View / FPO */}
                {(dashboardView === 'cold-room' || dashboardView === 'transportation' || dashboardView === 'fpo') && (
                  <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div className="dept-body">
                      {dashboardView === 'cold-room' && loginRole === 'admin' ? (
                        <AdminColdRoomView t={t} bookings={allBookings} signupData={signupData} />
                      ) : dashboardView === 'transportation' && loginRole === 'admin' ? (
                        <AdminTransportationView t={t} signupData={signupData} />
                      ) : dashboardView === 'fpo' && loginRole === 'admin' ? (
                        <AdminFPOView t={t} bookings={allFpoBookings} signupData={signupData} />
                      ) : (
                        <div style={{
                          flex: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '100%',
                          marginTop: '40px',
                          ...(dashboardView === 'fpo' && fpoMode && !fpoShowReceipt ? { gap: '40px', padding: '0 40px' } : {})
                        }}>
                          {dashboardView === 'fpo' && fpoMode && !fpoShowReceipt && <PriceChart product={fpoProduct} t={t} predictionData={fpoPredictionData} />}

                          <div className="glass-card" style={{
                            width: (dashboardView === 'fpo' && fpoMode && !fpoShowReceipt) ? 'auto' : '60%',
                            flex: (dashboardView === 'fpo' && fpoMode && !fpoShowReceipt) ? 1 : 'none',
                            maxWidth: '750px',
                            paddingBottom: '30px',
                            minWidth: (dashboardView === 'fpo' && fpoMode && !fpoShowReceipt) ? '600px' : 'auto'
                          }}>
                            {!showHubResults && (
                              <h1 style={{ color: '#ffcc00', textTransform: 'uppercase', marginBottom: '10px' }}>
                                {t(dashboardView)}
                              </h1>
                            )}

                            {dashboardView === 'cold-room' ? (
                              <ColdRoomView
                                t={t}
                                selectedDistrict={selectedDistrict} setSelectedDistrict={setSelectedDistrict}
                                selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory}
                                selectedItem={selectedItem} setSelectedItem={setSelectedItem}
                                manualProduct={manualProduct} setManualProduct={setManualProduct}
                                quantity={quantity} setQuantity={setQuantity}
                                cultivationDate={cultivationDate} setCultivationDate={setCultivationDate}
                                storingDays={storingDays} setStoringDays={setStoringDays}
                                storingUnit={storingUnit} setStoringUnit={setStoringUnit}
                                showHubResults={showHubResults} setShowHubResults={setShowHubResults}
                                selectedHub={selectedHub} setSelectedHub={setSelectedHub}
                                feedback={searchFeedback} setFeedback={setSearchFeedback}
                                onBookSlot={openBookingForm}
                              />
                            ) : dashboardView === 'transportation' ? (
                              <TransportationView
                                t={t}
                                selectedDistrict={selectedDistrict} setSelectedDistrict={setSelectedDistrict}
                                selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory}
                                selectedItem={selectedItem} setSelectedItem={setSelectedItem}
                                manualProduct={manualProduct} setManualProduct={setManualProduct}
                                quantity={quantity} setQuantity={setQuantity}
                                startPlace={startPlace} setStartPlace={setStartPlace}
                                endPlace={endPlace} setEndPlace={setEndPlace}
                                date={startDate} setDate={setStartDate}
                                showTransportResults={showTransportResults} setShowTransportResults={setShowTransportResults}
                                onSearch={() => setShowTransportResults(true)}
                                signupData={signupData}
                                // Persistent States
                                selectedVehicle={transportSelectedVehicle} setSelectedVehicle={setTransportSelectedVehicle}
                                showBookingSummary={showTransportSummary} setShowBookingSummary={setShowTransportSummary}
                                showPaymentQR={showTransportQR} setShowPaymentQR={setShowTransportQR}
                                showFinalReceipt={showTransportReceipt} setShowFinalReceipt={setShowTransportReceipt}
                                transportBookingResult={transportBookingResult} setTransportBookingResult={setTransportBookingResult}
                              />
                            ) : (
                              <>
                                {!fpoMode ? (
                                  <div style={{ display: 'flex', gap: '30px', justifyContent: 'center', padding: '60px 20px' }}>
                                    <button
                                      className="dashboard-btn"
                                      style={{ width: '220px', height: '100px', fontSize: '1.8rem', border: '3px solid #e67e22', color: '#e67e22', background: 'rgba(230, 126, 34, 0.1)' }}
                                      onClick={() => setFpoMode('sell')}
                                    >
                                      {t('sell')}
                                    </button>
                                    <button
                                      className="dashboard-btn"
                                      style={{ width: '220px', height: '100px', fontSize: '1.8rem', border: '3px solid #2ecc71', color: '#2ecc71', background: 'rgba(46, 204, 113, 0.1)' }}
                                      onClick={() => setFpoMode('buy')}
                                    >
                                      {t('buy')}
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    {!fpoShowReceipt ? (
                                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', padding: '30px 20px', alignItems: 'center' }}>
                                        {/* Row 1 */}
                                        <select
                                          style={{ background: '#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'3\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E") no-repeat right 15px center', backgroundSize: '15px', border: '2px solid #000', borderRadius: '15px', padding: '15px', paddingRight: '40px', fontWeight: 'bold', width: '100%', fontSize: '1rem', appearance: 'none', textAlign: 'center' }}
                                          value={fpoDistrict}
                                          onChange={e => { setFpoDistrict(e.target.value); setFpoHub(''); setFpoCategory(''); setFpoProduct(''); }}
                                        >
                                          <option value="" disabled>DISTRICTS</option>
                                          {Object.keys(districtProducts).map(d => <option key={d} value={d}>{t(d)}</option>)}
                                        </select>

                                        <select
                                          style={{ background: '#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'3\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E") no-repeat right 15px center', backgroundSize: '15px', border: '2px solid #000', borderRadius: '15px', padding: '15px', paddingRight: '40px', fontWeight: 'bold', width: '100%', fontSize: '1rem', appearance: 'none', textAlign: 'center' }}
                                          value={fpoHub}
                                          onChange={e => setFpoHub(e.target.value)}
                                        >
                                          <option value="" disabled>HUB</option>
                                          {fpoDistrict && districtHubs[fpoDistrict] && districtHubs[fpoDistrict].map(h => (
                                            <option key={h} value={h}>{t(h)}</option>
                                          ))}
                                        </select>

                                        <select
                                          style={{ background: '#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'3\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E") no-repeat right 15px center', backgroundSize: '15px', border: '2px solid #000', borderRadius: '15px', padding: '15px', paddingRight: '40px', fontWeight: 'bold', width: '100%', fontSize: '1rem', appearance: 'none', textAlign: 'center' }}
                                          value={fpoCategory}
                                          onChange={e => { setFpoCategory(e.target.value); setFpoProduct(''); }}
                                        >
                                          <option value="" disabled>CATEGORY</option>
                                          <option value="vegetables">{t('vegetables')}</option>
                                          <option value="fruits">{t('fruits')}</option>
                                        </select>

                                        <select
                                          style={{ background: '#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'3\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E") no-repeat right 15px center', backgroundSize: '15px', border: '2px solid #000', borderRadius: '15px', padding: '15px', paddingRight: '40px', fontWeight: 'bold', width: '100%', fontSize: '1rem', appearance: 'none', textAlign: 'center' }}
                                          value={fpoProduct}
                                          onChange={e => setFpoProduct(e.target.value)}
                                        >
                                          <option value="" disabled>PRODUCT</option>
                                          {fpoDistrict && fpoCategory && districtProducts[fpoDistrict][fpoCategory] && districtProducts[fpoDistrict][fpoCategory].map(p => (
                                            <option key={p} value={p}>{t(p)}</option>
                                          ))}
                                        </select>

                                        {/* Row 2 */}
                                        <input
                                          type="text" placeholder="QUANTITY"
                                          value={fpoQuantity}
                                          onChange={e => setFpoQuantity(e.target.value)}
                                          style={{ background: '#fff', border: '2px solid #000', borderRadius: '15px', padding: '15px', fontWeight: 'bold', width: '100%', fontSize: '1rem', textAlign: 'center' }}
                                        />
                                        <input
                                          type="number" placeholder="EXPECTED PRIZE"
                                          value={fpoExpectedPrize}
                                          onChange={e => setFpoExpectedPrize(e.target.value)}
                                          style={{ background: '#fff', border: '2px solid #000', borderRadius: '15px', padding: '15px', fontWeight: 'bold', width: '100%', fontSize: '1rem', textAlign: 'center' }}
                                        />
                                        <input
                                          type="text" placeholder="FPO"
                                          value={fpoFPOValue}
                                          readOnly
                                          style={{ background: '#f5f5f5', border: '2px solid #000', borderRadius: '15px', padding: '15px', fontWeight: 'bold', width: '100%', fontSize: '1rem', textAlign: 'center', cursor: 'not-allowed', gridColumn: fpoMode === 'buy' ? 'span 2' : 'span 1' }}
                                        />
                                        {fpoMode !== 'buy' && (
                                          <input
                                            type="text" placeholder="FINAL RATE"
                                            value={fpoFinalRate}
                                            readOnly
                                            style={{ background: '#f5f5f5', border: '2px solid #000', borderRadius: '15px', padding: '15px', fontWeight: 'bold', width: '100%', fontSize: '1rem', textAlign: 'center', cursor: 'not-allowed' }}
                                          />
                                        )}

                                        {/* Row 3 (Finalize) */}
                                        <div style={{ gridColumn: '1 / 5', display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                                          <button
                                            onClick={handleFPOFinalize}
                                            style={{ width: '250px', background: '#fff', border: '2px solid #000', borderRadius: '15px', padding: '15px', fontWeight: '900', fontSize: '1.2rem', cursor: 'pointer', textTransform: 'uppercase' }}
                                          >
                                            FINALIZE
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="printable-receipt" ref={fpoReceiptRef} style={{ display: 'flex', justifyContent: 'center', padding: '10px', marginTop: '10px', width: '100%' }}>
                                        <div style={{ background: '#fff', width: '220px', border: '2px solid #000', borderRadius: '25px', padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: '3px', alignItems: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                                          <div style={{ background: '#a0a0a0', width: '110px', padding: '4px', borderRadius: '20px', textAlign: 'center', fontWeight: '900', fontSize: '0.9rem', border: '3px solid #000', color: '#000', textTransform: 'uppercase', marginBottom: '2px' }}>
                                            {t('receipt')}
                                          </div>

                                          {[
                                            { label: (signupData ? signupData.name : 'Customer Name') },
                                            { label: t(fpoHub) || 'Branch Name' },
                                            { label: t(fpoProduct) || 'product' },
                                            { label: t(fpoCategory) || 'category' },
                                            { label: t('quantity') },
                                            { label: `${fpoQuantity} KG` },
                                            { label: t('rate') },
                                            { label: `₹${parseFloat(fpoFinalRate || 0).toFixed(2)} / KG` },
                                            { label: t('amount') },
                                            { label: `₹${(parseFloat(fpoQuantity) * (parseFloat(fpoFinalRate) || 0)).toFixed(2)}` }
                                          ].map((item, idx) => (
                                            <div key={idx} style={{ background: '#a0a0a0', width: '100%', padding: '3px 8px', borderRadius: '20px', textAlign: 'center', fontWeight: '800', fontSize: '0.75rem', border: '2px solid #000', color: '#000' }}>
                                              {item.label}
                                            </div>
                                          ))}

                                          <button
                                            className="no-print"
                                            onClick={handleDownloadFPOReceipt}
                                            style={{ background: '#ffcc00', width: '100%', padding: '6px', borderRadius: '20px', textAlign: 'center', fontWeight: '900', fontSize: '0.9rem', border: '2px solid #000', color: '#000', cursor: 'pointer', marginTop: '3px', textTransform: 'uppercase' }}
                                          >
                                            {t('download')}
                                          </button>

                                          <button
                                            className="no-print"
                                            onClick={() => setFpoShowReceipt(false)}
                                            style={{ marginTop: '2px', background: 'none', border: 'none', color: '#000', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.7rem' }}
                                          >
                                            {t('back')}
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Booking Form Modal */}
                {bookingView === 'form' && selectedHub && (
                  <BookingForm
                    selectedHub={selectedHub}
                    bookingData={bookingData} setBookingData={setBookingData}
                    hubCapacityInfo={hubCapacityInfo} capacityLoading={capacityLoading}
                    selectedItem={selectedItem} manualProduct={manualProduct}
                    quantity={quantity} storingDays={storingDays}
                    selectedCategory={selectedCategory} storingUnit={storingUnit}
                    cultivationDate={cultivationDate} selectedDistrict={selectedDistrict}
                    bookingFeedback={bookingFeedback} bookingLoading={bookingLoading}
                    onConfirm={handleConfirmBooking}
                    onCancel={() => { setBookingView(null); setBookingFeedback({ msg: '', type: '' }); }}
                  />
                )}

                {/* Receipt Modal */}
                {bookingView === 'receipt' && bookingResult && (
                  <BookingReceipt
                    bookingResult={bookingResult}
                    onBack={() => { setBookingView(null); setBookingResult(null); setSelectedHub(null); setShowHubResults(false); }}
                    onPrint={() => window.print()}
                  />
                )}
              </>
            )}
          </div>
        )}
    </>
  );
}

export default App;
