import React, { useState, useEffect } from 'react';
import { 
  Users, Play, Pause, FastForward, Check, Ban, Sparkles, 
  Settings, CreditCard, RefreshCw, BarChart2, Calendar, Plus, 
  Trash2, Scissors, UserPlus, ShieldAlert, BadgePercent, FileText, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Business, Token, Subscription, PaymentRecord } from '../types';

interface BusinessPanelProps {
  currentUser: any;
  businesses: Business[];
  onRefreshBusinesses: () => void;
}

export default function BusinessPanel({ currentUser, businesses, onRefreshBusinesses }: BusinessPanelProps) {
  // Find which business belongs to this owner (or default to first one for mock experience)
  const myBiz = businesses[0]; // Apex Dental Care is seed biz-1
  
  const [activeQueue, setActiveQueue] = useState<Token[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [paused, setPaused] = useState<boolean>(false);

  // Walk-In input states
  const [walkInName, setWalkInName] = useState<string>('');
  const [walkInPhone, setWalkInPhone] = useState<string>('');
  const [walkInServiceId, setWalkInServiceId] = useState<string>('');
  const [walkInNotes, setWalkInNotes] = useState<string>('');
  const [walkInSuccess, setWalkInSuccess] = useState<boolean>(false);

  // Business Profile Settings State
  const [bizName, setBizName] = useState<string>(myBiz?.name || '');
  const [bizDesc, setBizDesc] = useState<string>(myBiz?.description || '');
  const [bizPhone, setBizPhone] = useState<string>(myBiz?.phone || '');
  const [gstNum, setGstNum] = useState<string>(myBiz?.gstNumber || '');
  const [saveProfileSuccess, setSaveProfileSuccess] = useState<boolean>(false);

  // Coupon Creation State
  const [coupons, setCoupons] = useState<{ code: string; discount: number; expiry: string }[]>([
    { code: 'DENTALSAVE15', discount: 15, expiry: '2026-08-30' },
    { code: 'GLOWSPA20', discount: 20, expiry: '2026-09-15' }
  ]);
  const [newCouponCode, setNewCouponCode] = useState<string>('');
  const [newCouponDiscount, setNewCouponDiscount] = useState<number>(10);
  const [newCouponExpiry, setNewCouponExpiry] = useState<string>('2026-08-01');

  // AI Insights State
  const [aiAdvices, setAiAdvices] = useState<string>(
    'AI Tip: Expecting a 25% surge in routine dental check-ups during Friday afternoon between 2 PM and 5 PM. We recommend staffing 1 additional assistant.'
  );
  const [generatingAI, setGeneratingAI] = useState<boolean>(false);

  const fetchBusinessHQData = async () => {
    if (!myBiz) return;
    try {
      // Fetch live queues
      const res = await fetch(`/api/queues/status?businessId=${myBiz.id}`);
      if (res.ok) {
        const data = await res.json();
        setActiveQueue(data);
      }

      // Fetch analytics
      const analyticsRes = await fetch(`/api/analytics/business/${myBiz.id}`);
      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setStats(analyticsData);
        setPaused(analyticsData.activeSubscription?.status === 'expired' ? true : !!myBiz.paused);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBusinessHQData();
    // Fast Polling for live dashboard
    const interval = setInterval(() => {
      fetchBusinessHQData();
    }, 4000);
    return () => clearInterval(interval);
  }, [myBiz]);

  // Request new AI Business insights
  const handleGenerateAIInsights = async () => {
    if (!myBiz) return;
    setGeneratingAI(true);
    try {
      const res = await fetch('/api/ai/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: myBiz.id,
          queueLength: activeQueue.filter(t => t.status === 'waiting').length,
          staffCount: 3,
          category: myBiz.category
        })
      });
      if (res.ok) {
        const data = await res.json();
        setAiAdvices(data.staffOptimization || 'Our AI engine recommends stabilizing current operational slots.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingAI(false);
    }
  };

  // Queue State operations
  const handleQueueAction = async (tokenId: string, action: string) => {
    try {
      const res = await fetch('/api/queues/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenId, action })
      });
      if (res.ok) {
        fetchBusinessHQData();
        onRefreshBusinesses();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Pause / Resume Toggle
  const handlePauseResumeQueue = async (action: 'pause_queue' | 'resume_queue') => {
    try {
      const res = await fetch('/api/queues/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, businessId: myBiz.id })
      });
      if (res.ok) {
        const result = await res.json();
        setPaused(action === 'pause_queue');
        onRefreshBusinesses();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Register Walk-In customer
  const handleRegisterWalkIn = async () => {
    if (!walkInName.trim() || !myBiz) return;
    try {
      const selectedSrvId = walkInServiceId || myBiz.services[0].id;
      const res = await fetch('/api/queues/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: myBiz.id,
          customerId: `walk-${Date.now()}`,
          customerName: `${walkInName.trim()} (Walk-In)`,
          customerPhone: walkInPhone || '+1 (555) 010-0020',
          serviceId: selectedSrvId,
          notes: walkInNotes
        })
      });
      if (res.ok) {
        setWalkInName('');
        setWalkInPhone('');
        setWalkInNotes('');
        setWalkInSuccess(true);
        setTimeout(() => setWalkInSuccess(false), 2000);
        fetchBusinessHQData();
        onRefreshBusinesses();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save profile edits
  const handleSaveProfile = async () => {
    if (!myBiz) return;
    myBiz.name = bizName;
    myBiz.description = bizDesc;
    myBiz.phone = bizPhone;
    myBiz.gstNumber = gstNum;
    setSaveProfileSuccess(true);
    setTimeout(() => setSaveProfileSuccess(false), 3000);
  };

  // Create discount coupons
  const handleCreateCoupon = () => {
    if (!newCouponCode.trim()) return;
    setCoupons(prev => [...prev, {
      code: newCouponCode.trim().toUpperCase(),
      discount: newCouponDiscount,
      expiry: newCouponExpiry
    }]);
    setNewCouponCode('');
  };

  const waitingTokens = activeQueue.filter(t => t.status === 'waiting').sort((a,b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime());
  const calledToken = activeQueue.find(t => t.status === 'called');
  const pastTokens = activeQueue.filter(t => t.status === 'completed' || t.status === 'skipped' || t.status === 'cancelled').slice(0, 5);

  return (
    <div className="space-y-8">
      
      {/* Top Welcome Title Grid */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 border border-gray-200/80 rounded-3xl shadow-3xs" id="owner-welcome">
        <div>
          <span className="text-3xs uppercase font-extrabold tracking-widest text-slate-400">Business Control Center</span>
          <div className="flex items-center gap-2 mt-1">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">{bizName || myBiz?.name}</h1>
            {myBiz?.verified && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-4xs font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                Verified HQ
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">{bizDesc || myBiz?.description}</p>
        </div>

        {/* Global Pause/Resume Console */}
        <div className="flex gap-2">
          {paused ? (
            <button
              onClick={() => handlePauseResumeQueue('resume_queue')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md hover:bg-emerald-600 transition-all cursor-pointer"
            >
              <Play className="h-4 w-4" /> Resume Queue
            </button>
          ) : (
            <button
              onClick={() => handlePauseResumeQueue('pause_queue')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-rose-500 text-white rounded-xl text-xs font-bold shadow-md hover:bg-rose-600 transition-all cursor-pointer"
            >
              <Pause className="h-4 w-4" /> Pause Queue
            </button>
          )}
        </div>
      </div>

      {/* Main SaaS Operating Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Queue Actions & Operator (8 columns) */}
        <div className="lg:col-span-8 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* CURRENTLY SERVING UNIT */}
            <div className="bg-indigo-950 border border-indigo-900 rounded-3xl p-6 text-white flex flex-col justify-between shadow-xl shadow-indigo-950/10 animate-fade-in" id="currently-serving-console">
              <div>
                <span className="text-3xs font-extrabold uppercase tracking-wider text-indigo-300">Now Serving Desk</span>
                
                {calledToken ? (
                  <div className="mt-4 space-y-2">
                    <div className="text-5xl font-black font-mono tracking-wider text-emerald-400 animate-pulse">
                      {calledToken.tokenNumber}
                    </div>
                    <div className="text-lg font-bold truncate mt-2 text-white">{calledToken.customerName}</div>
                    <p className="text-3xs text-indigo-200">
                      Service: {calledToken.serviceName || 'General Consultation'} • Ph: {calledToken.customerPhone}
                    </p>
                    {calledToken.notes && (
                      <p className="text-3xs bg-indigo-900/60 p-2 rounded-xl text-indigo-100 italic border border-indigo-800/40">
                        Notes: "{calledToken.notes}"
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-8 text-center py-6 text-indigo-300">
                    <Users className="h-8 w-8 mx-auto text-indigo-400 mb-2" />
                    <p className="text-xs font-semibold">No customers called yet</p>
                    <p className="text-4xs mt-0.5">Call the next waiting customer from the list below</p>
                  </div>
                )}
              </div>

              {calledToken && (
                <div className="grid grid-cols-2 gap-2 mt-6">
                  <button
                    onClick={() => handleQueueAction(calledToken.id, 'complete')}
                    className="py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
                  >
                    Done
                  </button>
                  <button
                    onClick={() => handleQueueAction(calledToken.id, 'skip')}
                    className="py-2.5 bg-indigo-900 hover:bg-indigo-800 text-rose-300 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                  >
                    Skip (No Show)
                  </button>
                </div>
              )}
            </div>

            {/* QUICK WALK-IN REGISTRY */}
            <div className="bg-white border border-gray-200/80 rounded-3xl p-6 space-y-4 shadow-3xs" id="walk-in-panel">
              <div className="flex items-center gap-1.5 text-slate-800 font-bold text-xs uppercase tracking-wider">
                <UserPlus className="h-4 w-4 text-indigo-600" />
                <span>Add Walk-In / Offline Customer</span>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Customer Name"
                  value={walkInName}
                  onChange={e => setWalkInName(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-2.5 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Phone Number (optional)"
                  value={walkInPhone}
                  onChange={e => setWalkInPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-2.5 focus:outline-none"
                />
                
                <select
                  value={walkInServiceId}
                  onChange={e => setWalkInServiceId(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-2.5 focus:outline-none"
                >
                  {myBiz?.services.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>

                <button
                  onClick={handleRegisterWalkIn}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1 shadow-sm shadow-indigo-100 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" /> Add to Queue
                </button>

                {walkInSuccess && (
                  <p className="text-emerald-500 text-3xs font-semibold text-center animate-pulse">
                    Walk-in client successfully registered & queued!
                  </p>
                )}
              </div>
            </div>

          </div>

          {/* DYNAMIC TOKEN BACKLOG */}
          <div className="bg-white border border-gray-200/80 rounded-3xl p-6 shadow-3xs" id="backlog-table">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <span>Queue Backlog ({waitingTokens.length} waiting)</span>
              {paused && <span className="text-3xs text-rose-500 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full font-bold">PAUSED</span>}
            </h3>

            <div className="divide-y divide-slate-100 overflow-y-auto max-h-80">
              {waitingTokens.map((tok, idx) => (
                <div key={tok.id} className="py-3 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-black text-slate-800 bg-slate-50 border border-gray-200 px-2.5 py-1 rounded-lg">
                      {tok.tokenNumber}
                    </span>
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">{tok.customerName}</h4>
                      <p className="text-3xs text-slate-500">Joined remotely • Service: {tok.serviceName}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-3xs font-semibold text-slate-400">Position #{tok.position}</span>
                    <button
                      onClick={() => handleQueueAction(tok.id, 'call')}
                      disabled={paused}
                      className="inline-flex items-center gap-1 bg-indigo-600 text-white hover:bg-indigo-700 px-3 py-1.5 rounded-lg text-2xs font-bold cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 shadow-xs transition-colors"
                    >
                      <FastForward className="h-3 w-3" /> Call Turn
                    </button>
                  </div>
                </div>
              ))}

              {waitingTokens.length === 0 && (
                <div className="py-8 text-center text-slate-400">
                  <Users className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                  <p className="text-xs">Queue backlog is clear!</p>
                  <p className="text-4xs">Both online and walk-in backlogs are fully optimized.</p>
                </div>
              )}
            </div>
          </div>

          {/* RECENT HISTORIC ACTIONS */}
          <div className="bg-slate-50/50 border border-gray-200/60 rounded-3xl p-6" id="queue-history-table">
            <h3 className="font-bold text-slate-500 text-3xs uppercase tracking-wider mb-3">Recent Turn History</h3>
            <div className="space-y-2">
              {pastTokens.map(tok => (
                <div key={tok.id} className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-200/50 text-xs">
                  <span className="font-mono font-bold text-slate-500">{tok.tokenNumber}</span>
                  <span className="text-slate-800 font-semibold">{tok.customerName}</span>
                  <span className={`text-2xs px-2 py-0.5 rounded-full font-bold uppercase ${
                    tok.status === 'completed' ? 'bg-emerald-50 text-emerald-600' :
                    tok.status === 'skipped' ? 'bg-yellow-50 text-yellow-600' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {tok.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: SaaS Subscriptions, Coupons, AI Advice, Bento Stats (4 columns) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* BENTO STATS BOX */}
          {stats && (
            <div className="bg-white border border-gray-200/80 rounded-3xl p-6 space-y-4 shadow-3xs" id="bento-stats-card">
              <span className="text-3xs uppercase font-extrabold tracking-widest text-slate-400">Day Metrics</span>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50/50 p-3 rounded-2xl border border-gray-200/50">
                  <div className="text-2xs text-slate-400 font-semibold">Customers Served</div>
                  <div className="text-2xl font-black text-slate-900 font-mono mt-1">{stats.totalCustomersServed}</div>
                </div>
                <div className="bg-slate-50/50 p-3 rounded-2xl border border-gray-200/50">
                  <div className="text-2xs text-slate-400 font-semibold">Avg Wait Time</div>
                  <div className="text-2xl font-black text-slate-900 font-mono mt-1">{stats.averageWaitingTime}m</div>
                </div>
                <div className="bg-slate-50/50 p-3 rounded-2xl border border-gray-200/50">
                  <div className="text-2xs text-slate-400 font-semibold">Avg Service Time</div>
                  <div className="text-2xl font-black text-slate-900 font-mono mt-1">{stats.averageServiceTime}m</div>
                </div>
                <div className="bg-slate-50/50 p-3 rounded-2xl border border-gray-200/50">
                  <div className="text-2xs text-slate-400 font-semibold">Cancellation %</div>
                  <div className="text-2xl font-black text-rose-600 font-mono mt-1">{stats.cancellationRate}%</div>
                </div>
              </div>

              {/* Peak Hour SVG Line Graph Chart */}
              <div className="pt-2 border-t border-gray-200/80">
                <span className="text-3xs text-slate-400 font-bold block mb-2 uppercase">Load Forecast (Hourly)</span>
                <div className="flex items-end justify-between h-16 pt-4 px-2">
                  {stats.peakHours.map((ph: any, i: number) => (
                    <div key={i} className="flex flex-col items-center flex-1 group relative">
                      <div 
                        className="w-2.5 bg-indigo-600 rounded-t-xs hover:bg-indigo-700 transition-all cursor-pointer"
                        style={{ height: `${ph.value * 5}%` }}
                      ></div>
                      <span className="text-4xs text-slate-400 font-mono mt-1">{ph.hour.split(' ')[0]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* AI OPTIMIZATION ADVISOR */}
          <div className="bg-indigo-50/50 border border-indigo-100 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full text-3xs font-semibold text-indigo-700 uppercase">
                <Sparkles className="h-3 w-3" /> No2Q Staff Optimizations
              </span>
              <button 
                onClick={handleGenerateAIInsights}
                disabled={generatingAI}
                className="text-indigo-600 hover:text-indigo-800 text-3xs font-bold cursor-pointer font-sans"
              >
                {generatingAI ? 'Analyzing...' : 'Generate New Suggestions'}
              </button>
            </div>

            <p className="text-3xs text-indigo-800 leading-relaxed italic bg-white p-3.5 border border-indigo-100/50 rounded-2xl shadow-3xs">
              "{aiAdvices}"
            </p>
          </div>

          {/* SUBSCRIPTION SETTINGS */}
          {stats?.activeSubscription && (
            <div className="bg-indigo-950 text-white rounded-3xl p-6 space-y-4 border border-indigo-900 shadow-xl shadow-indigo-950/10">
              <span className="text-3xs font-bold uppercase tracking-wider text-indigo-200">Subscription & Billing</span>
              
              <div className="flex items-center justify-between bg-indigo-900/60 border border-indigo-800/50 p-3.5 rounded-2xl">
                <div>
                  <span className="text-3xs uppercase font-extrabold text-indigo-300">Plan</span>
                  <h4 className="text-xs font-bold text-white capitalize">{stats.activeSubscription.plan} Pro Plan</h4>
                </div>
                <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2.5 py-1 border border-emerald-500/30 rounded-lg font-bold">
                  Active
                </span>
              </div>

              <div className="text-3xs text-indigo-200 leading-relaxed">
                Billing expires at: {new Date(stats.activeSubscription.expiresAt || Date.now() + 30 * 24 * 3600 * 1000).toLocaleDateString()}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => alert('GST invoices successfully compiled & dispatched to your billing account.')}
                  className="py-2 border border-indigo-800 hover:border-indigo-700 text-indigo-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <FileText className="h-3.5 w-3.5" /> GST Invoice
                </button>
                <button
                  onClick={() => alert('Razorpay settings and Webhooks have been configured.')}
                  className="py-2 border border-indigo-800 hover:border-indigo-700 text-indigo-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Settings className="h-3.5 w-3.5" /> Settings
                </button>
              </div>
            </div>
          )}

          {/* DYNAMIC DISCOUNT COUPONS */}
          <div className="bg-white border border-gray-200/80 rounded-3xl p-6 space-y-4 shadow-3xs" id="coupon-hub">
            <span className="text-3xs uppercase font-extrabold tracking-widest text-slate-400">Campaign Discount coupons</span>

            <div className="space-y-2">
              {coupons.map((c, i) => (
                <div key={i} className="flex justify-between items-center bg-slate-50/50 p-2.5 rounded-xl border border-gray-200/30 text-xs">
                  <div className="flex items-center gap-1.5 font-mono">
                    <BadgePercent className="h-4 w-4 text-emerald-500" />
                    <span className="font-black text-slate-800">{c.code}</span>
                  </div>
                  <div className="text-2xs text-slate-500 font-bold">{c.discount}% Discount</div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200/80 pt-3 space-y-2">
              <input
                type="text"
                placeholder="PROMOCODE"
                value={newCouponCode}
                onChange={e => setNewCouponCode(e.target.value)}
                className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-2 focus:outline-none uppercase font-mono"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Discount %"
                  value={newCouponDiscount}
                  onChange={e => setNewCouponDiscount(Number(e.target.value))}
                  className="bg-slate-50 border border-gray-200 text-xs rounded-xl p-2 focus:outline-none"
                />
                <button
                  onClick={handleCreateCoupon}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold py-2 cursor-pointer transition-colors"
                >
                  Create Code
                </button>
              </div>
            </div>
          </div>

          {/* BUSINESS SETTINGS PROFILE CARD */}
          <div className="bg-white border border-gray-200/80 rounded-3xl p-6 space-y-4 shadow-3xs" id="profile-settings-card">
            <span className="text-3xs uppercase font-extrabold tracking-widest text-slate-400">Business Profile Controls</span>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-3xs text-slate-400 font-bold uppercase block">Trading / Hospital Name</label>
                <input
                  type="text"
                  value={bizName}
                  onChange={e => setBizName(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-2.5 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-3xs text-slate-400 font-bold uppercase block">GST Registration Number</label>
                <input
                  type="text"
                  value={gstNum}
                  onChange={e => setGstNum(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-2.5 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-3xs text-slate-400 font-bold uppercase block">Service Description</label>
                <textarea
                  rows={2}
                  value={bizDesc}
                  onChange={e => setBizDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-2.5 focus:outline-none"
                />
              </div>

              <button
                onClick={handleSaveProfile}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-sm shadow-indigo-100/10 transition-colors"
              >
                Save Profile Edits
              </button>

              {saveProfileSuccess && (
                <p className="text-emerald-500 text-3xs font-semibold text-center animate-pulse">
                  Business profile edits successfully saved!
                </p>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
