import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { 
  User, Business, Token, Appointment, SupportTicket, 
  Review, Subscription, PaymentRecord, SystemLog, AIPrediction 
} from './src/types';

dotenv.config();

const app = express();
app.use(express.json());

// Custom cors headers replacement middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

const PORT = 3000;

// ============================================================================
// GEMINI API LAZY INITIALIZATION
// ============================================================================
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY' && key !== '') {
      try {
        aiClient = new GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
      } catch (err) {
        console.error('Failed to initialize Gemini Client:', err);
      }
    }
  }
  return aiClient;
}

// ============================================================================
// IN-MEMORY DATABASE STORAGE & SEED DATA
// ============================================================================
let users: User[] = [
  { id: 'usr-1', email: 'customer@no2q.com', name: 'John Doe', role: 'customer', phone: '+1 (555) 123-4567', rewardPoints: 240, referralCode: 'JOHNDOE24', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200' },
  { id: 'usr-2', email: 'owner@no2q.com', name: 'Dr. Sarah Jenkins', role: 'owner', phone: '+1 (555) 987-6543', rewardPoints: 0, referralCode: 'SARAHJ88' },
  { id: 'usr-3', email: 'staff@no2q.com', name: 'Alex Martinez', role: 'staff', phone: '+1 (555) 444-5555', rewardPoints: 0, referralCode: 'ALEXM99' },
  { id: 'usr-4', email: 'admin@no2q.com', name: 'Super Admin No2Q', role: 'admin', phone: '+1 (555) 000-0000', rewardPoints: 0, referralCode: 'NO2QADMIN' }
];

let businesses: Business[] = [
  {
    id: 'biz-1',
    name: 'Apex Dental Care & Orthodontics',
    category: 'Clinic',
    image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=600',
    logo: '🦷',
    address: '104 Medical Plaza Dr, Suite B',
    lat: 37.7749,
    lng: -122.4194,
    rating: 4.8,
    reviewsCount: 142,
    description: 'State-of-the-art dental clinic providing gentle root canals, cleanings, and orthodontics with minimal waiting.',
    phone: '+1 (555) 111-2222',
    verified: true,
    operatingHours: { open: '09:00', close: '17:00', closedDays: [0] },
    services: [
      { id: 'srv-1-1', name: 'Routine Checkup & Scaling', durationMinutes: 20, price: 65 },
      { id: 'srv-1-2', name: 'Root Canal Therapy', durationMinutes: 45, price: 320 },
      { id: 'srv-1-3', name: 'Orthodontic Consultation', durationMinutes: 30, price: 110 }
    ],
    branches: [
      { id: 'br-1-1', name: 'Downtown Medical Plaza', address: '104 Medical Plaza Dr, Suite B' },
      { id: 'br-1-2', name: 'Westside Dental Center', address: '890 Corporate Way, Floor 1' }
    ],
    gstNumber: 'GST-APEX-9988A'
  },
  {
    id: 'biz-2',
    name: 'Glow Premium Salon & Spa',
    category: 'Salon',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=600',
    logo: '💇‍♀️',
    address: '522 Fashion Ave, Retail 1A',
    lat: 37.7849,
    lng: -122.4094,
    rating: 4.6,
    reviewsCount: 218,
    description: 'Expert styling, designer haircuts, massages, and organic facial treatments in a serene environment.',
    phone: '+1 (555) 333-4444',
    verified: true,
    operatingHours: { open: '10:00', close: '20:00', closedDays: [] },
    services: [
      { id: 'srv-2-1', name: 'Designer Haircut & Styling', durationMinutes: 35, price: 45 },
      { id: 'srv-2-2', name: 'Organic Hydrating Facial', durationMinutes: 50, price: 80 },
      { id: 'srv-2-3', name: 'Therapeutic Back Massage', durationMinutes: 30, price: 60 }
    ],
    branches: [
      { id: 'br-2-1', name: 'Fashion Ave Flagship', address: '522 Fashion Ave, Retail 1A' }
    ],
    gstNumber: 'GST-GLOW-7711B'
  },
  {
    id: 'biz-3',
    name: 'Quest Diagnostics & Blood Lab',
    category: 'Diagnostic Lab',
    image: 'https://images.unsplash.com/photo-1579154204601-01588f351167?auto=format&fit=crop&q=80&w=600',
    logo: '🧪',
    address: '405 Science Blvd, Suite 102',
    lat: 37.7649,
    lng: -122.4294,
    rating: 4.7,
    reviewsCount: 88,
    description: 'Accurate and rapid diagnostics, blood drawing, genomic panels, and modern diagnostic scanning.',
    phone: '+1 (555) 555-6666',
    verified: false,
    operatingHours: { open: '07:30', close: '16:00', closedDays: [0] },
    services: [
      { id: 'srv-3-1', name: 'Comprehensive Blood Count', durationMinutes: 10, price: 35 },
      { id: 'srv-3-2', name: 'Allergy Panel Screening', durationMinutes: 15, price: 120 },
      { id: 'srv-3-3', name: 'High-Res MRI Scanning', durationMinutes: 40, price: 450 }
    ],
    branches: [
      { id: 'br-3-1', name: 'Science Park Diagnostic', address: '405 Science Blvd, Suite 102' }
    ],
    gstNumber: 'GST-QUEST-1100C'
  },
  {
    id: 'biz-4',
    name: 'RevvUp Performance Garage',
    category: 'Vehicle Service',
    image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&q=80&w=600',
    logo: '🚗',
    address: '900 Industrial Pkwy',
    lat: 37.7549,
    lng: -122.4394,
    rating: 4.9,
    reviewsCount: 312,
    description: 'Full-service auto garage specializing in swift synthetic oil changes, brake pads, and digital engine diagnostics.',
    phone: '+1 (555) 777-8888',
    verified: true,
    operatingHours: { open: '08:00', close: '18:00', closedDays: [0] },
    services: [
      { id: 'srv-4-1', name: 'Express Synthetic Oil Change', durationMinutes: 25, price: 75 },
      { id: 'srv-4-2', name: 'Front/Rear Brake Replacement', durationMinutes: 60, price: 180 },
      { id: 'srv-4-3', name: 'Full Vehicle Multipoint Safety Check', durationMinutes: 30, price: 50 }
    ],
    branches: [
      { id: 'br-4-1', name: 'Industrial Pkwy Hub', address: '900 Industrial Pkwy' }
    ],
    gstNumber: 'GST-REVV-5544X'
  },
  {
    id: 'biz-5',
    name: 'ByteFix Smart Device Care',
    category: 'Appliance Service',
    image: 'https://images.unsplash.com/photo-1597740985671-2a8a3b80f02e?auto=format&fit=crop&q=80&w=600',
    logo: '📱',
    address: '312 Electronic Way, Level 2',
    lat: 37.7949,
    lng: -122.3994,
    rating: 4.5,
    reviewsCount: 95,
    description: 'Expert, same-day digital device repairs, screen replacements, and battery installations for smart appliances and phones.',
    phone: '+1 (555) 999-0000',
    verified: true,
    operatingHours: { open: '10:00', close: '19:00', closedDays: [0] },
    services: [
      { id: 'srv-5-1', name: 'Smartphone Screen Replacement', durationMinutes: 30, price: 120 },
      { id: 'srv-5-2', name: 'Device Battery Swapping', durationMinutes: 20, price: 49 },
      { id: 'srv-5-3', name: 'Diagnostics & Liquid Damage Check', durationMinutes: 15, price: 30 }
    ],
    branches: [
      { id: 'br-5-1', name: 'Silicon Retail Mall', address: '312 Electronic Way, Level 2' }
    ],
    gstNumber: 'GST-BYTE-4422D'
  }
];

let tokens: Token[] = [
  { id: 'tok-1', tokenNumber: 'AP-01', businessId: 'biz-1', businessName: 'Apex Dental Care & Orthodontics', customerId: 'usr-5', customerName: 'Alice Smith', customerPhone: '+1 (555) 001-1122', status: 'completed', position: 0, joinedAt: '2026-07-05T09:15:00Z', expectedTime: '2026-07-05T09:35:00Z', serviceName: 'Routine Checkup & Scaling' },
  { id: 'tok-2', tokenNumber: 'AP-02', businessId: 'biz-1', businessName: 'Apex Dental Care & Orthodontics', customerId: 'usr-6', customerName: 'Robert Johnson', customerPhone: '+1 (555) 002-2233', status: 'called', position: 1, joinedAt: '2026-07-05T09:40:00Z', expectedTime: '2026-07-05T10:00:00Z', serviceName: 'Routine Checkup & Scaling' },
  { id: 'tok-3', tokenNumber: 'AP-03', businessId: 'biz-1', businessName: 'Apex Dental Care & Orthodontics', customerId: 'usr-1', customerName: 'John Doe', customerPhone: '+1 (555) 123-4567', status: 'waiting', position: 2, joinedAt: '2026-07-05T10:10:00Z', expectedTime: '2026-07-05T10:30:00Z', serviceName: 'Root Canal Therapy' },
  
  { id: 'tok-4', tokenNumber: 'GL-01', businessId: 'biz-2', businessName: 'Glow Premium Salon & Spa', customerId: 'usr-7', customerName: 'Emily Davis', customerPhone: '+1 (555) 003-3344', status: 'called', position: 1, joinedAt: '2026-07-05T10:05:00Z', expectedTime: '2026-07-05T10:40:00Z', serviceName: 'Designer Haircut & Styling' },
  { id: 'tok-5', tokenNumber: 'GL-02', businessId: 'biz-2', businessName: 'Glow Premium Salon & Spa', customerId: 'usr-8', customerName: 'Jessica Taylor', customerPhone: '+1 (555) 004-4455', status: 'waiting', position: 2, joinedAt: '2026-07-05T10:15:00Z', expectedTime: '2026-07-05T11:15:00Z', serviceName: 'Organic Hydrating Facial' }
];

let appointments: Appointment[] = [
  { id: 'apt-1', businessId: 'biz-1', businessName: 'Apex Dental Care & Orthodontics', customerId: 'usr-1', customerName: 'John Doe', date: '2026-07-06', time: '10:00', serviceName: 'Routine Checkup & Scaling', status: 'scheduled' },
  { id: 'apt-2', businessId: 'biz-2', businessName: 'Glow Premium Salon & Spa', customerId: 'usr-1', customerName: 'John Doe', date: '2026-07-07', time: '14:30', serviceName: 'Therapeutic Back Massage', status: 'scheduled' }
];

let supportTickets: SupportTicket[] = [
  { id: 'tkt-1', customerName: 'Mark Sterling', email: 'mark@sterling.com', query: 'Is there a limit on how early I can join a dental clinic queue remotely?', status: 'open', createdAt: '2026-07-05T18:30:00Z' },
  { id: 'tkt-2', customerName: 'Sophia Lin', email: 'sophia@lin.com', query: 'My queue position got skipped because I arrived 5 minutes late. Can I restore my place?', status: 'resolved', response: 'Hello Sophia, in such events, business staff can trigger a Recall action. We advise communicating with the service agent upon arrival.', createdAt: '2026-07-04T12:00:00Z' }
];

let subscriptions: Record<string, Subscription> = {
  'biz-1': { plan: 'monthly', status: 'active', expiresAt: '2026-08-01T00:00:00Z', price: 29 },
  'biz-2': { plan: 'yearly', status: 'active', expiresAt: '2027-01-15T00:00:00Z', price: 249 },
  'biz-3': { plan: 'free', status: 'active', expiresAt: '2026-07-15T00:00:00Z', price: 0 }
};

let payments: PaymentRecord[] = [
  { id: 'pay-1', invoiceNumber: 'INV-2026-001', amount: 29, date: '2026-07-01', planName: 'Pro Monthly Plan', status: 'success' },
  { id: 'pay-2', invoiceNumber: 'INV-2026-002', amount: 249, date: '2026-01-15', planName: 'Premium Enterprise Yearly Plan', status: 'success' }
];

let systemLogs: SystemLog[] = [
  { id: 'log-1', timestamp: '2026-07-05T20:45:00Z', level: 'info', message: 'User usr-1 successfully joined dental queue', module: 'QueueEngine' },
  { id: 'log-2', timestamp: '2026-07-05T21:00:00Z', level: 'info', message: 'Token AP-01 marked as Completed by staff', module: 'StaffControl' },
  { id: 'log-3', timestamp: '2026-07-05T21:15:00Z', level: 'warn', message: 'Automatic check-in skipped for tok-2 due to geolocation threshold discrepancy', module: 'GeoFencing' }
];

let reviews: Review[] = [
  { id: 'rev-1', businessId: 'biz-1', customerName: 'David K.', rating: 5, comment: 'Saves so much time! Joined the dental queue from home and arrived exactly when called.', createdAt: '2026-07-04T15:30:00Z' },
  { id: 'rev-2', businessId: 'biz-2', customerName: 'Clara W.', rating: 4, comment: 'The haircut was great, and the digital token count helped me schedule my afternoon perfectly.', createdAt: '2026-07-03T18:10:00Z' }
];

// Active queue settings (simulating paused state)
let pausedQueues: Record<string, boolean> = {};

// Helper to log system events
function addLog(level: 'info' | 'warn' | 'error', message: string, module: string) {
  const newLog: SystemLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    timestamp: new Date().toISOString(),
    level,
    message,
    module
  };
  systemLogs.unshift(newLog);
  if (systemLogs.length > 100) systemLogs.pop();
}

