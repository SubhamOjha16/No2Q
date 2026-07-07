import { motion } from "framer-motion";
import { Bell, Clock, Scissors, Users } from "lucide-react";
import logo from "../assets/logo.png";

export function PhoneMockup({ className = "" }: { className?: string }) {
  return (
    <motion.div
      animate={{ y: [0, -16, 0], rotate: [0, 1.2, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      className={`relative mx-auto w-[270px] sm:w-[300px] ${className}`}
    >
      {/* glow behind phone */}
      <div className="absolute inset-0 -z-10 rounded-[3rem] bg-accent/30 blur-[70px]" />

      <div className="relative rounded-[2.6rem] border border-white/10 bg-linear-to-b from-slate-900 to-black p-3 shadow-2xl glow-ring">
        <div className="absolute left-1/2 top-3 h-1.5 w-16 -translate-x-1/2 rounded-full bg-black/60" />
        <div className="overflow-hidden rounded-[2.1rem] bg-primary">
          {/* status bar */}
          <div className="flex items-center justify-between px-5 pt-4 text-[10px] text-slate-400 font-mono">
            <span>9:41</span>
            <span>No2Q</span>
          </div>

          {/* app header */}
          <div className="flex items-center gap-2 px-5 pt-3">
            <img src={logo} alt="No2Q logo" className="h-7 w-7 rounded-md object-cover" />
            <div>
              <p className="text-[11px] text-slate-400 leading-none">Good afternoon</p>
              <p className="text-sm font-semibold text-white leading-tight">Fade &amp; Line Barbershop</p>
            </div>
          </div>

          {/* live token card */}
          <div className="mx-4 mt-4 rounded-2xl bg-linear-to-br from-accent to-accent-2 p-4 text-white shadow-lg">
            <p className="text-[10px] uppercase tracking-[0.2em] opacity-80">Now serving</p>
            <div className="mt-1 flex items-end justify-between">
              <span className="font-display text-4xl font-bold">№ 18</span>
              <Scissors className="h-6 w-6 opacity-90" />
            </div>
            <div className="mt-3 h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
              <motion.div
                className="h-full bg-white rounded-full"
                animate={{ width: ["20%", "78%", "20%"] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
          </div>

          {/* queue list */}
          <div className="mx-4 mt-4 space-y-2 pb-6">
            {[
              { no: "19", name: "Rahul S.", wait: "~8 min", icon: Clock },
              { no: "20", name: "Walk-in", wait: "~14 min", icon: Users },
              { no: "21", name: "Aman K.", wait: "~20 min", icon: Bell },
            ].map((row) => (
              <div
                key={row.no}
                className="flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/5 px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 font-mono text-[11px] text-cyan-300">
                    {row.no}
                  </span>
                  <span className="text-xs text-slate-200">{row.name}</span>
                </div>
                <span className="text-[10px] text-slate-500">{row.wait}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
