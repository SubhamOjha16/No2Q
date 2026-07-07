import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { SectionHeading, stagger, fadeUp } from "../lib/ui";

const faqs = [
  {
    q: "How does the digital token actually work?",
    a: "When a customer books through No2Q, they instantly get a numbered token tied to your live queue. The app shows their position and estimated wait, and updates automatically as the queue moves.",
  },
  {
    q: "How do customers join the queue?",
    a: "Customers can join two ways: booking ahead in the app, or scanning a shop QR code as a walk-in. Both land in the same queue, so nobody gets skipped.",
  },
  {
    q: "What does No2Q cost for a barbershop?",
    a: "No2Q is free to download and set up. Shops can start managing their queue immediately, with optional premium tools for larger multi-chair setups.",
  },
  {
    q: "Do we need strong internet at the shop?",
    a: "No2Q is built to run smoothly on standard mobile data or Wi-Fi. It's lightweight enough to work reliably even in busy shops with average connections.",
  },
  {
    q: "What if we need help getting set up?",
    a: "Our support team helps you configure chairs, barbers and hours in your first session, and stays available for any questions after that.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="relative py-24 sm:py-32 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow="Questions, answered" title="Frequently asked questions" />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-14 space-y-3"
        >
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <motion.div key={f.q} variants={fadeUp} className="glass rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm sm:text-base font-medium text-white">{f.q}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="shrink-0 text-cyan-300"
                  >
                    <ChevronDown className="h-5 w-5" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-5 text-sm text-slate-400 leading-relaxed">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
