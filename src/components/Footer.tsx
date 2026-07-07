import { AtSign, Globe2, MessageCircle, Send } from "lucide-react";
import logo from "../assets/logo.png";

const links = {
  Product: [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how-it-works" },
    { label: "FAQ", href: "#faq" },
  ],
  Company: [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Contact", href: "#" },
  ],
};

export function Footer() {
  return (
    <footer className="relative border-t border-white/5 px-4 sm:px-6 pt-16 pb-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
          <div className="col-span-2">
            <a href="#top" className="flex items-center gap-2.5">
              <img src={logo} alt="No2Q for Barber logo" className="h-9 w-9 rounded-lg object-cover" />
              <span className="font-display text-lg font-semibold text-white">No2Q for Barber</span>
            </a>
            <p className="mt-4 max-w-xs text-sm text-slate-400 leading-relaxed">
              Digital queue tokens for barbershops. No more waiting rooms, no more crowd — just calmer shops and happier customers.
            </p>
            <div className="mt-6 flex gap-3">
              {[AtSign, Globe2, MessageCircle, Send].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="flex h-9 w-9 items-center justify-center rounded-full glass text-slate-400 hover:text-white transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <p className="text-sm font-semibold text-white mb-4">{title}</p>
              <ul className="space-y-3">
                {items.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="text-sm text-slate-400 hover:text-white transition-colors">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/5 pt-6">
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} No2Q for Barber. All rights reserved.</p>
          <p className="text-xs text-slate-600 font-mono">Made for shops that hate long queues.</p>
        </div>
      </div>
    </footer>
  );
}