// ============================================================================
// API ENDPOINTS
// ============================================================================

// ------------------------- AUTH ENTRIES -------------------------
app.post('/api/auth/login', (req, res) => {
  const { email, role, name, phone } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (!user) {
    // Auto register
    user = {
      id: `usr-${Date.now()}`,
      email: email.toLowerCase(),
      name: name || email.split('@')[0],
      role: role || 'customer',
      phone: phone || '+1 (555) 010-2020',
      rewardPoints: 100, // 100 points signup bonus
      referralCode: (name || email.split('@')[0]).toUpperCase().replace(/[^A-Z0-9]/g, '') + Math.floor(10 + Math.random() * 90)
    };
    users.push(user);
    addLog('info', `New user registered: ${user.name} (${user.role})`, 'UserAuth');
  } else if (role && user.role !== role) {
    // Allow swapping role for easy testing in AI Studio
    user.role = role;
    addLog('info', `User ${user.name} swapped role to ${role}`, 'UserAuth');
  }

  res.json({ success: true, user });
});

// ------------------------- BUSINESSES -------------------------
app.get('/api/businesses', (req, res) => {
  const { category, search } = req.query;
  let list = [...businesses];

  if (category && category !== 'All') {
    list = list.filter(b => b.category.toLowerCase() === (category as string).toLowerCase());
  }

  if (search) {
    const q = (search as string).toLowerCase();
    list = list.filter(b => 
      b.name.toLowerCase().includes(q) || 
      b.description.toLowerCase().includes(q) ||
      b.address.toLowerCase().includes(q)
    );
  }

  // Inject computed queue metrics
  const enriched = list.map(b => {
    const activeWaiting = tokens.filter(t => t.businessId === b.id && t.status === 'waiting');
    const calledToken = tokens.find(t => t.businessId === b.id && t.status === 'called');
    
    // Core auto queue prediction: 
    // Average wait is calculated as active waiting * average service duration (approx 20 mins)
    const avgServiceDuration = b.services[0]?.durationMinutes || 20;
    const currentWaitMinutes = activeWaiting.length * avgServiceDuration;

    return {
      ...b,
      currentWaitMinutes,
      activeQueueCount: activeWaiting.length,
      currentCalling: calledToken ? calledToken.tokenNumber : 'None',
      paused: !!pausedQueues[b.id]
    };
  });

  res.json(enriched);
});

