import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { SectionHeading, stagger } from "../lib/ui";
import { TicketCard } from "../lib/TicketCard";

const testimonials = [
  {
    name: "Vikram Rao",
    shop: "Owner, Fade & Line Barbershop",
    quote:
      "My waiting area used to feel like a bus stop. Now customers check the app, grab a coffee, and walk in right when it's their turn.",
    initials: "VR",
  },
  {
    name: "Arjun Mehta",
    shop: "Owner, Urban Fade Studio",
    quote:
      "We added three more customers a day just because people aren't walking out anymore when they see a crowd.",
    initials: "AM",
  },
  {
    name: "Sanjay Kapoor",
    shop: "Owner, Classic Cuts",
    quote:
      "Setup took ten minutes. My regulars love that they get a notification instead of sitting around guessing.",
    initials: "SK",
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="relative py-24 sm:py-32 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="From real shop owners"
          title="Barbers are already ditching the clipboard"
        />

        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-16 grid md:grid-cols-3 gap-5"
        >
          {testimonials.map((t) => (
            <TicketCard as="li" key={t.name}>
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber text-amber" />
                ))}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">"{t.quote}"</p>
              <div className="mt-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-accent to-accent-2 font-mono text-xs font-semibold text-white">
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.shop}</p>
                </div>
              </div>
            </TicketCard>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
