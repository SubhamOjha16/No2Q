import { motion } from "framer-motion";
import { Smartphone, Ticket, MapPin, Scissors } from "lucide-react";
import { SectionHeading, fadeUp, stagger } from "../lib/ui";

const steps = [
  {
    icon: Smartphone,
    title: "Customer opens No2Q",
    desc: "They open the app and find your shop in seconds — no calling, no guessing.",
  },
  {
    icon: Ticket,
    title: "Books a digital token",
    desc: "One tap issues a live queue token with a real position and wait estimate.",
  },
  {
    icon: MapPin,
    title: "Visits only when their turn is near",
    desc: "No2Q notifies them shortly before it's their turn, so they arrive right on time.",
  },
  {
    icon: Scissors,
    title: "Gets haircut without waiting",
    desc: "They walk straight to the chair. No crowd, no awkward waiting room.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-24 sm:py-32 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          eyebrow="From tap to trim"
          title="How No2Q works"
          description="Four simple steps between an idea and a customer sitting in your chair, calm and on time."
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
          className="relative mt-20"
        >
          <div className="absolute left-[27px] sm:left-9 top-2 bottom-2 w-px bg-linear-to-b from-accent via-accent-2/60 to-transparent" />

          <div className="space-y-14">
            {steps.map((s, i) => (
              <motion.div key={s.title} variants={fadeUp} className="relative flex gap-6 sm:gap-8">
                <div className="relative z-10 flex h-14 w-14 sm:h-[72px] sm:w-[72px] shrink-0 items-center justify-center rounded-2xl glass glow-ring">
                  <s.icon className="h-6 w-6 sm:h-7 sm:w-7 text-cyan-300" />
                  <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-linear-to-br from-accent to-accent-2 font-mono text-[11px] font-semibold text-white">
                    {i + 1}
                  </span>
                </div>
                <div className="pt-1 sm:pt-3">
                  <h3 className="text-lg sm:text-xl font-semibold text-white">{s.title}</h3>
                  <p className="mt-2 max-w-md text-sm sm:text-base text-slate-400 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
