import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
};

export const stagger: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.05 },
  },
};

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] tracking-[0.2em] text-cyan-300/90 uppercase">
      <span className="h-1.5 w-1.5 rounded-full bg-accent-2 shadow-[0_0_10px_2px_var(--color-accent-2)]" />
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "center" | "left";
}) {
  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
      className={`flex flex-col gap-5 ${align === "center" ? "items-center text-center" : "items-start text-left"} max-w-2xl ${align === "center" ? "mx-auto" : ""}`}
    >
      <motion.div variants={fadeUp}>
        <Eyebrow>{eyebrow}</Eyebrow>
      </motion.div>
      <motion.h2
        variants={fadeUp}
        className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold leading-[1.1] text-white"
      >
        {title}
      </motion.h2>
      {description && (
        <motion.p variants={fadeUp} className="text-base sm:text-lg text-slate-400 leading-relaxed">
          {description}
        </motion.p>
      )}
    </motion.div>
  );
}