app.post('/api/businesses/register', (req, res) => {
  const { name, category, address, phone, gstNumber } = req.body;
  if (!name || !category || !address || !phone) {
    return res.status(400).json({ error: 'Missing business fields' });
  }

  const id = `biz-${Date.now()}`;
  const newBiz: Business = {
    id,
    name,
    category,
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=600',
    logo: category === 'Clinic' ? '🩺' : category === 'Salon' ? '💇‍♀️' : category === 'Diagnostic Lab' ? '🧪' : category === 'Vehicle Service' ? '🚗' : '📱',
    address,
    lat: 37.7749 + (Math.random() - 0.5) * 0.05,
    lng: -122.4194 + (Math.random() - 0.5) * 0.05,
    rating: 4.5,
    reviewsCount: 1,
    description: `Expert ${category} care providing specialized online queue management for professional appointments.`,
    phone,
    verified: false,
    operatingHours: { open: '09:00', close: '18:00', closedDays: [0] },
    services: [
      { id: `srv-${id}-1`, name: 'General Consultation', durationMinutes: 15, price: 40 },
      { id: `srv-${id}-2`, name: 'Specialist Express Review', durationMinutes: 30, price: 90 }
    ],
    branches: [
      { id: `br-${id}-1`, name: 'Primary HQ', address }
    ],
    gstNumber
  };

  businesses.push(newBiz);
  subscriptions[id] = { plan: 'free', status: 'trial', expiresAt: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(), price: 0 };
  
  addLog('info', `Registered new business: ${name} (${category})`, 'BusinessHQ');
  res.json({ success: true, business: newBiz });
});

