export default function Header() {
  return (
    <header className="py-12 text-center bg-zinc-900 border-b border-zinc-800">
      <h1 className="text-4xl font-bold tracking-widest text-white uppercase md:text-6xl">
        The <span className="text-amber-500">Barber</span> Shop
      </h1>
      <p className="mt-4 text-zinc-400 font-light tracking-wide">
        PREMIUM GROOMING & TRADITIONAL CUTS
      </p>
    </header>
  );
}