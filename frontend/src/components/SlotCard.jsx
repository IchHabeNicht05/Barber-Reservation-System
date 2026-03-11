export default function SlotCard({ slot, onBook }) {
  return (
    <div className="group relative p-6 bg-zinc-800 border border-zinc-700 rounded-xl transition-all hover:border-amber-500/50 hover:bg-zinc-800/80 shadow-xl">
      <div className="flex flex-col items-center gap-4">
        <span className="text-2xl font-semibold text-white group-hover:text-amber-400 transition-colors">
          {new Date(slot.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
        <div className="w-12 h-0.5 bg-amber-500/20 group-hover:w-20 transition-all duration-300"></div>
        <button
          onClick={() => onBook(slot.id)}
          className="w-full py-2 px-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-lg transition-transform active:scale-95 uppercase text-sm tracking-tighter"
        >
          Rezervovat
        </button>
      </div>
    </div>
  );
}