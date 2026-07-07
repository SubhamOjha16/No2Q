import { motion } from "framer-motion";
import { X, Check } from "lucide-react";
import { SectionHeading, fadeUp, stagger } from "../lib/ui";

const traditional = ["Long Queue", "Angry Customers", "Confusion", "Manual Calling"];
const no2q = ["Digital Tokens", "Organized Queue", "Happy Customers", "Better Experience"];

export function Benefits() {
  return (
    <section className="relative py-24 sm:py-32 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow="Before &amp; after"
          title="The chair doesn't change. Everything around it does."
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="mt-16 grid md:grid-cols-2 gap-6"
        >
          <motion.div variants={fadeUp} className="rounded-3xl border border-red-500/15 bg-red-500/[0.03] p-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-red-400/80 mb-6">
              Traditional Shop
            </p>
            <ul className="space-y-4">
              {traditional.map((t) => (
                <li key={t} className="flex items-center gap-3 text-slate-300">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-500/10">
                    <X className="h-3.5 w-3.5 text-red-400" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="rounded-3xl border border-cyan-400/20 bg-linear-to-b from-accent/[0.07] to-accent-2/[0.05] p-8 glow-ring relative overflow-hidden"
          >
            <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-accent-2/20 blur-3xl" />
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-300 mb-6 relative">
              No2Q
            </p>
            <ul className="space-y-4 relative">
              {no2q.map((t) => (
                <li key={t} className="flex items-center gap-3 text-white">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-400/15">
                    <Check className="h-3.5 w-3.5 text-cyan-300" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