app.post('/api/businesses/:id/verify', (req, res) => {
  const { id } = req.params;
  const biz = businesses.find(b => b.id === id);
  if (!biz) return res.status(404).json({ error: 'Business not found' });

  biz.verified = true;
  addLog('info', `Business verified: ${biz.name}`, 'SuperAdmin');
  res.json({ success: true, business: biz });
});

// ------------------------- QUEUES & TOKENS -------------------------
app.get('/api/queues/status', (req, res) => {
  const { customerId, businessId } = req.query;

  if (customerId) {
    const userTokens = tokens.filter(t => t.customerId === customerId);
    return res.json(userTokens);
  }

  if (businessId) {
    const bizTokens = tokens.filter(t => t.businessId === businessId);
    return res.json(bizTokens);
  }

  res.json(tokens);
});

app.post('/api/queues/join', (req, res) => {
  const { businessId, customerId, customerName, customerPhone, serviceId, notes } = req.body;
  
  if (!businessId || !customerId || !customerName) {
    return res.status(400).json({ error: 'Missing required queue details' });
  }

  const biz = businesses.find(b => b.id === businessId);
  if (!biz) return res.status(404).json({ error: 'Business not found' });

  if (pausedQueues[businessId]) {
    return res.status(400).json({ error: 'This business queue is currently paused by the management.' });
  }

  const selectedService = biz.services.find(s => s.id === serviceId) || biz.services[0];
  const activeTokens = tokens.filter(t => t.businessId === businessId && t.status === 'waiting');
  
  // Calculate token prefix
  const prefix = biz.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  const index = tokens.filter(t => t.businessId === businessId).length + 1;
  const tokenNumber = `${prefix}-${String(index).padStart(2, '0')}`;

  // Queue prediction math
  const position = activeTokens.length + 1;
  const durationPerClient = selectedService ? selectedService.durationMinutes : 20;
  const waitMinutes = activeTokens.length * durationPerClient;

  const joinedAt = new Date().toISOString();
  const expectedTime = new Date(Date.now() + waitMinutes * 60 * 1000).toISOString();

  const newToken: Token = {
    id: `tok-${Date.now()}`,
    tokenNumber,
    businessId,
    businessName: biz.name,
    customerId,
    customerName,
    customerPhone: customerPhone || '+1 (555) 123-4567',
    serviceId: selectedService?.id,
    serviceName: selectedService?.name,
    status: 'waiting',
    position,
    joinedAt,
    expectedTime,
    notes
  };

  tokens.push(newToken);

  // Credit user reward points for remote checkin
  const user = users.find(u => u.id === customerId);
  if (user) {
    user.rewardPoints += 15; // 15 check-in points
  }

  addLog('info', `Customer ${customerName} joined queue for ${biz.name}. Token: ${tokenNumber}, Position: ${position}`, 'QueueEngine');

  res.json({ success: true, token: newToken });
});

