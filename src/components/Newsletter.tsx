import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Check } from "lucide-react";
import { fadeUp, stagger } from "../lib/ui";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <section className="relative py-16 px-4 sm:px-6">
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.4 }}
        className="mx-auto max-w-3xl rounded-3xl glass px-6 py-10 sm:px-10 sm:py-12 text-center"
      >
        <motion.h3 variants={fadeUp} className="font-display text-xl sm:text-2xl font-semibold text-white">
          Get product updates for your shop
        </motion.h3>
        <motion.p variants={fadeUp} className="mt-2 text-sm text-slate-400">
          One short email whenever we ship something that helps your queue move faster.
        </motion.p>

        <motion.form
          variants={fadeUp}
          onSubmit={(e) => {
            e.preventDefault();
            if (email) setSent(true);
          }}
          className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@barbershop.com"
            className="flex-1 rounded-full bg-white/5 border border-white/10 px-5 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60 transition-colors"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-linear-to-r from-accent to-accent-2 px-6 py-3 text-sm font-medium text-white shrink-0"
          >
            {sent ? <Check className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            {sent ? "Subscribed" : "Subscribe"}
          </button>
        </motion.form>
      </motion.div>
    </section>
  );
}
