import { motion } from "framer-motion";
import {
  Ticket,
  Radar,
  Users,
  BellRing,
  Store,
  Timer,
  Smile,
  LayoutDashboard,
} from "lucide-react";
import { SectionHeading, stagger } from "../lib/ui";
import { TicketCard } from "../lib/TicketCard";

const features = [
  {
    icon: Ticket,
    title: "Digital Token System",
    desc: "Replace paper slips and shouted names with clean, numbered digital tokens customers can trust.",
  },
  {
    icon: Radar,
    title: "Real-time Queue Tracking",
    desc: "Watch the queue move live — who's next, who's waiting, and how long it'll actually take.",
  },
  {
    icon: Users,
    title: "Walk-in + Online Customers",
    desc: "Merge walk-ins and online bookings into one single, fair queue automatically.",
  },
  {
    icon: BellRing,
    title: "Instant Notifications",
    desc: "Customers get pinged the moment their turn is close — no more standing around.",
  },
  {
    icon: Store,
    title: "Easy Shop Management",
    desc: "Add chairs, barbers and services in minutes. Built for shop owners, not IT teams.",
  },
  {
    icon: Timer,
    title: "Reduce Waiting Time",
    desc: "Shops running No2Q cut average customer wait time dramatically within weeks.",
  },
  {
    icon: Smile,
    title: "Increase Customer Satisfaction",
    desc: "A calmer waiting room means better reviews, more repeat visits, more referrals.",
  },
  {
    icon: LayoutDashboard,
    title: "Professional Dashboard",
    desc: "One clean dashboard to see today's flow, busiest hours, and shop performance.",
  },
];

export function Features() {
  return (
    <section id="features" className="relative py-24 sm:py-32 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Built for the chair, not the boardroom"
          title={
            <>
              Everything a barbershop needs to{" "}
              <span className="text-gradient">kill the queue</span>
            </>
          }
          description="No2Q replaces the guesswork of walk-in barbering with a system your customers actually enjoy using."
        />

        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {features.map((f, i) => (
            <TicketCard as="li" key={f.title} tokenNo={String(i + 1).padStart(2, "0")}>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-accent/20 to-accent-2/20 border border-white/10">
                <f.icon className="h-5 w-5 text-cyan-300" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </TicketCard>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
