import { motion } from "framer-motion";
import { useCounter } from "../hooks/useCounter";
import { stagger, fadeUp } from "../lib/ui";

const stats = [
  { target: 5000, suffix: "+", label: "Happy Customers" },
  { target: 500, suffix: "+", label: "Barber Shops" },
  { target: 10000, suffix: "+", label: "Digital Tokens Issued" },
  { target: 99, suffix: "%", label: "Customer Satisfaction" },
];

function Stat({ target, suffix, label }: { target: number; suffix: string; label: string }) {
  const { ref, value } = useCounter(target);
  return (
    <motion.div ref={ref} variants={fadeUp} className="text-center">
      <p className="font-display text-4xl sm:text-5xl font-bold text-gradient">
        {value.toLocaleString()}
        {suffix}
      </p>
      <p className="mt-2 text-xs sm:text-sm text-slate-400 uppercase tracking-[0.15em]">{label}</p>
    </motion.div>
  );
}

export function Statistics() {
  return (
    <section className="relative py-20 sm:py-24 px-4 sm:px-6 border-y border-white/5">
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
        className="mx-auto max-w-5xl grid grid-cols-2 md:grid-cols-4 gap-10"
      >
        {stats.map((s) => (
          <Stat key={s.label} {...s} />
        ))}
      </motion.div>
    </section>
  );
}
