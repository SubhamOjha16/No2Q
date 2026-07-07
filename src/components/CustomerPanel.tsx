import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, MapPin, Star, Clock, Bell, User, QrCode, 
  ChevronRight, Sparkles, Send, RefreshCw, X, Heart, Award, 
  ArrowRight, ShieldCheck, Ticket, Calendar, Phone, Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Business, Token, Appointment, AIPrediction } from '../types';

interface CustomerPanelProps {
  currentUser: any;
  businesses: Business[];
  onRefreshBusinesses: () => void;
}

export default function CustomerPanel({ currentUser, businesses, onRefreshBusinesses }: CustomerPanelProps) {
  // Navigation & Search State
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBiz, setSelectedBiz] = useState<Business | null>(null);
  
  // Queue & Action State
  const [activeTokens, setActiveTokens] = useState<Token[]>([]);
  const [activeAppointments, setActiveAppointments] = useState<Appointment[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [joiningQueue, setJoiningQueue] = useState<boolean>(false);
  const [bookingDate, setBookingDate] = useState<string>('2026-07-06');
  const [bookingTime, setBookingTime] = useState<string>('10:00');
  const [bookingService, setBookingService] = useState<string>('');
  const [bookingSuccess, setBookingSuccess] = useState<boolean>(false);
  const [showQrToken, setShowQrToken] = useState<Token | null>(null);
  const [showTicketModal, setShowTicketModal] = useState<boolean>(false);
  
  // AI Prediction state
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiPrediction, setAiPrediction] = useState<AIPrediction | null>(null);
  
  // Support Chatbot State
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [chatMessage, setChatMessage] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: `Hi ${currentUser?.name || 'there'}! I am No2Q's smart AI Queue Companion. Ask me anything about current delays, check-in, or rewards!` }
  ]);
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Ticket creation state
  const [ticketQuery, setTicketQuery] = useState<string>('');
  const [ticketSuccess, setTicketSuccess] = useState<boolean>(false);

  // Rewards State
  const [userPoints, setUserPoints] = useState<number>(currentUser?.rewardPoints || 100);
  const [redeeming, setRedeeming] = useState<boolean>(false);

  // Fetch tokens and appointments for current user on load and periodically
  const fetchUserData = async () => {
    if (!currentUser) return;
    try {
      // Fetch user's tokens
      const tRes = await fetch(`/api/queues/status?customerId=${currentUser.id}`);
      if (tRes.ok) {
        const data = await tRes.json();
        // Sort active/recent first
        data.sort((a: Token, b: Token) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime());
        setActiveTokens(data);
      }
      // Fetch appointments
      const aRes = await fetch(`/api/appointments`);
      if (aRes.ok) {
        const data = await aRes.json();
        const mine = data.filter((apt: Appointment) => apt.customerId === currentUser.id);
        setActiveAppointments(mine);
      }
    } catch (err) {
      console.error('Failed to pull user data', err);
    }
  };

  useEffect(() => {
    fetchUserData();
    const interval = setInterval(() => {
      fetchUserData();
      onRefreshBusinesses();
    }, 4000); // Fast live updates
    return () => clearInterval(interval);
  }, [currentUser]);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, chatOpen]);

  // Request AI Predictive insights for selected business
  const loadAIPredictions = async (business: Business) => {
    setAiLoading(true);
    setAiPrediction(null);
    try {
      const res = await fetch('/api/ai/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: business.id,
          queueLength: business.activeQueueCount || 0,
          staffCount: 3,
          category: business.category
        })
      });
      if (res.ok) {
        const data = await res.json();
        setAiPrediction(data);
      }
    } catch (err) {
      console.error('Failed loading AI predictions', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSelectBusiness = (biz: Business) => {
    setSelectedBiz(biz);
    if (biz.services && biz.services.length > 0) {
      setSelectedServiceId(biz.services[0].id);
      setBookingService(biz.services[0].name);
    }
    loadAIPredictions(biz);
  };

  // Join Live Queue Action
  const handleJoinQueue = async () => {
    if (!selectedBiz || !currentUser) return;
    setJoiningQueue(true);
    try {
      const response = await fetch('/api/queues/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: selectedBiz.id,
          customerId: currentUser.id,
          customerName: currentUser.name,
          customerPhone: currentUser.phone || '+1 (555) 123-4567',
          serviceId: selectedServiceId,
          notes: notes
        })
      });
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          // Add to active local tokens
          setActiveTokens(prev => [result.token, ...prev]);
          setUserPoints(prev => prev + 15); // Reward remote checkin
          setNotes('');
          // Refresh lists
          fetchUserData();
          onRefreshBusinesses();
        } else {
          alert(result.error || 'Failed to join queue.');
        }
      }
    } catch (error) {
      console.error('Error joining queue:', error);
    } finally {
      setJoiningQueue(false);
    }
  };

  // Cancel Queue Token Action
  const handleCancelToken = async (tokenId: string) => {
    if (!window.confirm('Are you sure you want to cancel this digital token?')) return;
    try {
      const response = await fetch('/api/queues/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenId, action: 'cancel' })
      });
      if (response.ok) {
        fetchUserData();
        onRefreshBusinesses();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Book Appointment Action
  const handleBookAppointment = async () => {
    if (!selectedBiz || !currentUser) return;
    try {
      const response = await fetch('/api/appointments/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: selectedBiz.id,
          customerId: currentUser.id,
          customerName: currentUser.name,
          date: bookingDate,
          time: bookingTime,
          serviceName: bookingService
        })
      });
      if (response.ok) {
        setBookingSuccess(true);
        fetchUserData();
        setTimeout(() => setBookingSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Send AI chat message
  const handleSendChatMessage = async () => {
    if (!chatMessage.trim()) return;
    const userMsg = chatMessage.trim();
    setChatMessage('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          history: chatHistory.map(h => ({ role: h.role === 'user' ? 'user' : 'model', text: h.text }))
        })
      });
      if (res.ok) {
        const data = await res.json();
        setChatHistory(prev => [...prev, { role: 'ai', text: data.response }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setChatLoading(false);
    }
  };

  // Submit support query
  const handleSubmitTicket = async () => {
    if (!ticketQuery.trim()) return;
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: currentUser.name,
          email: currentUser.email,
          query: ticketQuery,
          customerId: currentUser.id
        })
      });
      if (res.ok) {
        setTicketQuery('');
        setTicketSuccess(true);
        setTimeout(() => {
          setTicketSuccess(false);
          setShowTicketModal(false);
        }, 2000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Redeem Reward Points
  const handleRedeemPoints = async () => {
    if (userPoints < 100) return;
    setRedeeming(true);
    try {
      const res = await fetch('/api/rewards/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          pointsToRedeem: 100
        })
      });
      if (res.ok) {
        const data = await res.json();
        setUserPoints(data.currentPoints);
        alert('Successfully redeemed 100 reward points! A $10 voucher code is added to your registered email.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRedeeming(false);
    }
  };

  // Filter list of businesses
  const filteredBusinesses = businesses.filter(b => {
    const matchCat = selectedCategory === 'All' || b.category === selectedCategory;
    const matchSearch = b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        b.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        b.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const categories = ['All', 'Clinic', 'Salon', 'Diagnostic Lab', 'Vehicle Service', 'Appliance Service'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
      
      {/* LEFT COLUMN: Search & Queue List (8 columns) */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Active Live Token Widget */}
        <AnimatePresence>
          {activeTokens.some(t => t.status === 'waiting' || t.status === 'called') && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-6 text-white shadow-xl shadow-emerald-950/10"
              id="active-queue-banner"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 animate-pulse">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> Live Queue Active
                  </span>
                  <h3 className="text-xl font-bold tracking-tight mt-2">
                    {activeTokens.find(t => t.status === 'waiting' || t.status === 'called')?.businessName}
                  </h3>
                  <p className="text-slate-400 text-sm">
                    Service: {activeTokens.find(t => t.status === 'waiting' || t.status === 'called')?.serviceName || 'Consultation'}
                  </p>
                </div>
                
                <div className="text-right">
                  <div className="text-xs text-slate-400">Your Token</div>
                  <div className="text-3xl font-black font-mono tracking-wider text-emerald-400">
                    {activeTokens.find(t => t.status === 'waiting' || t.status === 'called')?.tokenNumber}
                  </div>
                </div>
              </div>

              {/* Status Visualizer */}
              {(() => {
                const activeToken = activeTokens.find(t => t.status === 'waiting' || t.status === 'called');
                if (!activeToken) return null;
                const isCalled = activeToken.status === 'called';
                
                return (
                  <div className="mt-6 space-y-4">
                    <div className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-emerald-400" />
                        <span>Status: <strong className={isCalled ? "text-emerald-400" : "text-yellow-400"}>{isCalled ? 'YOUR TURN! Please enter.' : `Position #${activeToken.position} in line`}</strong></span>
                      </div>
                      <span className="text-slate-400 text-xs">
                        Est. Turn: {new Date(activeToken.expectedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-1000 ${isCalled ? 'bg-emerald-400 w-full' : 'bg-yellow-400'}`}
                        style={{ width: isCalled ? '100%' : `${Math.max(15, 100 - (activeToken.position * 25))}%` }}
                      ></div>
                    </div>

                    <div className="flex gap-2 justify-end pt-2">
                      <button 
                        onClick={() => setShowQrToken(activeToken)}
                        className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-700 cursor-pointer"
                      >
                        <QrCode className="h-3.5 w-3.5" /> Show QR
                      </button>
                      <button 
                        onClick={() => handleCancelToken(activeToken.id)}
                        className="inline-flex items-center gap-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold px-3 py-1.5 rounded-lg border border-rose-500/20 cursor-pointer"
                      >
                        Leave Queue
                      </button>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Categories Carousel */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" id="categories-carousel">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all border cursor-pointer ${
                selectedCategory === cat 
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' 
                  : 'bg-white text-slate-600 border-gray-200 hover:border-gray-300 hover:bg-slate-50'
              }`}
            >
              {cat === 'All' ? '🌐 All Categories' : cat}
            </button>
          ))}
        </div>

        {/* Search & Location Bar */}
        <div className="flex gap-3 bg-white p-3 rounded-2xl border border-gray-200/80 shadow-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search clinic, hair salon, blood lab, auto repair..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400"
            />
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-4 bg-slate-50 border border-gray-200 rounded-xl text-slate-500 text-xs">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            <span>San Francisco, CA</span>
          </div>
        </div>

        {/* Interactive SVG Pin Map Mockup (Beautiful!) */}
        <div className="bg-slate-50 border border-gray-200/80 rounded-3xl p-4 overflow-hidden relative shadow-inner" id="map-mockup">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-indigo-600 tracking-wider uppercase flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-indigo-500 animate-ping"></span> Live Area Radar Map
            </span>
            <span className="text-slate-400 text-2xs font-mono">37.7749° N, 122.4194° W</span>
          </div>

          <div className="h-44 bg-indigo-50/20 border border-indigo-100 rounded-2xl relative overflow-hidden flex items-center justify-center">
            {/* Simple Grid/Topological Map Design in CSS/SVG */}
            <svg className="absolute inset-0 h-full w-full opacity-35" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#818cf8" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              {/* Rivers / Roads */}
              <path d="M-20,90 Q120,50 240,110 T480,30" fill="none" stroke="#a5b4fc" strokeWidth="6" />
              <path d="M120,-10 L150,220" fill="none" stroke="#cbd5e1" strokeWidth="3" />
            </svg>

            {/* Simulated Live Location Ring */}
            <div className="absolute top-1/2 left-1/3 -translate-y-1/2 -translate-x-1/2 flex items-center justify-center">
              <span className="absolute h-8 w-8 rounded-full bg-indigo-400/20 animate-ping"></span>
              <span className="h-3 w-3 rounded-full bg-indigo-600 border border-white shadow-md"></span>
            </div>

            {/* Enriched Business Location Pins */}
            {filteredBusinesses.map((b, idx) => (
              <button
                key={b.id}
                onClick={() => handleSelectBusiness(b)}
                className={`absolute group cursor-pointer transition-transform hover:scale-110 active:scale-95`}
                style={{ 
                  top: `${30 + (idx * 13) + (b.lat % 0.01 * 10000)}%`, 
                  left: `${20 + (idx * 16) + (b.lng % 0.01 * 10000)}%` 
                }}
              >
                <div className={`p-1.5 rounded-full shadow-lg border border-white flex items-center justify-center ${selectedBiz?.id === b.id ? 'bg-indigo-600 text-white scale-110' : 'bg-white hover:bg-indigo-600 hover:text-white'}`}>
                  <span className="text-sm">{b.logo}</span>
                </div>
                {/* Pin Tooltip */}
                <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 bg-slate-900 text-white text-3xs px-2 py-0.5 rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  {b.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Business Grid List */}
        <div className="space-y-4" id="business-grid-list">
          <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Nearby Establishments</h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredBusinesses.map(biz => {
              const inQueue = activeTokens.some(t => t.businessId === biz.id && (t.status === 'waiting' || t.status === 'called'));
              return (
                <div 
                  key={biz.id}
                  onClick={() => handleSelectBusiness(biz)}
                  className={`bg-white rounded-2xl border transition-all duration-300 p-5 cursor-pointer hover:shadow-md flex flex-col justify-between ${
                    selectedBiz?.id === biz.id 
                      ? 'border-indigo-600 ring-1 ring-indigo-600' 
                      : 'border-gray-200/80'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <div className="text-2xl">{biz.logo}</div>
                      {biz.verified && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-3xs font-semibold bg-indigo-50 text-indigo-600 border border-indigo-100">
                          <ShieldCheck className="h-3 w-3" /> Verified
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-slate-900 tracking-tight mt-3 hover:text-indigo-600 transition-colors">
                      {biz.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                      {biz.description}
                    </p>

                    <div className="flex items-center gap-1 mt-3">
                      <Star className="h-3.5 w-3.5 fill-amber-400 stroke-amber-400" />
                      <span className="text-xs font-bold text-slate-800">{biz.rating}</span>
                      <span className="text-slate-400 text-3xs">({biz.reviewsCount} reviews)</span>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-3 mt-4 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-3xs text-slate-400 uppercase font-bold">Waiting Line</span>
                      <span className={`text-xs font-bold ${biz.paused ? 'text-rose-500' : 'text-slate-800'}`}>
                        {biz.paused ? 'Queue Paused' : `${biz.activeQueueCount || 0} in line • ~${biz.currentWaitMinutes || 0}m`}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1 text-slate-900 text-xs font-semibold group hover:text-indigo-600 transition-colors">
                      <span>View</span>
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredBusinesses.length === 0 && (
              <div className="col-span-full bg-white rounded-2xl border border-slate-100 p-12 text-center text-slate-500">
                <Search className="h-8 w-8 mx-auto text-slate-300 mb-3" />
                <p className="font-medium">No services found matching "{searchQuery}"</p>
                <button 
                  onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                  className="text-xs text-blue-600 hover:underline mt-1 cursor-pointer"
                >
                  Clear search filters
                </button>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Selected Business Detail & AI Hub (4 columns) */}
      <div className="lg:col-span-4 space-y-6">
        
        {selectedBiz ? (
          <div className="bg-white rounded-3xl border border-gray-200/80 p-6 shadow-sm sticky top-4 space-y-6">
            
            {/* Close Button on Mobile */}
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{selectedBiz.category}</span>
                <h2 className="text-xl font-bold text-slate-900 tracking-tight mt-1">{selectedBiz.name}</h2>
              </div>
              <button 
                onClick={() => setSelectedBiz(null)}
                className="p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="aspect-video w-full rounded-2xl overflow-hidden relative bg-slate-100">
              <img 
                src={selectedBiz.image} 
                alt={selectedBiz.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <p className="text-slate-600 text-xs leading-relaxed">
              {selectedBiz.description}
            </p>

            <div className="space-y-2 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                <span>{selectedBiz.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                <span>Hours: {selectedBiz.operatingHours.open} - {selectedBiz.operatingHours.close}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                <span>Phone: {selectedBiz.phone}</span>
              </div>
            </div>

            {/* AI Predictions Card */}
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full text-3xs font-semibold text-indigo-700 uppercase">
                  <Sparkles className="h-3 w-3" /> No2Q Predictive AI
                </span>
                {aiLoading && <RefreshCw className="h-3 w-3 text-indigo-500 animate-spin" />}
              </div>

              {aiPrediction ? (
                <div className="space-y-3">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-indigo-900 font-mono">
                      ~{aiPrediction.predictedWaitTimeMinutes}
                    </span>
                    <span className="text-3xs text-indigo-600 font-semibold uppercase">mins expected wait</span>
                  </div>
                  
                  <p className="text-3xs text-indigo-700/80 leading-relaxed italic bg-white/70 p-2 rounded-xl border border-indigo-100/40">
                    "{aiPrediction.justification}"
                  </p>

                  {/* SVG Hour occupancy histrogram representing Peak Hours */}
                  <div>
                    <span className="text-4xs text-indigo-500 font-bold uppercase tracking-wider block mb-1">Weekly Load Forecast</span>
                    <div className="flex items-end justify-between h-10 px-2 bg-white/50 border border-indigo-100/30 rounded-lg pt-2">
                      {aiPrediction.peakHours.map((h, i) => (
                        <div key={i} className="flex flex-col items-center flex-1 group relative">
                          <div 
                            className="w-2.5 bg-indigo-500 rounded-t-sm transition-all duration-500 hover:bg-slate-900 cursor-pointer"
                            style={{ height: `${h.value}%` }}
                          ></div>
                          <span className="text-4xs text-indigo-400 mt-1 font-mono">{h.hour.split(' ')[0]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-2 text-center">
                  <span className="text-slate-400 text-3xs">Requesting custom Gemini predictive logs...</span>
                </div>
              )}
            </div>

            {/* Tabs for Join Queue vs Appointment */}
            <div className="border-t border-gray-200/80 pt-5 space-y-4">
              
              {/* JOIN QUEUE COMPONENT */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-800 uppercase tracking-wider">Join Live Digital Queue</h4>
                
                <div className="space-y-2.5">
                  <label className="text-3xs text-slate-400 font-semibold block">Select Targeted Service</label>
                  <select 
                    value={selectedServiceId} 
                    onChange={(e) => {
                      setSelectedServiceId(e.target.value);
                      const svc = selectedBiz.services.find(s => s.id === e.target.value);
                      if (svc) setBookingService(svc.name);
                    }}
                    className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-2.5 focus:outline-none"
                  >
                    {selectedBiz.services.map(s => (
                      <option key={s.id} value={s.id}>{s.name} (${s.price} • {s.durationMinutes}m)</option>
                    ))}
                  </select>

                  <input
                    type="text"
                    placeholder="Internal client notes (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-2.5 focus:outline-none placeholder-slate-400"
                  />

                  <button
                    disabled={joiningQueue || selectedBiz.paused}
                    onClick={handleJoinQueue}
                    className={`w-full py-3 rounded-2xl font-bold text-xs tracking-wide flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      selectedBiz.paused 
                        ? 'bg-rose-100 text-rose-500 border border-rose-200 cursor-not-allowed'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-100/10'
                    }`}
                  >
                    {joiningQueue ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Ticket className="h-4 w-4" />}
                    {selectedBiz.paused ? 'Queue Paused' : 'Join Remotely Now'}
                  </button>
                  <p className="text-4xs text-slate-400 text-center">No2Q Smart geo-radar updates will notify you when to leave your location.</p>
                </div>
              </div>

              {/* APPOINTMENT COMPONENT */}
              <div className="border-t border-gray-200/80 pt-4 space-y-3">
                <h4 className="text-xs font-semibold text-slate-800 uppercase tracking-wider">Or Book Future Appointment</h4>
                
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="date" 
                    value={bookingDate} 
                    onChange={e => setBookingDate(e.target.value)}
                    className="bg-slate-50 border border-gray-200 text-2xs rounded-lg p-2 focus:outline-none"
                  />
                  <input 
                    type="time" 
                    value={bookingTime} 
                    onChange={e => setBookingTime(e.target.value)}
                    className="bg-slate-50 border border-gray-200 text-2xs rounded-lg p-2 focus:outline-none"
                  />
                </div>

                <button
                  onClick={handleBookAppointment}
                  className="w-full py-2 bg-white border border-gray-200 hover:border-gray-300 hover:text-indigo-600 text-slate-850 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Calendar className="h-3.5 w-3.5 text-slate-500" />
                  <span>Schedule Appointment Slot</span>
                </button>

                {bookingSuccess && (
                  <p className="text-emerald-500 text-3xs font-semibold text-center animate-pulse">
                    Appointment booked successfully!
                  </p>
                )}
              </div>

            </div>

          </div>
        ) : (
          <div className="bg-slate-50 border border-gray-200/60 rounded-3xl p-6 text-center text-slate-400 py-12">
            <MapPin className="h-8 w-8 mx-auto text-slate-300 mb-3" />
            <p className="text-xs font-medium">Select a clinic or salon to check queue lengths, view pricing menus, or get Gemini predictions.</p>
          </div>
        )}

        {/* User Stats Card: Referral & Rewards points */}
        <div className="bg-indigo-950 border border-indigo-900 rounded-3xl p-6 text-white space-y-4 shadow-xl shadow-indigo-950/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">My Reward Points</span>
            <Award className="h-5 w-5 text-yellow-400" />
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-4xl font-black font-mono tracking-tight text-white">{userPoints}</span>
            <span className="text-3xs uppercase font-bold text-indigo-300">Pts</span>
          </div>

          <p className="text-3xs text-indigo-200/80 leading-relaxed">
            Invite your friends to use No2Q! Get 50 points on their first check-in. Redeem 100 points for a $10 voucher.
          </p>

          <div className="bg-indigo-900/60 rounded-xl p-3 border border-indigo-800/50 flex justify-between items-center text-xs">
            <div className="font-mono text-indigo-100 font-semibold tracking-wider">
              {currentUser?.referralCode || 'REFCODE77'}
            </div>
            <button 
              onClick={() => alert(`Referral code copied! Share: Join No2Q using code ${currentUser?.referralCode || 'REFCODE77'} to earn check-in multipliers!`)}
              className="text-yellow-400 hover:text-yellow-350 font-bold text-2xs cursor-pointer flex items-center gap-1 transition-colors"
            >
              <Share2 className="h-3 w-3" /> Share Code
            </button>
          </div>

          <button
            onClick={handleRedeemPoints}
            disabled={userPoints < 100 || redeeming}
            className={`w-full py-2.5 rounded-xl font-bold text-xs tracking-wide cursor-pointer border transition-all ${
              userPoints >= 100 
                ? 'bg-yellow-400 hover:bg-yellow-350 text-slate-950 border-yellow-400 shadow-sm' 
                : 'bg-transparent text-indigo-400/50 border-indigo-900 cursor-not-allowed'
            }`}
          >
            {redeeming ? 'Redeeming...' : 'Redeem 100 Points ($10 Voucher)'}
          </button>
        </div>

        {/* Booking & Ticket Utilities */}
        <div className="flex gap-2">
          <button 
            onClick={() => setShowTicketModal(true)}
            className="flex-1 bg-white border border-gray-200 hover:border-gray-300 hover:text-indigo-650 py-2.5 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs transition-colors"
          >
            <Send className="h-3.5 w-3.5 text-slate-400" />
            <span>Contact Support</span>
          </button>
        </div>

      </div>

      {/* FLOATING CHAT COMPANION DRWER */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setChatOpen(!chatOpen)}
          className="h-14 w-14 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl flex items-center justify-center cursor-pointer transition-transform duration-300 active:scale-90 border border-indigo-500"
          id="chat-toggle-btn"
        >
          <Sparkles className="h-6 w-6 text-yellow-300 animate-pulse" />
        </button>

        <AnimatePresence>
          {chatOpen && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              className="absolute bottom-16 right-0 w-80 sm:w-96 bg-white border border-gray-200 rounded-3xl shadow-2xl flex flex-col h-112 overflow-hidden"
              id="ai-chat-drawer"
            >
              {/* Header */}
              <div className="bg-indigo-950 p-4 text-white flex justify-between items-center border-b border-indigo-900">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-yellow-450/10 rounded-lg text-yellow-400 border border-yellow-455/20">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs tracking-tight">No2Q Smart Advisor</h4>
                    <span className="text-4xs text-emerald-400 flex items-center gap-1 font-mono">
                      <span className="h-1 w-1 rounded-full bg-emerald-400 animate-ping"></span> Gemini AI Engine Live
                    </span>
                  </div>
                </div>
                <button onClick={() => setChatOpen(false)} className="p-1 hover:bg-indigo-900 rounded-full cursor-pointer">
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              </div>

              {/* Chat Stream Area */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
                {chatHistory.map((h, i) => (
                  <div key={i} className={`flex ${h.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-4/5 p-3 rounded-2xl text-xs leading-relaxed ${
                      h.role === 'user' 
                        ? 'bg-indigo-600 text-white shadow-sm' 
                        : 'bg-white border border-gray-200/60 text-slate-700 shadow-3xs'
                    }`}>
                      {h.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-gray-200/60 p-3 rounded-2xl text-xs text-slate-400 italic shadow-3xs">
                      Gemini is generating dynamic solutions...
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef}></div>
              </div>

              {/* Input Area */}
              <div className="p-3 bg-white border-t border-gray-200/80 flex gap-2">
                <input
                  type="text"
                  placeholder="Ask about dentist slots, salons, check-in rewards..."
                  value={chatMessage}
                  onChange={e => setChatMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendChatMessage()}
                  className="flex-1 bg-slate-50 border border-gray-200 rounded-xl text-xs px-3.5 py-2.5 focus:outline-none focus:border-indigo-450"
                />
                <button
                  onClick={handleSendChatMessage}
                  className="p-2.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl cursor-pointer transition-colors"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* QR CODE DIALOG */}
      <AnimatePresence>
        {showQrToken && (
          <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl relative"
            >
              <button 
                onClick={() => setShowQrToken(null)}
                className="absolute top-4 right-4 p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="font-bold text-slate-900 text-lg">Your Digital Token</h3>
              <p className="text-slate-500 text-2xs">Present this QR code to the receptionist or scanner device upon arrival.</p>

              <div className="h-48 w-48 bg-slate-100 border border-slate-200 rounded-2xl mx-auto flex items-center justify-center relative overflow-hidden">
                {/* SVG mock QR representation */}
                <svg className="h-36 w-36 text-slate-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
                {/* Embedded Logo badge */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="bg-slate-900 text-white text-2xs px-2 py-0.5 rounded-md font-mono tracking-wider">
                    {showQrToken.tokenNumber}
                  </div>
                </div>
              </div>

              <div>
                <span className="text-3xs text-slate-400 font-bold uppercase block">Token ID</span>
                <span className="text-xs text-slate-800 font-mono select-all font-semibold">{showQrToken.id}</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SUPPORT TICKET FORM */}
      <AnimatePresence>
        {showTicketModal && (
          <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative"
            >
              <button 
                onClick={() => setShowTicketModal(false)}
                className="absolute top-4 right-4 p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="font-bold text-slate-900 text-lg">Contact Support HQ</h3>
              <p className="text-slate-500 text-2xs">Have issues, disputes or integration requests? Raise a support ticket directly to our platform admins.</p>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-3xs text-slate-400 font-bold uppercase block">Query details</label>
                  <textarea
                    rows={4}
                    placeholder="Describe your issue with check-in, delays or coupon activations..."
                    value={ticketQuery}
                    onChange={e => setTicketQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-3 focus:outline-none placeholder-slate-400"
                  />
                </div>

                <button
                  onClick={handleSubmitTicket}
                  disabled={!ticketQuery.trim() || ticketSuccess}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm shadow-indigo-100/10"
                >
                  {ticketSuccess ? 'Ticket Submitted!' : 'Submit Support Ticket'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
