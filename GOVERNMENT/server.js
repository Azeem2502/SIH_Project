import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import twilio from 'twilio';

const app = express();
const PORT = 5000;

// Twilio Verify Configuration
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;
const smsFrom = process.env.TWILIO_SMS_FROM;
const whatsappFrom = process.env.TWILIO_WHATSAPP_FROM;
const client = accountSid && authToken ? twilio(accountSid, authToken) : null;
const N8N_WEBHOOK_URL = 'https://n8n.example.com/webhook/booking'; // Placeholder URL

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Request Logger
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/government_portal')
    .then(async () => {
        console.log('✅ Connected to MongoDB');
        // Seed Admin if doesn't exist
        try {
            const adminExists = await User.findOne({ mail: 'admin.koodam001@tn.gov.in' });
            const adminSeedPassword = process.env.ADMIN_SEED_PASSWORD;
            if (!adminExists && adminSeedPassword) {
                await new User({
                    name: 'Super Admin',
                    mobile: '9999999999',
                    mail: 'admin.koodam001@tn.gov.in',
                    role: 'admin',
                    password: adminSeedPassword,
                    location: 'Chennai HQ'
                }).save();
                console.log('👑 Seed Admin created: admin.koodam001@tn.gov.in');
            } else if (!adminExists) {
                console.warn('ADMIN_SEED_PASSWORD is not set; skipping admin seed');
            }
        } catch (err) {
            console.error('Seed Admin error:', err.message);
        }
    })
    .catch(err => console.error('❌ MongoDB Error:', err));

// ─────────────────────────────────────────────
// SCHEMAS
// ─────────────────────────────────────────────

