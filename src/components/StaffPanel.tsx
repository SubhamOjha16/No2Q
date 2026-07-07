import React, { useState, useEffect } from 'react';
import { 
  Users, Play, CheckCircle, RefreshCw, QrCode, 
  ChevronRight, Sparkles, MessageSquareCode, Clock, Ban, Send, Eye
} from 'lucide-react';
import { Token, Business } from '../types';

interface StaffPanelProps {
  currentUser: any;
  businesses: Business[];
  onRefreshBusinesses: () => void;
}

export default function StaffPanel({ currentUser, businesses, onRefreshBusinesses }: StaffPanelProps) {
  const [activeQueue, setActiveQueue] = useState<Token[]>([]);
  const [scannerOpen, setScannerOpen] = useState<boolean>(false);
  const [scanInput, setScanInput] = useState<string>('');
  const [scanResult, setScanResult] = useState<string>('');
  
  // Custom receptionist internal service notes
  const [noteTokenId, setNoteTokenId] = useState<string>('');
  const [internalNotes, setInternalNotes] = useState<string>('');
  const [notesSuccess, setNotesSuccess] = useState<boolean>(false);

  // Business context
  const myBiz = businesses[0]; // Apex Dental Clinic (Default)

  const fetchStaffQueue = async () => {
    if (!myBiz) return;
    try {
      const res = await fetch(`/api/queues/status?businessId=${myBiz.id}`);
      if (res.ok) {
        const data = await res.json();
        setActiveQueue(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStaffQueue();
    const interval = setInterval(() => {
      fetchStaffQueue();
    }, 4000);
    return () => clearInterval(interval);
  }, [myBiz]);

  // Queue state handlers
  const handleQueueAction = async (tokenId: string, action: string) => {
    try {
      const res = await fetch('/api/queues/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenId, action })
      });
      if (res.ok) {
        fetchStaffQueue();
        onRefreshBusinesses();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // QR Code scan simulation
  const handleSimulateScan = async () => {
    const code = scanInput.trim();
    if (!code) {
      setScanResult('Error: Invalid or empty code value.');
      return;
    }

    const matchedToken = activeQueue.find(t => t.id === code || t.tokenNumber === code);
    if (!matchedToken) {
      setScanResult('Error: No active token found matching this ID or Number.');
      return;
    }

    try {
      // Simulate checking-in / calling client immediately via scanned code
      const action = matchedToken.status === 'waiting' ? 'call' : 'complete';
      const res = await fetch('/api/queues/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenId: matchedToken.id, action })
      });
      if (res.ok) {
        setScanResult(`Success! Scanned Token ${matchedToken.tokenNumber} (${matchedToken.customerName}). Status updated to ${action === 'call' ? 'CALLED' : 'COMPLETED'}`);
        setScanInput('');
        fetchStaffQueue();
        onRefreshBusinesses();
      }
    } catch (err) {
      setScanResult('Scan Error: Connection interrupted.');
    }
  };

  // Quick auto-populate for scan simulation testing
  const handleQuickPopulateCode = (token: Token) => {
    setScanInput(token.id);
  };

  // Save internal medical / service files notes
  const handleSaveInternalNotes = async () => {
    if (!noteTokenId || !myBiz) return;
    const token = activeQueue.find(t => t.id === noteTokenId);
    if (token) {
      token.notes = internalNotes;
      setNotesSuccess(true);
      setTimeout(() => {
        setNotesSuccess(false);
        setNoteTokenId('');
        setInternalNotes('');
      }, 2000);
      fetchStaffQueue();
    }
  };

  const waitingList = activeQueue.filter(t => t.status === 'waiting').sort((a,b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime());
  const calledToken = activeQueue.find(t => t.status === 'called');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      {/* LEFT COLUMN: Main Reception Queue Desk (8 columns) */}
      <div className="lg:col-span-8 space-y-6">
        
        <div className="bg-white border border-gray-200/80 rounded-3xl p-6 shadow-3xs">
          <div className="flex items-center justify-between pb-4 border-b border-gray-200/80">
            <div>
              <span className="text-3xs uppercase font-extrabold tracking-widest text-slate-400">Operator Terminal</span>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight mt-1">Live Desk Console</h1>
            </div>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>

          {/* NOW SERVING DESK SECTION */}
          <div className="py-6 border-b border-gray-200/80">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Active Counter Client</h3>
            
            {calledToken ? (
              <div className="bg-slate-50 border border-gray-200/50 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <span className="font-mono text-2xl font-black text-slate-900 bg-white border border-gray-200 px-3 py-1 rounded-xl">
                    {calledToken.tokenNumber}
                  </span>
                  <h4 className="text-sm font-extrabold text-slate-900 mt-3">{calledToken.customerName}</h4>
                  <p className="text-2xs text-slate-500">Service: {calledToken.serviceName || 'Checkup'}</p>
                </div>

                <div className="flex gap-2 w-full md:w-auto">
                  <button
                    onClick={() => handleQueueAction(calledToken.id, 'complete')}
                    className="flex-1 md:flex-none px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
                  >
                    Mark Service Completed
                  </button>
                  <button
                    onClick={() => handleQueueAction(calledToken.id, 'skip')}
                    className="flex-1 md:flex-none px-4 py-2 bg-slate-200 hover:bg-slate-300 text-rose-500 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                  >
                    Skip (No Show)
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50/50 rounded-2xl border border-gray-200/40 p-10 text-center text-slate-400">
                <Users className="h-6 w-6 mx-auto text-slate-300 mb-2" />
                <p className="text-xs font-medium">Counter is currently vacant</p>
                <p className="text-4xs mt-0.5">Press 'Call Turn' below to advance the backlog line.</p>
              </div>
            )}
          </div>

          {/* BACKLOG RECEPTION LIST */}
          <div className="pt-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Queue Backlog List ({waitingList.length})</h3>

            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {waitingList.map((tok, idx) => (
                <div key={tok.id} className="py-3 flex items-center justify-between bg-white hover:bg-slate-50/40 px-2 rounded-xl transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-extrabold bg-slate-100 border border-gray-200 px-2 py-1 rounded-lg">
                      {tok.tokenNumber}
                    </span>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800">{tok.customerName}</h4>
                      <p className="text-3xs text-slate-400">Joined remotely • Service: {tok.serviceName}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setNoteTokenId(tok.id);
                        setInternalNotes(tok.notes || '');
                      }}
                      className="px-2.5 py-1.5 bg-slate-50 border border-gray-200 hover:bg-slate-100 text-slate-600 rounded-lg text-2xs font-semibold cursor-pointer transition-colors"
                    >
                      Edit Notes
                    </button>
                    <button
                      onClick={() => handleQueueAction(tok.id, 'call')}
                      className="px-3 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-2xs font-bold cursor-pointer shadow-xs transition-colors"
                    >
                      Call Next
                    </button>
                  </div>
                </div>
              ))}

              {waitingList.length === 0 && (
                <div className="py-10 text-center text-slate-400">
                  <p className="text-xs font-medium">No waiting customers in backlog line.</p>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* RIGHT COLUMN: QR Scanner Simulation & Notes Editor (4 columns) */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* QR SCANNER SIMULATOR CARD */}
        <div className="bg-white border border-gray-200/80 rounded-3xl p-6 space-y-4 shadow-3xs" id="qr-scanner-widget">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs uppercase tracking-wider">
            <QrCode className="h-4.5 w-4.5 text-indigo-600" />
            <span>Digital QR Scanner device</span>
          </div>

          <p className="text-3xs text-slate-500 leading-relaxed">
            Simulate a physical kiosk scanner scanning a client's mobile app screen. Enter a Token Number (e.g. AP-03) or Token ID below:
          </p>

          <div className="space-y-3">
            <input
              type="text"
              placeholder="e.g. AP-03 or Token ID"
              value={scanInput}
              onChange={e => setScanInput(e.target.value)}
              className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-2.5 focus:outline-none uppercase font-mono font-bold tracking-wider"
            />

            <button
              onClick={handleSimulateScan}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-100/10 transition-colors"
            >
              <Eye className="h-4 w-4" /> Simulate Scan Laser
            </button>

            {scanResult && (
              <div className={`p-3 rounded-xl text-3xs font-semibold leading-relaxed border ${
                scanResult.startsWith('Success') 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                  : 'bg-rose-50 text-rose-700 border-rose-100'
              }`}>
                {scanResult}
              </div>
            )}
          </div>

          {/* Quick Click helper for sandbox ease-of-use */}
          {waitingList.length > 0 && (
            <div className="border-t border-gray-200/80 pt-3">
              <span className="text-4xs font-bold text-slate-400 block mb-2 uppercase tracking-wide">Quick Test Sandbox clicker</span>
              <div className="flex flex-wrap gap-1">
                {waitingList.slice(0, 3).map(t => (
                  <button
                    key={t.id}
                    onClick={() => handleQuickPopulateCode(t)}
                    className="text-4xs bg-slate-50 border border-gray-200 hover:border-gray-300 px-2 py-1 rounded font-mono text-slate-700 font-bold cursor-pointer transition-colors"
                  >
                    Click: {t.tokenNumber}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RECEPTION SERVICE NOTES EDITOR */}
        {noteTokenId && (
          <div className="bg-white border border-gray-200/80 rounded-3xl p-6 space-y-4 shadow-3xs" id="notes-editor-card">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-3xs uppercase font-extrabold text-slate-400">Reception Desk File</span>
                <h3 className="font-bold text-slate-900 text-sm mt-1">Client Intake File</h3>
              </div>
              <button 
                onClick={() => setNoteTokenId('')}
                className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <p className="text-3xs text-slate-400">
              Add custom physician prescription logs, salon styles, or specific vehicle diagnosis files for this token instance.
            </p>

            <div className="space-y-3">
              <textarea
                rows={3}
                placeholder="Diagnostic reports, custom instructions, or appointment details..."
                value={internalNotes}
                onChange={e => setInternalNotes(e.target.value)}
                className="w-full bg-slate-50 border border-gray-200 text-xs rounded-xl p-3 focus:outline-none placeholder-slate-400"
              />

              <button
                onClick={handleSaveInternalNotes}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-sm shadow-indigo-100/10 transition-colors"
              >
                Update Token Files
              </button>

              {notesSuccess && (
                <p className="text-emerald-500 text-3xs font-semibold text-center animate-pulse">
                  Internal files updated!
                </p>
              )}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
