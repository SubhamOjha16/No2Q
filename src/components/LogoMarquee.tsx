const items = [
  "Fade & Line",
  "The Barber Co.",
  "Sharp Studio",
  "Classic Cuts",
  "Kingpin Barbershop",
  "Urban Fade",
  "Style Bros",
  "Clean Cuts Club",
];

export function LogoMarquee() {
  const loop = [...items, ...items];
  return (
    <section className="relative py-10 border-y border-white/5">
      <p className="text-center text-xs uppercase tracking-[0.25em] text-slate-500 mb-6">
        Shops already running on No2Q
      </p>
      <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div className="flex w-max gap-14 animate-marquee">
          {loop.map((name, i) => (
            <span
              key={i}
              className="font-display text-xl sm:text-2xl font-medium text-slate-600 whitespace-nowrap hover:text-slate-300 transition-colors"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