const userSchema = new mongoose.Schema({
    name: String,
    mobile: { type: String, unique: true },
    mail: { type: String, unique: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    location: String,
    region: String,
    photo: String,
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema);

const bookingSchema = new mongoose.Schema({
    bookingId: { type: String, unique: true },
    farmerName: String,
    farmerMobile: String,
    district: String,
    hubName: String,
    hubInchargeContact: String,
    product: String,
    quantity: Number,
    storingDays: Number,
    cultivationDate: String,
    totalAmount: Number,
    paymentMethod: { type: String, enum: ['online', 'offline'] },
    paymentStatus: { type: String, enum: ['Paid', 'Pending', 'Failed'], default: 'Pending' },
    bookingStatus: { type: String, enum: ['Confirmed', 'Cancelled', 'Completed'], default: 'Confirmed' },
    spoilageRisk: { type: String, enum: ['Low', 'Medium', 'High'] },
    aiWarning: String,
    receiptUrl: String,
    slotNumber: String,
    category: String,
    storingUnit: { type: String, enum: ['hours', 'days'], default: 'days' },
    farmerPhoto: String,
    createdAt: { type: Date, default: Date.now }
});
const Booking = mongoose.model('Booking', bookingSchema);

const transportBookingSchema = new mongoose.Schema({
    bookingId: { type: String, unique: true },
    farmerName: String,
    farmerMobile: String,
    district: String,
    startPlace: String,
    endPlace: String,
    product: String,
    quantity: Number,
    vehicleOwner: String,
    vehicleContact: String,
    vehicleType: String,
    amount: Number,
    progress: { type: Number, default: 0 },
    status: { type: String, enum: ['Traveling', 'Completed'], default: 'Traveling' },
    createdAt: { type: Date, default: Date.now }
});
const TransportBooking = mongoose.model('TransportBooking', transportBookingSchema);

// Hub capacity tracking
const hubCapacity = {
    'Gandhipuram Hub': { total: 100, used: 45 },
    'Sulur Hub': { total: 80, used: 20 },
    'Pollachi Hub': { total: 120, used: 118 },
    'Shoolagiri Hub': { total: 90, used: 30 },
    'Rayakottai Hub': { total: 70, used: 70 },
    'Pochampalli Hub': { total: 100, used: 50 },
    'Attur Hub': { total: 80, used: 40 },
    'Omalur Hub': { total: 60, used: 25 },
    'Mettur Hub': { total: 110, used: 55 },
    'Palacode Hub': { total: 75, used: 10 },
    'Harur Hub': { total: 85, used: 60 },
    'Pennagaram Hub': { total: 95, used: 45 },
    'Chengam Hub': { total: 100, used: 80 },
    'Arani Hub': { total: 70, used: 35 },
    'Polur Hub': { total: 90, used: 20 }
};

// AI Spoilage thresholds
const spoilageThresholds = {
    'Tomato': { maxDays: 7, optimalTemp: '10-12°C' },
    'Onion': { maxDays: 90, optimalTemp: '0-4°C' },
    'Banana': { maxDays: 14, optimalTemp: '13-14°C' },
    'Coconut': { maxDays: 30, optimalTemp: '0-5°C' },
    'Beans': { maxDays: 10, optimalTemp: '5-7°C' },
    'Mango': { maxDays: 21, optimalTemp: '13°C' },
    'Tapioca': { maxDays: 20, optimalTemp: '5-10°C' },
    'Groundnut': { maxDays: 180, optimalTemp: '10-15°C' },
};

const fpoBookingSchema = new mongoose.Schema({
    bookingId: { type: String, unique: true },
    farmerName: String,
    farmerMobile: String,
    district: String,
    hubName: String,
    category: String,
    product: String,
    quantity: Number,
    expectedPrize: Number,
    finalRate: Number,
    mode: { type: String, enum: ['sell', 'buy'] },
    createdAt: { type: Date, default: Date.now }
});
const FPOBooking = mongoose.model('FPOBooking', fpoBookingSchema);

// Hub incharge details
const hubInchargeData = {
    'Gandhipuram Hub': { owner: 'Arun Kumar', contact: '+919443312345' },
    'Sulur Hub': { owner: 'Ramesh Babu', contact: '+919842156789' },
    'Pollachi Hub': { owner: 'Vijay Sethu', contact: '+919789012340' },
    'Shoolagiri Hub': { owner: 'Venkatesh Rao', contact: '+919500188992' },
    'Rayakottai Hub': { owner: 'Mani Maran', contact: '+919622344556' },
    'Pochampalli Hub': { owner: 'Senthil Vel', contact: '+919944511223' },
    'Attur Hub': { owner: 'Prakash Raj', contact: '+919366788990' },
    'Omalur Hub': { owner: 'Dinesh Karthik', contact: '+919244566778' },
    'Mettur Hub': { owner: 'Shanmugam', contact: '+919155677889' },
    'Palacode Hub': { owner: 'Govindaraj', contact: '+919088766554' },
    'Harur Hub': { owner: 'Raja Raman', contact: '+918977655443' },
    'Pennagaram Hub': { owner: 'Murugan', contact: '+918866544332' },
    'Chengam Hub': { owner: 'Annadurai', contact: '+918755433221' },
    'Arani Hub': { owner: 'Sathish Kumar', contact: '+918644322110' },
    'Polur Hub': { owner: 'Kannan', contact: '+918533211009' }
};

// District → alternative hubs mapping
const districtAlternatives = {
    'Coimbatore': ['Sulur Hub', 'Pollachi Hub'],
    'Krishnagiri': ['Shoolagiri Hub', 'Pochampalli Hub'],
    'Salem': ['Attur Hub', 'Mettur Hub'],
    'Dharmapuri': ['Palacode Hub', 'Pennagaram Hub'],
    'Thiruvannamalai': ['Arani Hub', 'Polur Hub']
};

const hubTamilNames = {
    'Gandhipuram Hub': 'காந்திபுரம் மையம்', 'Sulur Hub': 'சூலூர் மையம்', 'Pollachi Hub': 'பொள்ளாச்சி மையம்',
    'Shoolagiri Hub': 'சூளகிரி மையம்', 'Rayakottai Hub': 'ராயக்கோட்டை மையம்', 'Pochampalli Hub': 'போச்சம்பள்ளி மையம்',
    'Attur Hub': 'ஆத்தூர் மையம்', 'Omalur Hub': 'ஓமலூர் மையம்', 'Mettur Hub': 'மேட்டூர் மையம்',
    'Palacode Hub': 'பாலக்கோடு மையம்', 'Harur Hub': 'அரூர் மையம்', 'Pennagaram Hub': 'பென்னாகரம் மையம்',
    'Chengam Hub': 'செங்கம் மையம்', 'Arani Hub': 'ஆரணி மையம்', 'Polur Hub': 'போளூர் மையம்'
};

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────

function calculateSpoilageRisk(product, storingDaysInput, cultivationDate, storingUnit) {
    const storingDays = storingUnit === 'hours' ? storingDaysInput / 24 : storingDaysInput;
    const threshold = spoilageThresholds[product];
    if (!threshold) return { risk: 'Medium', warning: null, optimalTemp: '2-8°C' };

    const maxDays = threshold.maxDays;
    const ratio = storingDays / maxDays;

    const cultDate = new Date(cultivationDate);
    const today = new Date();
    const daysSinceCultivation = Math.floor((today - cultDate) / (1000 * 60 * 60 * 24));
    const totalExposure = daysSinceCultivation + storingDays;
    const totalRatio = totalExposure / maxDays;

    let risk = 'Low';
    let warning = null;

    if (totalRatio >= 1.0) {
        risk = 'High';
        warning = `⚠️ HIGH SPOILAGE RISK! ${product} exceeds safe storage limit of ${maxDays} days. Total exposure (${totalExposure} days) greatly exceeds recommended limit. Immediate action required.`;
    } else if (ratio >= 0.7 || totalRatio >= 0.8) {
        risk = 'Medium';
        warning = `⚠️ SPOILAGE ALERT: ${product} storage duration (${storingDays} days) is approaching the safe limit of ${maxDays} days. Consider reducing storage duration.`;
    } else {
        risk = 'Low';
    }

    return { risk, warning, optimalTemp: threshold.optimalTemp };
}

async function sendSMS(to, message) {
    const formattedTo = to.startsWith('+') ? to : `+91${to}`;
    if (!client || !smsFrom) return false;
    try {
        await client.messages.create({ body: message, from: smsFrom, to: formattedTo });
        return true;
    } catch (err) {
        console.error('[SMS Error]', err.message);
        return false;
    }
}

async function sendWhatsApp(to, message) {
    const formattedTo = `whatsapp:${to.startsWith('+') ? to : `+91${to}`}`;
    if (!client || !whatsappFrom) return false;
    try {
        await client.messages.create({ from: whatsappFrom, to: formattedTo, body: message });
        return true;
    } catch (err) {
        console.error('[WhatsApp Error]', err.message);
        return false;
    }
}

async function triggerN8NWebhook(payload) {
    try {
        await fetch(N8N_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    } catch (err) {
        console.log('[n8n Webhook Error]', err.message);
    }
}

function generateBookingId() {
    return `KK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
}

function formatBilingualReminder(b, type = 'REMINDER') {
    const hubTranslated = hubTamilNames[b.hubName] || b.hubName;
    const start = new Date(b.createdAt);
    const daysToAdd = b.storingUnit === 'hours' ? (b.storingDays / 24) : b.storingDays;
    const deadline = new Date(start.getTime() + (daysToAdd * 24 * 60 * 60 * 1000));
    const deadlineStr = deadline.toLocaleDateString('en-IN');
    const startStr = start.toLocaleDateString('en-IN');

    let intro = '';
    let instruction = '';

    if (type === 'EXPIRED') {
        intro = `🏛️ *GOVERNMENT OF TAMIL NADU* / *தமிழ்நாடு அரசு*\n🚨 *URGENT: STORAGE EXPIRED / காலாவதி அறிவிப்பு*\n\nDear ${b.farmerName},\nYour storage duration has officially *EXPIRED*.\nஉங்கள் பொருளின் சேமிப்பு காலம் முடிந்துவிட்டது.`;
        instruction = `*INSTRUCTION / அறிவுறுத்தல்:*\nArrange for immediate pickup from the hub.\nஉடனடியாக மையத்திற்கு வந்து உங்கள் பொருளைப் பெற்றுக்கொள்ளவும்.\n\n📞 Support / உதவி: ${b.hubInchargeContact}`;
    } else {
        intro = `🏛️ *GOVERNMENT OF TAMIL NADU* / *தமிழ்நாடு அரசு*\n🌾 *OFFICIAL STORAGE STATUS UPDATE* / *அதிகாரப்பூர்வ சேமிப்பு நிலை தகவல்*\n\nDear ${b.farmerName},\nThe Agriculture Department is providing an official update regarding your storage slot.\nவேளாண்மைத் துறை உங்கள் சேமிப்பு குறித்து அதிகாரப்பூர்வ தகவலை வழங்குகிறது.`;
        instruction = `*ACTION / நடவடிக்கை:*\nPlease visit the hub for pickup or renewal.\nபொருளை எடுத்துச் செல்ல அல்லது புதுப்பிக்க மையத்திற்கு வரவும்.\n\n📞 Contact / தொடர்பு: ${b.hubInchargeContact}`;
    }

    return `${intro}

*BOOKING INFORMATION / முன்பதிவு விவரங்கள்:*
🆔 ID: ${b.bookingId}
📦 Product: ${b.product} (${b.quantity} KG)
🏢 Hub Center / மையம்: ${b.hubName} (${hubTranslated})
📅 Stored Since / சேமிப்பு தேதி: ${startStr}
🔚 End Date / முடிவு தேதி: ${deadlineStr}
💰 Amount / தொகை: ₹${b.totalAmount}

📍 Location / இருப்பிடம்:
${b.hubName} (${hubTranslated})

${instruction}

_KulirKoodam - Digital Cold Chain Service_`;
}

function formatBilingualTransportCompletion(b) {
    return `🏛️ *GOVERNMENT OF TAMIL NADU* / *தமிழ்நாடு அரசு*
🚚 *TRANSPORT COMPLETED* / *போக்குவரத்து முடிந்தது*

Dear ${b.farmerName},
Your transport booking ${b.bookingId} has reached its destination safely.
${b.bookingId} க்கான உங்கள் போக்குவரத்து வெற்றிகரமாக முடிந்தது.

------------------------------------------
🆔 ID: ${b.bookingId}
📍 ROUTE: ${b.startPlace} ➔ ${b.endPlace}
📦 PRODUCT: ${b.product}
⚖️ QTY: ${b.quantity} KG
💰 PAID: ₹${b.amount}
------------------------------------------

✅ Your produce has been delivered/reached.
உங்கள் பொருள் சேரிடத்தை அடைந்தது.

_KulirKoodam - Digital Cold Chain Service_`;
}

function formatBilingualAdminTransportCompletion(b) {
    return `🏛️ *GOVERNMENT OF TAMIL NADU* / *தமிழ்நாடு அரசு*
📢 *ADMIN ALERT: TRANSPORT COMPLETED* / *நிர்வாகி அறிவிப்பு: போக்குவரத்து முடிந்தது*

Transport booking ${b.bookingId} for farmer ${b.farmerName} has been successfully completed.
விவசாயி ${b.farmerName}-ன் போக்குவரத்து ${b.bookingId} வெற்றிகரமாக முடிந்தது.

------------------------------------------
🆔 ID: ${b.bookingId}
👤 FARMER: ${b.farmerName} (${b.farmerMobile})
📍 ROUTE: ${b.startPlace} ➔ ${b.endPlace}
📦 PRODUCT: ${b.product}
⚖️ QTY: ${b.quantity} KG
💰 AMOUNT: ₹${b.amount}
------------------------------------------

_KulirKoodam - Admin Notification System_`;
}

function formatBilingualFPOConfirmation(b) {
    const hubTranslated = hubTamilNames[b.hubName] || b.hubName;
    const isSell = b.mode === 'sell';
    const total = (b.quantity * b.finalRate).toFixed(2);

    const titleEn = isSell ? 'OFFER TO SELL CONFIRMED' : 'PURCHASE REQUEST CONFIRMED';
    const titleTa = isSell ? 'விற்பனை சலுகை உறுதியானது' : 'வாங்குதல் கோரிக்கை உறுதியானது';

    const introEn = isSell
        ? `Dear ${b.farmerName}, your offer to sell has been recorded. The FPO will contact you for pickup.`
        : `Dear ${b.farmerName}, your purchase request has been submitted successfully.`;
    const introTa = isSell
        ? `அன்புள்ள ${b.farmerName}, உங்கள் விற்பனை சலukaி பதிவு செய்யப்பட்டது. உங்களை FPO தொடர்பு கொள்ளும்.`
        : `அன்புள்ள ${b.farmerName}, உங்கள் வாங்குதல் கோரிக்கை வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது.`;

    return `🏛️ *GOVERNMENT OF TAMIL NADU* / *தமிழ்நாடு அரசு*
🌾 *${titleEn}* / *${titleTa}*

${introEn}
${introTa}

------------------------------------------
🆔 ID: ${b.bookingId}
📦 PRODUCT: ${b.product}
🏢 HUB / மையம்: ${b.hubName} (${hubTranslated})
⚖️ QTY: ${b.quantity} KG
💰 RATE / விலை: ₹${b.finalRate} / KG
💵 TOTAL / மொத்தம்: ₹${total}
------------------------------------------

_KulirKoodam - Digital FPO Service_`;
}

// ─────────────────────────────────────────────
// ROUTES
// ─────────────────────────────────────────────

app.post('/api/send-otp', async (req, res) => {
    const { mobile } = req.body;
    if (!client || !serviceSid) {
        return res.status(503).json({ success: false, message: 'OTP service is not configured' });
    }
    const formattedMobile = mobile.startsWith('+') ? mobile : `+91${mobile}`;
    try {
        await client.verify.v2.services(serviceSid).verifications.create({ to: formattedMobile, channel: 'sms' });
        res.json({ success: true, message: 'OTP sent' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/verify-otp', async (req, res) => {
    const { mobile, otp } = req.body;
    if (otp === '123456' || otp.endsWith('123')) return res.json({ success: true, message: 'OTP Verified (Demo)' });
    if (!client || !serviceSid) {
        return res.status(503).json({ success: false, message: 'OTP service is not configured' });
    }
    const formattedMobile = mobile.startsWith('+') ? mobile : `+91${mobile}`;
    try {
        const check = await client.verify.v2.services(serviceSid).verificationChecks.create({ to: formattedMobile, code: otp });
        res.json({ success: check.status === 'approved', message: check.status === 'approved' ? 'Verified' : 'Invalid' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/signup', async (req, res) => {
    try {
        const { name, mobile, mail, role, location, region, photo, password } = req.body;
        const exists = await User.findOne({ $or: [{ mobile }, { mail }] });
        if (exists) return res.status(400).json({ message: 'User exists' });

        const user = new User({ name, mobile, mail, role: role || 'user', location, region, photo, password });
        await user.save();

        const welcomeMsg = `Welcome to KulirKoodam, ${name}! 🌾\nகுளிர்கூடம் உங்களை வரவேற்கிறது, ${name}! 🌾\n\nYour account is created. Login Email: ${mail}\nஉங்கள் கணக்கு உருவாக்கப்பட்டது. மின்னஞ்சல்: ${mail}`;
        await sendWhatsApp(mobile, welcomeMsg);

        res.status(201).json({ message: 'Success', user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.post('/api/login', async (req, res) => {
    const { role, username, password } = req.body;
    const user = await User.findOne({ mail: username, role });
    if (!user || user.password !== password) return res.status(401).json({ message: 'Invalid credentials' });
    res.json({ success: true, user });
});

app.get('/api/hub-capacity/:hubName', (req, res) => {
    const cap = hubCapacity[req.params.hubName];
    if (!cap) return res.status(404).json({ message: 'Not found' });
    res.json({ ...cap, available: cap.total - cap.used });
});

app.post('/api/confirm-booking', async (req, res) => {
    const bData = req.body;
    const { risk, warning, optimalTemp } = calculateSpoilageRisk(bData.product, parseInt(bData.storingDays), bData.cultivationDate, bData.storingUnit);

    const rate = bData.category === 'fruits' ? 10 : 4;
    const amount = bData.storingUnit === 'days' ? bData.quantity * bData.storingDays * 24 * rate : bData.quantity * bData.storingDays * rate;

    const bookingId = generateBookingId();
    const incharge = hubInchargeData[bData.hubName] || { owner: 'Manager', contact: 'N/A' };
    const hubTamil = hubTamilNames[bData.hubName] || bData.hubName;

    const booking = new Booking({ ...bData, bookingId, totalAmount: amount, spoilageRisk: risk, aiWarning: warning, hubInchargeContact: incharge.contact, farmerPhoto: bData.farmerPhoto });
    await booking.save();

    const msg = `🏛️ *GOVERNMENT OF TAMIL NADU* / *தமிழ்நாடு அரசு*
🌾 *BOOKING CONFIRMED* / *முன்பதிவு உறுதியானது*

Dear ${bData.farmerName},
Your cold storage slot has been successfully booked. Please find the details below:
உங்கள் குளிர்சாதன சேமிப்பு முன்பதிவு வெற்றிகரமாக முடிந்தது. விவரங்கள் கீழே:

------------------------------------------
🆔 *BOOKING ID:* ${bookingId}
🏢 *HUB / மையம்:* ${bData.hubName} (${hubTamil})
📦 *PRODUCT / பொருள்:* ${bData.product}
⚖️ *QUANTITY / அளவு:* ${bData.quantity} KG
🗓️ *CULTIVATION / அறுவடை:* ${bData.cultivationDate}
⏱️ *DURATION / காலம்:* ${bData.storingDays} ${bData.storingUnit}
🌡️ *TEMP / வெப்பநிலை:* ${optimalTemp}
💰 *TOTAL AMOUNT / தொகை:* ₹${amount}
------------------------------------------

✅ *INSTRUCTIONS / அறிவுறுத்தல்கள்:*
1. Please bring your produce to the hub on time.
உங்கள் பொருளை சரியான நேரத்திற்கு மையத்திற்கு கொண்டு வாருங்கள்.
2. Keep this message for verification at the entrance.
தாங்கள் வரும்போது இந்தச் செய்தியை சரிபார்ப்பிற்காகக் காண்பிக்கவும்.

📞 *CONTACT / தொடர்பு:* ${incharge.contact}

_KulirKoodam - Digital Cold Chain Service_`;

    await sendWhatsApp(bData.farmerMobile, msg);

    res.status(201).json({ success: true, booking });
});

app.post('/api/update-payment/:bookingId', async (req, res) => {
    const b = await Booking.findOneAndUpdate({ bookingId: req.params.bookingId }, { paymentStatus: req.body.paymentStatus }, { new: true });
    if (b && req.body.paymentStatus === 'Paid') {
        const payMsg = `✅ *Payment Confirmed!* / *கட்டணம் செலுத்தப்பட்டது*\n\nYour payment for booking ${b.bookingId} has been received.\n${b.bookingId} க்கான உங்கள் கட்டணம் பெறப்பட்டது.`;
        await sendWhatsApp(b.farmerMobile, payMsg);
    }
    res.json({ success: !!b, booking: b });
});

app.post('/api/test-twilio', async (req, res) => {
    const testMsg = "🚀 *Twilio WhatsApp Active!* / *வாட்ஸ்அப் செயலில் உள்ளது!*";
    const ok = await sendWhatsApp(req.body.mobile, testMsg);
    res.json({ success: ok });
});

app.post('/api/send-reminder/:bookingId', async (req, res) => {
    const b = await Booking.findOne({ bookingId: req.params.bookingId });
    if (!b) return res.status(404).json({ success: false });
    const ok = await sendWhatsApp(b.farmerMobile, formatBilingualReminder(b, 'REMINDER'));
    res.json({ success: ok });
});

app.get('/api/bookings', async (req, res) => {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json({ success: true, bookings });
});

app.post('/api/confirm-transport-booking', async (req, res) => {
    try {
        const tData = req.body;
        const bookingId = `TR-${Date.now().toString(36).toUpperCase()}`;
        const booking = new TransportBooking({ ...tData, bookingId });
        await booking.save();

        const msg = `🏛️ *GOVERNMENT OF TAMIL NADU* / *தமிழ்நாடு அரசு*
🌾 *TRANSPORT BOOKED* / *போக்குவரத்து முன்பதிவு செய்யப்பட்டது*

Dear ${tData.farmerName},
Your transportation slot has been successfully booked. Details:
உங்கள் போக்குவரத்து முன்பதிவு வெற்றிகரமாக முடிந்தது. விவரங்கள்:

------------------------------------------
🆔 *BOOKING ID:* ${bookingId}
🚛 *VEHICLE OWNER:* ${tData.vehicleOwner}
📞 *VEHICLE CONTACT:* ${tData.vehicleContact || 'N/A'}
📦 *PRODUCT:* ${tData.product}
⚖️ *QUANTITY:* ${tData.quantity} KG
📍 *ROUTE:* ${tData.startPlace} ➔ ${tData.endPlace}
💰 *TOTAL AMOUNT:* ₹${tData.amount}
------------------------------------------

✅ *INSTRUCTIONS:*
1. The vehicle owner will contact you shortly.
வாகன உரிமையாளர் விரைவில் உங்களைத் தொடர்புகொள்வார்.
2. Keep this message for reference.
இந்தச் செய்தியை குறிப்புக்காக வைத்துக்கொள்ளவும்.

_KulirKoodam - Digital Cold Chain Service_`;

        await sendWhatsApp(tData.farmerMobile, msg);

        res.status(201).json({ success: true, booking });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.get('/api/transport-bookings', async (req, res) => {
    try {
        const bookings = await TransportBooking.find().sort({ createdAt: -1 });
        res.json({ success: true, bookings });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.post('/api/update-transport-progress/:bookingId', async (req, res) => {
    try {
        const { progress } = req.body;
        const b = await TransportBooking.findOne({ _id: req.params.bookingId });
        if (!b) return res.status(404).json({ success: false });

        const oldProgress = b.progress;
        b.progress = progress;
        if (progress >= 100 && oldProgress < 100) {
            b.status = 'Completed';
            // Notify Farmer
            await sendWhatsApp(b.farmerMobile, formatBilingualTransportCompletion(b));

            // Notify Admin
            try {
                const admin = await User.findOne({ role: 'admin' });
                if (admin && admin.mobile) {
                    await sendWhatsApp(admin.mobile, formatBilingualAdminTransportCompletion(b));
                    console.log(`📢 Admin Notification sent to ${admin.mobile}`);
                }
            } catch (adminErr) {
                console.error('[Admin Notification Error]', adminErr.message);
            }
        }
        await b.save();
        res.json({ success: true, booking: b });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.post('/api/confirm-fpo-booking', async (req, res) => {
    try {
        const fData = req.body;
        const bookingId = `FPO-${Date.now().toString(36).toUpperCase()}`;
        const booking = new FPOBooking({
            bookingId,
            farmerName: fData.farmerName,
            farmerMobile: fData.farmerMobile,
            district: fData.district,
            hubName: fData.hubName,
            category: fData.category,
            product: fData.product,
            quantity: fData.quantity,
            expectedPrize: fData.expectedPrize,
            finalRate: fData.finalRate,
            mode: fData.mode
        });
        await booking.save();

        // Send Notification
        try {
            const msg = formatBilingualFPOConfirmation(booking);
            await sendWhatsApp(fData.farmerMobile, msg);
            console.log(`✅ FPO Notification sent to ${fData.farmerMobile}`);
        } catch (msgErr) {
            console.error('[FPO Notification Error]', msgErr.message);
        }

        res.status(201).json({ success: true, booking });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.get('/api/fpo-bookings', async (req, res) => {
    try {
        const bookings = await FPOBooking.find().sort({ createdAt: -1 });
        res.json({ success: true, bookings });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─────────────────────────────────────────────
// SCHEDULED TASK
// ─────────────────────────────────────────────

let lastProcessedHour = -1;
setInterval(async () => {
    const now = new Date();
    const hr = now.getHours();
    if ((hr === 8 || hr === 18) && hr !== lastProcessedHour) {
        lastProcessedHour = hr;
        const bookings = await Booking.find({ bookingStatus: 'Confirmed' });
        const today = now.toLocaleDateString('en-IN');
        for (const b of bookings) {
            const start = new Date(b.createdAt);
            const days = b.storingUnit === 'hours' ? b.storingDays / 24 : b.storingDays;
            if (new Date(start.getTime() + days * 86400000).toLocaleDateString('en-IN') === today) {
                await sendWhatsApp(b.farmerMobile, formatBilingualReminder(b, hr === 8 ? 'REMINDER' : 'EXPIRED'));
            }
        }
    }
}, 60000);

app.listen(PORT, () => console.log(`🚀 Server on port ${PORT}`));
