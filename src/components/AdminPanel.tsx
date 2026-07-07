import React, { useState, useEffect } from 'react';
import { 
  Building, Users, Ticket, DollarSign, ShieldCheck, Check, 
  X, RefreshCw, Send, AlertTriangle, ShieldAlert, Terminal, MessageSquare
} from 'lucide-react';
import { Business, SupportTicket, SystemLog, PaymentRecord } from '../types';

interface AdminPanelProps {
  currentUser: any;
  businesses: Business[];
  onRefreshBusinesses: () => void;
}

export default function AdminPanel({ currentUser, businesses, onRefreshBusinesses }: AdminPanelProps) {
  const [adminStats, setAdminStats] = useState<any>(null);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState<string>('');
  const [replySuccess, setReplySuccess] = useState<boolean>(false);
  
  const [loading, setLoading] = useState<boolean>(false);

  const fetchAdminHQData = async () => {
    try {
      // Fetch general stats
      const statsRes = await fetch('/api/analytics/admin');
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setAdminStats(statsData);
      }

      // Fetch tickets
      const ticketsRes = await fetch('/api/tickets');
      if (ticketsRes.ok) {
        const ticketData = await ticketsRes.json();
        setTickets(ticketData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAdminHQData();
    const interval = setInterval(() => {
      fetchAdminHQData();
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // Verify business handler
  const handleVerifyBusiness = async (bizId: string) => {
    try {
      const res = await fetch(`/api/businesses/${bizId}/verify`, { method: 'POST' });
      if (res.ok) {
        fetchAdminHQData();
        onRefreshBusinesses();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Resolve ticket with custom response
  const handleResolveTicket = async () => {
    if (!selectedTicket || !replyText.trim()) return;
    try {
      const res = await fetch(`/api/tickets/${selectedTicket.id}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ response: replyText.trim() })
      });
      if (res.ok) {
        setReplySuccess(true);
        setReplyText('');
        setTimeout(() => {
          setReplySuccess(false);
          setSelectedTicket(null);
        }, 1500);
        fetchAdminHQData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const pendingBusinesses = businesses.filter(b => !b.verified);

  return (
    <div className="space-y-8">
      
      {/* Metrics Row */}
      {adminStats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="admin-metrics-row">
          <div className="bg-white border border-gray-200/80 rounded-3xl p-5 flex items-center gap-4 shadow-3xs">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
              <Building className="h-5 w-5" />
            </div>
            <div>
              <span className="text-4xs uppercase font-extrabold text-slate-400 block tracking-wider">Registered Businesses</span>
              <span className="text-2xl font-black text-slate-900 font-mono tracking-tight">{adminStats.totalBusinesses}</span>
            </div>
          </div>

          <div className="bg-white border border-gray-200/80 rounded-3xl p-5 flex items-center gap-4 shadow-3xs">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
              <RefreshCw className="h-5 w-5 animate-spin" />
            </div>
            <div>
              <span className="text-4xs uppercase font-extrabold text-slate-400 block tracking-wider">Active live Queues</span>
              <span className="text-2xl font-black text-slate-900 font-mono tracking-tight">{adminStats.activeQueues}</span>
            </div>
          </div>

          <div className="bg-white border border-gray-200/80 rounded-3xl p-5 flex items-center gap-4 shadow-3xs">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <span className="text-4xs uppercase font-extrabold text-slate-400 block tracking-wider">Total Tokens Issued</span>
              <span className="text-2xl font-black text-slate-900 font-mono tracking-tight">{adminStats.totalTokensIssued}</span>
            </div>
          </div>

          <div className="bg-white border border-gray-200/80 rounded-3xl p-5 flex items-center gap-4 shadow-3xs">
            <div className="p-3 bg-yellow-50 text-yellow-600 rounded-2xl border border-yellow-100">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <span className="text-4xs uppercase font-extrabold text-slate-400 block tracking-wider">SaaS Revenue USD</span>
              <span className="text-2xl font-black text-slate-900 font-mono tracking-tight">${adminStats.totalRevenueUSD}</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Admin Workspace splits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Approvals & Logs (7 columns) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* PENDING VERIFICATION DESK */}
          <div className="bg-white border border-gray-200/80 rounded-3xl p-6 shadow-3xs" id="admin-approvals-box">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-yellow-500" />
              <span>Pending Business Approvals</span>
            </h3>

            <div className="divide-y divide-slate-100">
              {pendingBusinesses.map(biz => (
                <div key={biz.id} className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xl">{biz.logo}</span>
                      <h4 className="font-bold text-xs text-slate-900">{biz.name}</h4>
                    </div>
                    <p className="text-3xs text-slate-400 mt-1">{biz.category} • Address: {biz.address}</p>
                    {biz.gstNumber && <p className="text-4xs text-indigo-600 font-mono">GST Verification File: {biz.gstNumber}</p>}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleVerifyBusiness(biz.id)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-3xs font-extrabold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve & Verify
                    </button>
                    <button
                      onClick={() => alert('Verification rejected. A dispute report with formatting recommendations is dispatched to client owner.')}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-rose-50 text-rose-500 text-3xs font-bold rounded-lg cursor-pointer transition-colors"
                    >
                      Reject File
                    </button>
                  </div>
                </div>
              ))}

              {pendingBusinesses.length === 0 && (
                <div className="py-8 text-center text-slate-400">
                  <p className="text-xs font-semibold">No pending verification registries</p>
                  <p className="text-4xs mt-0.5">All platform business files are fully reviewed & compliant.</p>
                </div>
              )}
            </div>
          </div>

          {/* PLATFORM SERVER REAL-TIME LOGS STREAM */}
          {adminStats?.systemLogs && (
            <div className="bg-indigo-950 text-slate-300 rounded-3xl p-6 font-mono border border-indigo-900 shadow-xl shadow-indigo-950/5" id="admin-server-logs">
              <div className="flex items-center justify-between pb-3 border-b border-indigo-900 mb-4">
                <span className="text-3xs font-extrabold text-indigo-200 flex items-center gap-1">
                  <Terminal className="h-4 w-4 text-emerald-400 animate-pulse" /> Live Server Log Terminal
                </span>
                <span className="text-4xs text-emerald-400 uppercase font-bold tracking-widest">operational</span>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto text-4xs leading-relaxed">
                {adminStats.systemLogs.map((log: any) => (
                  <div key={log.id} className="flex gap-2.5 hover:bg-indigo-900/40 p-1.5 rounded-lg transition-colors">
                    <span className="text-slate-500 select-none">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                    <span className={`font-bold ${
                      log.level === 'error' ? 'text-rose-400' : 
                      log.level === 'warn' ? 'text-yellow-400' : 'text-emerald-400'
                    }`}>{log.level.toUpperCase()}</span>
                    <span className="text-indigo-300 font-bold">[{log.module}]</span>
                    <span className="text-white">{log.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: Support Tickets Panel (5 columns) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white border border-gray-200/80 rounded-3xl p-6 shadow-3xs" id="admin-tickets-box">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <MessageSquare className="h-4.5 w-4.5 text-indigo-600" />
              <span>Customer Dispute Tickets</span>
            </h3>

            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {tickets.map(tkt => (
                <div 
                  key={tkt.id}
                  onClick={() => setSelectedTicket(tkt)}
                  className={`py-3 px-2 rounded-xl cursor-pointer transition-all ${
                    selectedTicket?.id === tkt.id 
                      ? 'bg-indigo-50 border border-indigo-100' 
                      : 'hover:bg-slate-50 bg-transparent border border-transparent'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-slate-800 text-xs">{tkt.customerName}</h4>
                    <span className={`text-3xs px-2 py-0.5 rounded-full font-bold uppercase ${
                      tkt.status === 'resolved' ? 'bg-emerald-50 text-emerald-600' : 'bg-yellow-50 text-yellow-600'
                    }`}>
                      {tkt.status}
                    </span>
                  </div>
                  <p className="text-3xs text-slate-500 mt-1 line-clamp-2 italic">"{tkt.query}"</p>
                </div>
              ))}

              {tickets.length === 0 && (
                <div className="py-6 text-center text-slate-400 text-xs">
                  No active support disputes found
                </div>
              )}
            </div>

            {/* Inline Ticket Reply portal */}
            {selectedTicket && (
              <div className="border-t border-gray-200/80 pt-4 mt-4 space-y-3">
                <div className="bg-slate-50 p-3 rounded-2xl border border-gray-200/50 text-3xs space-y-1">
                  <span className="text-slate-400 font-bold uppercase block">Query details</span>
                  <p className="text-slate-800 italic leading-relaxed">"{selectedTicket.query}"</p>
                </div>

                {selectedTicket.status === 'open' ? (
                  <div className="space-y-2">
                    <textarea
                      rows={3}
                      placeholder="Write response dispatch to user email..."
                      value={replyText}
                      onChange={e => setReplyText(e.target.value)}
                      className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-3 focus:outline-none placeholder-slate-400"
                    />

                    <button
                      onClick={handleResolveTicket}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <Send className="h-3.5 w-3.5" /> Resolve & Dispatch
                    </button>
                    {replySuccess && <p className="text-emerald-500 text-3xs font-semibold text-center">Reply dispatched & resolved!</p>}
                  </div>
                ) : (
                  <div className="bg-emerald-50 p-3 rounded-2xl text-3xs text-emerald-800 leading-relaxed">
                    <strong>Resolved response:</strong> "{selectedTicket.response}"
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
