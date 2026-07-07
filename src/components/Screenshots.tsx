import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Scissors, Store, CalendarCheck } from "lucide-react";
import { SectionHeading } from "../lib/ui";

const screens = [
  {
    label: "Live Queue",
    icon: Scissors,
    accent: "from-accent to-accent-2",
    content: (
      <div className="space-y-2.5">
        <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Now serving</p>
        <p className="font-display text-3xl font-bold text-white">№ 24</p>
        {[25, 26, 27].map((n) => (
          <div key={n} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
            <span className="font-mono text-xs text-cyan-300">№ {n}</span>
            <span className="text-[10px] text-slate-500">waiting</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    label: "Book a Token",
    icon: CalendarCheck,
    accent: "from-accent-2 to-amber",
    content: (
      <div className="space-y-3">
        <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Choose a barber</p>
        {["Rohit — Fade Specialist", "Aman — Classic Cuts", "Vikram — Beard & Line"].map((b) => (
          <div key={b} className="rounded-lg bg-white/5 px-3 py-2.5 text-xs text-slate-200">
            {b}
          </div>
        ))}
        <div className="rounded-lg bg-linear-to-r from-accent to-accent-2 px-3 py-2.5 text-center text-xs font-medium text-white">
          Confirm Token
        </div>
      </div>
    ),
  },
  {
    label: "Instant Alerts",
    icon: Bell,
    accent: "from-amber to-accent",
    content: (
      <div className="space-y-2.5">
        <div className="rounded-lg bg-white/5 px-3 py-3">
          <p className="text-xs text-white font-medium">You're up next!</p>
          <p className="text-[10px] text-slate-400 mt-1">Please arrive within 5 minutes.</p>
        </div>
        <div className="rounded-lg bg-white/5 px-3 py-3">
          <p className="text-xs text-white font-medium">Token confirmed</p>
          <p className="text-[10px] text-slate-400 mt-1">You're №26 in the queue today.</p>
        </div>
      </div>
    ),
  },
  {
    label: "Shop Dashboard",
    icon: Store,
    accent: "from-accent to-amber",
    content: (
      <div className="grid grid-cols-2 gap-2.5">
        {[
          ["42", "Served today"],
          ["6", "In queue"],
          ["14m", "Avg wait"],
          ["4.9", "Rating"],
        ].map(([v, l]) => (
          <div key={l} className="rounded-lg bg-white/5 px-3 py-3">
            <p className="font-display text-lg font-semibold text-white">{v}</p>
            <p className="text-[9px] text-slate-500">{l}</p>
          </div>
        ))}
      </div>
    ),
  },
];

export function Screenshots() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setActive((a) => (a + 1) % screens.length), 3400);
    return () => clearInterval(id);
  }, []);

  return (
    <section id="screenshots" className="relative py-24 sm:py-32 px-4 sm:px-6 overflow-hidden">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Inside the app"
          title="A queue your customers actually enjoy checking"
          description="A quick look at the real screens shop owners and their customers use every day."
        />

        <div className="mt-16 flex flex-col items-center">
          <div className="relative h-[430px] w-[230px] sm:h-[480px] sm:w-[260px] rounded-[2.4rem] border border-white/10 bg-linear-to-b from-slate-900 to-black p-2.5 glow-ring">
            <div className="absolute left-1/2 top-2.5 h-1.5 w-14 -translate-x-1/2 rounded-full bg-black/60 z-10" />
            <div className="relative h-full w-full overflow-hidden rounded-[2rem] bg-primary">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 p-5 pt-10"
                >
                  <div
                    className={`mb-4 inline-flex items-center gap-1.5 rounded-full bg-linear-to-r ${screens[active].accent} px-2.5 py-1 text-[9px] font-medium text-white`}
                  >
                    {(() => {
                      const Icon = screens[active].icon;
                      return <Icon className="h-3 w-3" />;
                    })()}
                    {screens[active].label}
                  </div>
                  {screens[active].content}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-8 flex gap-2">
            {screens.map((s, i) => (
              <button
                key={s.label}
                onClick={() => setActive(i)}
                aria-label={`Show ${s.label}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === active ? "w-8 bg-cyan-300" : "w-4 bg-white/15"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
