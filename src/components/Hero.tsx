import { motion, type Variants } from "framer-motion";
import { Play, Download, Star } from "lucide-react";
import { PhoneMockup } from "./PhoneMockup";

const words1 = "Stop Making Customers Wait.".split(" ");
const words2 = "Welcome to No2Q for Barber.".split(" ");

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const word: Variants = {
  hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

export function Hero() {
  return (
    <section id="top" className="relative pt-40 pb-24 sm:pt-48 sm:pb-32 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl grid lg:grid-cols-[1.15fr_0.85fr] gap-16 items-center">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] tracking-[0.15em] text-cyan-300 uppercase"
          >
            <Star className="h-3 w-3 fill-cyan-300 text-cyan-300" />
            Now live on Google Play
          </motion.div>

          <motion.h1
            variants={container}
            initial="hidden"
            animate="show"
            className="font-display text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-semibold leading-[1.05] tracking-tight text-white"
          >
            <span className="block flex-wrap">
              {words1.map((w, i) => (
                <motion.span key={i} variants={word} className="inline-block mr-3">
                  {w}
                </motion.span>
              ))}
            </span>
            <span className="block mt-2">
              {words2.map((w, i) => (
                <motion.span key={i} variants={word} className="inline-block mr-3 text-gradient">
                  {w}
                </motion.span>
              ))}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.7 }}
            className="mt-7 max-w-lg text-base sm:text-lg text-slate-400 leading-relaxed"
          >
            Give your customers digital tokens before they arrive. No more
            long queues. No more crowd. Happy customers. Better business.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.05, duration: 0.7 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <motion.a
              href="#download"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="group inline-flex items-center gap-2.5 rounded-full bg-linear-to-r from-accent to-accent-2 px-7 py-3.5 text-sm sm:text-base font-medium text-white shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-shadow"
            >
              <Download className="h-4 w-4 sm:h-5 sm:w-5" />
              Download on Google Play
            </motion.a>
            <motion.a
              href="#how-it-works"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2.5 rounded-full glass px-7 py-3.5 text-sm sm:text-base font-medium text-white"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10">
                <Play className="h-3 w-3 fill-white text-white ml-0.5" />
              </span>
              Watch Demo
            </motion.a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3, duration: 0.8 }}
            className="mt-10 flex items-center gap-6 text-slate-500 text-xs sm:text-sm"
          >
            <div className="flex -space-x-2">
              {["#3B82F6", "#06B6D4", "#F5B700", "#0F172A"].map((c, i) => (
                <span
                  key={i}
                  className="h-8 w-8 rounded-full border-2 border-ink"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <span>Trusted by 500+ barbershops already cutting wait times</span>
          </motion.div>
        </div>

        <div className="relative">
          <PhoneMockup />
        </div>
      </div>
    </section>
  );
}
