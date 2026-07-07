export type UserRole = 'customer' | 'owner' | 'staff' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  rewardPoints: number;
  referralCode: string;
  invitedBy?: string;
}

export interface BusinessService {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
}

export interface OperatingHours {
  open: string;  // e.g. "09:00"
  close: string; // e.g. "18:00"
  closedDays: number[]; // e.g. [0] for Sunday
}

export interface Branch {
  id: string;
  name: string;
  address: string;
}

export interface Business {
  id: string;
  name: string;
  category: 'Clinic' | 'Salon' | 'Diagnostic Lab' | 'Vehicle Service' | 'Appliance Service';
  image: string;
  logo: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  reviewsCount: number;
  description: string;
  operatingHours: OperatingHours;
  services: BusinessService[];
  branches: Branch[];
  verified: boolean;
  phone: string;
  gstNumber?: string;
  paused?: boolean;
  activeQueueCount?: number;
  currentCalling?: string;
  currentWaitMinutes?: number;
}

export type TokenStatus = 'waiting' | 'called' | 'completed' | 'skipped' | 'cancelled';

export interface Token {
  id: string;
  tokenNumber: string; // e.g. "CL-05" or "SA-12"
  businessId: string;
  businessName: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  serviceId?: string;
  serviceName?: string;
  status: TokenStatus;
  position: number; // 0 if not waiting
  joinedAt: string; // ISO string
  expectedTime: string; // ISO string
  notes?: string;
}

export interface Appointment {
  id: string;
  businessId: string;
  businessName: string;
  customerId: string;
  customerName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  serviceName: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export interface SupportTicket {
  id: string;
  customerId?: string;
  customerName: string;
  email: string;
  query: string;
  status: 'open' | 'resolved';
  response?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  businessId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Subscription {
  plan: 'free' | 'monthly' | 'yearly';
  status: 'active' | 'expired' | 'trial';
  expiresAt: string;
  price: number;
}

export interface PaymentRecord {
  id: string;
  invoiceNumber: string;
  amount: number;
  date: string;
  planName: string;
  status: 'success' | 'failed' | 'refunded';
}

export interface SystemLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  module: string;
}

export interface AIPrediction {
  predictedWaitTimeMinutes: number;
  justification: string;
  peakHours: { hour: string; value: number }[];
  staffOptimization: string;
  smartMessage: string;
}
