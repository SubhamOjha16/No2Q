import { motion } from "framer-motion";
import { Download } from "lucide-react";
import logo from "../assets/logo.png";

export function DownloadCTA() {
  return (
    <section id="download" className="relative py-24 sm:py-32 px-4 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto max-w-4xl overflow-hidden rounded-[2.5rem] glass glow-ring px-6 py-16 sm:px-16 sm:py-20 text-center"
      >
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-64 rounded-full bg-accent/30 blur-[100px]" />
        <div className="absolute bottom-0 right-0 h-56 w-56 rounded-full bg-accent-2/20 blur-[100px]" />

        <img src={logo} alt="No2Q logo" className="relative mx-auto h-16 w-16 rounded-2xl object-cover mb-8" />

        <h2 className="relative font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-white leading-tight">
          Ready to Remove <span className="text-gradient">Long Queues?</span>
        </h2>
        <p className="relative mt-4 text-slate-400 max-w-lg mx-auto">
          Join hundreds of barbershops that already replaced the waiting
          room chaos with a calm, organized digital queue.
        </p>

        <motion.a
          href="https://play.google.com/store/apps/details?id=YOUR_APP_PACKAGE"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          className="relative mt-9 inline-flex items-center gap-2.5 rounded-full bg-linear-to-r from-accent to-accent-2 px-8 py-4 text-base font-medium text-white shadow-xl shadow-blue-500/30"
        >
          <Download className="h-5 w-5" />
          Download No2Q on Google Play
        </motion.a>

        <div className="relative mt-7 flex justify-center">
          <a
            href="https://play.google.com/store/apps/details?id=YOUR_APP_PACKAGE"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-white hover:bg-black/60 transition-colors"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
              <path d="M3 20.5V3.5C3 3.02 3.27 2.6 3.68 2.41L13.2 12L3.68 21.59C3.27 21.4 3 20.98 3 20.5Z" opacity="0.7" />
              <path d="M16.81 8.88L5.5 2.5L15.4 12L16.81 8.88Z" />
              <path d="M15.4 12L5.5 21.5L16.81 15.12L15.4 12Z" opacity="0.85" />
              <path d="M17.9 9.6L20.16 10.9C20.98 11.37 20.98 12.63 20.16 13.1L17.9 14.4L15.65 12L17.9 9.6Z" opacity="0.6" />
            </svg>
            <span className="text-left leading-tight">
              <span className="block text-[10px] text-slate-400">GET IT ON</span>
              <span className="block text-sm font-semibold">Google Play</span>
            </span>
          </a>
        </div>
      </motion.div>
    </section>
  );
}
