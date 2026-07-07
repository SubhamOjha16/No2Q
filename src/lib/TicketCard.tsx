import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { fadeUp } from "./ui";

/**
 * TicketCard — the site's signature element.
 * Shaped like a physical queue ticket stub: punched notches on either
 * side and a dashed perforation, echoing the paper tokens barbershops
 * already use — just digitized.
 */
export function TicketCard({
  children,
  className = "",
  tokenNo,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  tokenNo?: string;
  as?: "div" | "li";
}) {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      variants={fadeUp}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className={`relative glass rounded-2xl p-6 sm:p-7 overflow-hidden group ${className}`}
    >
      {/* punched notches */}
      <span className="absolute -left-3 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-ink border border-white/10" />
      <span className="absolute -right-3 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-ink border border-white/10" />

      {tokenNo ? (
        <>
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-dashed border-white/10">
            <span className="font-mono text-[10px] tracking-[0.15em] text-slate-500 group-hover:text-cyan-300 transition-colors">
              TOKEN №&nbsp;{tokenNo}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-white/20 group-hover:bg-(--color-accent-2) transition-colors" />
          </div>
          {children}
        </>
      ) : (
        children
      )}

      <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-linear-to-br from-accent/10 via-transparent to-accent-2/10" />
    </Comp>
  );
}