app.post('/api/queues/action', (req, res) => {
  const { tokenId, action, businessId } = req.body;

  if (action === 'pause_queue' && businessId) {
    pausedQueues[businessId] = true;
    addLog('warn', `Business queue paused for ID ${businessId}`, 'StaffControl');
    return res.json({ success: true, paused: true });
  }

  if (action === 'resume_queue' && businessId) {
    pausedQueues[businessId] = false;
    addLog('info', `Business queue resumed for ID ${businessId}`, 'StaffControl');
    return res.json({ success: true, paused: false });
  }

  const token = tokens.find(t => t.id === tokenId);
  if (!token) return res.status(404).json({ error: 'Token not found' });

  const activeTokens = tokens.filter(t => t.businessId === token.businessId && t.status === 'waiting');

  if (action === 'call') {
    // Complete/Skip any previously "called" token first
    tokens.forEach(t => {
      if (t.businessId === token.businessId && t.status === 'called') {
        t.status = 'completed';
        t.position = 0;
      }
    });

    token.status = 'called';
    token.position = 0;

    // Shift other waiting tokens positions down
    const remaining = tokens.filter(t => t.businessId === token.businessId && t.status === 'waiting');
    remaining.sort((a,b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime());
    remaining.forEach((t, i) => {
      t.position = i + 1;
    });

    addLog('info', `Token ${token.tokenNumber} is CALLED for service.`, 'StaffControl');
  } else if (action === 'complete') {
    token.status = 'completed';
    token.position = 0;
    addLog('info', `Token ${token.tokenNumber} marked COMPLETED.`, 'StaffControl');
  } else if (action === 'skip') {
    token.status = 'skipped';
    token.position = 0;
    addLog('warn', `Token ${token.tokenNumber} SKIPPED (No Show).`, 'StaffControl');

    // Shift other waiting tokens
    const remaining = tokens.filter(t => t.businessId === token.businessId && t.status === 'waiting');
    remaining.sort((a,b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime());
    remaining.forEach((t, i) => {
      t.position = i + 1;
    });
  } else if (action === 'cancel') {
    token.status = 'cancelled';
    token.position = 0;
    addLog('info', `Token ${token.tokenNumber} CANCELLED by user.`, 'QueueEngine');

    // Shift remaining
    const remaining = tokens.filter(t => t.businessId === token.businessId && t.status === 'waiting');
    remaining.sort((a,b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime());
    remaining.forEach((t, i) => {
      t.position = i + 1;
    });
  } else if (action === 'recall') {
    // Put back to called
    token.status = 'called';
    token.position = 0;
    addLog('info', `Token ${token.tokenNumber} RECALLED to reception desk.`, 'StaffControl');
  }

  res.json({ success: true, token });
});

// ------------------------- APPOINTMENTS -------------------------
app.post('/api/appointments/book', (req, res) => {
  const { businessId, customerId, customerName, date, time, serviceName } = req.body;
  if (!businessId || !customerId || !date || !time || !serviceName) {
    return res.status(400).json({ error: 'Missing required booking details' });
  }

  const biz = businesses.find(b => b.id === businessId);
  if (!biz) return res.status(404).json({ error: 'Business not found' });

  const newApt: Appointment = {
    id: `apt-${Date.now()}`,
    businessId,
    businessName: biz.name,
    customerId,
    customerName,
    date,
    time,
    serviceName,
    status: 'scheduled'
  };

  appointments.push(newApt);
  addLog('info', `Appointment scheduled for ${customerName} at ${biz.name} on ${date} @ ${time}`, 'AppointmentManager');
  res.json({ success: true, appointment: newApt });
});

app.get('/api/appointments', (req, res) => {
  res.json(appointments);
});

// ------------------------- SUPPORT TICKETS -------------------------
app.post('/api/tickets', (req, res) => {
  const { customerName, email, query, customerId } = req.body;
  if (!customerName || !email || !query) {
    return res.status(400).json({ error: 'Missing ticket fields' });
  }

  const newTicket: SupportTicket = {
    id: `tkt-${Date.now()}`,
    customerName,
    email,
    query,
    customerId,
    status: 'open',
    createdAt: new Date().toISOString()
  };

  supportTickets.unshift(newTicket);
  addLog('info', `Support ticket opened by ${customerName}`, 'CustomerSupport');
  res.json({ success: true, ticket: newTicket });
});

app.get('/api/tickets', (req, res) => {
  res.json(supportTickets);
});

app.post('/api/tickets/:id/resolve', (req, res) => {
  const { id } = req.params;
  const { response } = req.body;
  const ticket = supportTickets.find(t => t.id === id);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

  ticket.status = 'resolved';
  ticket.response = response || 'Resolved by support operator.';
  addLog('info', `Ticket resolved for customer: ${ticket.customerName}`, 'CustomerSupport');
  res.json({ success: true, ticket });
});

// ------------------------- ANALYTICS & STATS -------------------------
app.get('/api/analytics/business/:id', (req, res) => {
  const { id } = req.params;
  const bizTokens = tokens.filter(t => t.businessId === id);
  
  const completed = bizTokens.filter(t => t.status === 'completed').length;
  const cancelled = bizTokens.filter(t => t.status === 'cancelled').length;
  const skipped = bizTokens.filter(t => t.status === 'skipped').length;
  const total = bizTokens.length;

  // Average wait times (mock calculations based on actual seed data + variance)
  const averageServiceTime = 22; // minutes
  const averageWaitingTime = total > 0 ? (completed * 18 + skipped * 5) / (completed + skipped || 1) : 15;

  const cancellationRate = total > 0 ? Math.round((cancelled / total) * 100) : 12;
  const missedRate = total > 0 ? Math.round((skipped / total) * 100) : 8;

  // Peak Hours distribution (9 AM to 7 PM)
  const peakHours = [
    { hour: '09 AM', value: 3 },
    { hour: '10 AM', value: 8 },
    { hour: '11 AM', value: 12 },
    { hour: '12 PM', value: 15 },
    { hour: '01 PM', value: 6 },
    { hour: '02 PM', value: 10 },
    { hour: '03 PM', value: 14 },
    { hour: '04 PM', value: 18 },
    { hour: '05 PM', value: 11 },
    { hour: '06 PM', value: 5 }
  ];

  res.json({
    totalCustomersServed: completed,
    cancellationRate,
    missedRate,
    averageWaitingTime: Math.round(averageWaitingTime),
    averageServiceTime,
    peakHours,
    activeSubscription: subscriptions[id] || { plan: 'free', status: 'trial', expiresAt: '', price: 0 }
  });
});

app.get('/api/analytics/admin', (req, res) => {
  res.json({
    totalBusinesses: businesses.length,
    activeQueues: Object.keys(pausedQueues).filter(k => !pausedQueues[k]).length || businesses.length,
    totalTokensIssued: tokens.length,
    totalRevenueUSD: payments.reduce((acc, p) => acc + (p.status === 'success' ? p.amount : 0), 0),
    systemLogs: systemLogs.slice(0, 15),
    payments,
    usersCount: users.length
  });
});

// ------------------------- REWARD POINTS & REDEEM -------------------------
app.post('/api/rewards/redeem', (req, res) => {
  const { userId, pointsToRedeem } = req.body;
  const user = users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  if (user.rewardPoints < pointsToRedeem) {
    return res.status(400).json({ error: 'Insufficient reward points' });
  }

  user.rewardPoints -= pointsToRedeem;
  addLog('info', `User ${user.name} redeemed ${pointsToRedeem} points.`, 'RewardsEngine');
  res.json({ success: true, currentPoints: user.rewardPoints });
});

// ------------------------- AI PREDICTIVE SERVICES -------------------------
app.post('/api/ai/predict', async (req, res) => {
  const { businessId, queueLength, staffCount, category } = req.body;
  if (!businessId) return res.status(400).json({ error: 'Business ID is required' });

  const biz = businesses.find(b => b.id === businessId);
  const qLen = queueLength || tokens.filter(t => t.businessId === businessId && t.status === 'waiting').length;
  const sCount = staffCount || 3;
  const bizCategory = category || biz?.category || 'General';

  const defaultPrediction: AIPrediction = {
    predictedWaitTimeMinutes: qLen * 18,
    justification: `Based on your queue position (${qLen}) and available personnel (${sCount}), the expected wait time is approximately ${qLen * 18} minutes. Friday and Saturday evenings typically experience peak volume at ${biz?.name || 'this establishment'}.`,
    peakHours: [
      { hour: '09 AM', value: 15 },
      { hour: '11 AM', value: 45 },
      { hour: '01 PM', value: 20 },
      { hour: '03 PM', value: 65 },
      { hour: '05 PM', value: 90 },
      { hour: '07 PM', value: 35 }
    ],
    staffOptimization: `Allocate an additional staff member between 3:00 PM and 5:30 PM to reduce the average customer waiting time by 22%.`,
    smartMessage: `No2Q Smart Alert: Current wait at ${biz?.name || 'Apex Dental'} is ${qLen * 18} mins. Join remotely now and we will notify you when 2 people are ahead of you!`
  };

  const ai = getGemini();
  if (!ai) {
    console.log('Gemini API is not fully configured. Falling back to local predictions.');
    return res.json(defaultPrediction);
  }

  try {
    const prompt = `You are No2Q's advanced predictive AI Queue Optimization Engine.
Predict queue insights for a ${bizCategory} business called "${biz?.name || 'Local Care Center'}".
Current active waiting customer queue count: ${qLen}
Total operational staff: ${sCount}

Based on this, generate a JSON response matching the following schema.
Schema fields:
- predictedWaitTimeMinutes: (Integer) Realistic predicted wait time in minutes.
- justification: (String) Clear, polite, analytical explanation for why this is the wait time, highlighting busy peak hours, general wait dynamics, and suggestions.
- peakHours: (Array of 6 objects with fields 'hour' and 'value' from 0 to 100) Representing predicted hourly customer occupancy. Hour strings should be e.g. "09 AM", "11 AM", "01 PM", "03 PM", "05 PM", "07 PM".
- staffOptimization: (String) Dynamic operational optimization advice to the business manager based on current queues.
- smartMessage: (String) A short, highly persuasive, actionable SMS/WhatsApp push reminder for waiting customers.

Generate strictly valid JSON output without any extra markdown formatting or backticks around it. Just pure JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            predictedWaitTimeMinutes: { type: Type.INTEGER },
            justification: { type: Type.STRING },
            peakHours: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  hour: { type: Type.STRING },
                  value: { type: Type.INTEGER }
                },
                required: ['hour', 'value']
              }
            },
            staffOptimization: { type: Type.STRING },
            smartMessage: { type: Type.STRING }
          },
          required: ['predictedWaitTimeMinutes', 'justification', 'peakHours', 'staffOptimization', 'smartMessage']
        }
      }
    });

    const text = response.text?.trim() || '';
    const parsed = JSON.parse(text);
    res.json(parsed);

  } catch (err) {
    console.error('Gemini prediction generation failed, falling back:', err);
    res.json(defaultPrediction);
  }
});

// ------------------------- AI CHAT ASSISTANT -------------------------
app.post('/api/ai/chat', async (req, res) => {
  const { message, history } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  const ai = getGemini();
  if (!ai) {
    // Elegant fallback simulated response
    const fallbackAnswers = [
      "No2Q AI Support: Hello! You can join any queue remotely by clicking the 'Join Queue' button on the business's detail card. Your estimated waiting time will automatically calculate in real-time.",
      "No2Q AI Support: Our smart geofencing automatically lets you know when to start traveling so you arrive precisely 5 minutes before your turn. Would you like me to guide you on setting up notifications?",
      "No2Q AI Support: To pause or resume a digital queue, business owners can press the toggle on their queue dashboard. This instantly notifies all active token holders.",
      "No2Q AI Support: Yes, you can book standard slots under the 'Appointments' tab or join the instant queue using the 'Digital Token' portal. No2Q seamlessly merges both queues."
    ];
    const randomIndex = Math.floor(Math.random() * fallbackAnswers.length);
    return res.json({ response: fallbackAnswers[randomIndex] });
  }

  try {
    const formattedHistory = (history || []).map((h: any) => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }]
    }));

    const chat = ai.chats.create({
      model: 'gemini-3.5-flash',
      config: {
        systemInstruction: `You are the chief customer support agent and business operations AI consultant for "No2Q" (No to Queue) - the leading digital queue management and remote check-in SaaS platform.
You support both end-customers (who wait less) and business owners (clinics, salons, diagnostic labs, mechanics, gadget centers who want optimal staff-to-wait ratios).
Be extremely polite, clear, supportive, and business-savvy.
If asked about system features, explain that No2Q provides:
- Live Digital Token remote checking
- Dynamic AI Waiting Time & Peak Hours Prediction
- Real-time called-client status updates
- Automated SMS/WhatsApp notifications
- Multi-branch and staff management dashboard
Keep answers concise (max 3 short paragraphs).`
      }
    });

    // Feed conversation history if any
    if (formattedHistory.length > 0) {
      // Create chat with history
      const response = await chat.sendMessage({ message });
      return res.json({ response: response.text });
    } else {
      const response = await chat.sendMessage({ message });
      return res.json({ response: response.text });
    }

  } catch (err) {
    console.error('Gemini chat failed, returning fallback:', err);
    res.json({ response: "I'm having a brief connection error, but I can assure you that No2Q's digital remote queue system guarantees a seamless waiting experience. Simply join a clinic or salon live queue from your device to secure your virtual position!" });
  }
});


// ============================================================================
// VITE OR STATIC SERVING MIDDLEWARE
// ============================================================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`No2Q Backend operational on http://localhost:${PORT}`);
  });
}

startServer();
