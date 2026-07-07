export function BackgroundFX() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,black,transparent)]" />
      <div className="absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full bg-accent/25 blur-[120px] animate-blob" />
      <div className="absolute top-[30%] -right-40 h-[480px] w-[480px] rounded-full bg-accent-2/20 blur-[130px] animate-blob [animation-delay:-6s]" />
      <div className="absolute bottom-[-10%] left-[20%] h-[420px] w-[420px] rounded-full bg-amber/10 blur-[130px] animate-blob [animation-delay:-11s]" />
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-ink" />
    </div>
  );
}
