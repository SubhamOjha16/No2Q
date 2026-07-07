import { motion } from "framer-motion";
import { ShieldCheck, Zap, HeartHandshake } from "lucide-react";
import { SectionHeading, fadeUp, stagger } from "../lib/ui";

const reasons = [
  {
    icon: Zap,
    title: "Built for speed",
    desc: "Every screen is designed to be understood in seconds, by owners and customers alike, on any phone.",
  },
  {
    icon: ShieldCheck,
    title: "Reliable by design",
    desc: "Your queue keeps running even during peak hours — no crashes, no lost tokens, no confusion.",
  },
  {
    icon: HeartHandshake,
    title: "Made with barbers",
    desc: "No2Q was shaped by real shop owners, chair by chair, not designed in a vacuum.",
  },
];

export function WhyChoose() {
  return (
    <section className="relative py-24 sm:py-32 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Why shop owners choose No2Q"
            title="A queue system that respects everyone's time"
            description="We built No2Q around one belief: a barbershop should feel calm, not chaotic — for the person cutting hair and the person waiting for it."
          />

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mt-10 space-y-6"
          >
            {reasons.map((r) => (
              <motion.div key={r.title} variants={fadeUp} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl glass">
                  <r.icon className="h-5 w-5 text-cyan-300" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">{r.title}</h3>
                  <p className="mt-1 text-sm text-slate-400 leading-relaxed">{r.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-3xl glass p-10 sm:p-12 glow-ring"
        >
          <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-accent-2/20 blur-3xl" />
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-300 mb-4">Our vision</p>
          <p className="font-display text-2xl sm:text-3xl font-medium text-white leading-snug">
            "Every barbershop in the world running on an organized, digital
            queue — with zero customers standing around, ever."
          </p>
          <p className="mt-6 text-sm text-slate-400 leading-relaxed">
            That's the future we're building toward, one shop at a time,
            starting with the token in your customer's pocket.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
