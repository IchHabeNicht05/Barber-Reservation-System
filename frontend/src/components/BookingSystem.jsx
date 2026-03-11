import React, { useState, useEffect } from 'react';
import axios from 'axios';
import SlotCard from './SlotCard';

export default function BookingSystem() {
  const [slots, setSlots] = useState([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get('http://localhost:8000/api/slots')
      .then(res => setSlots(res.data))
      .catch(err => console.error("Chyba při načítání:", err));
  }, []);

  const handleBook = async (slotId) => {
    if (!email) return alert("Zadejte prosím svůj e-mail.");
    setLoading(true); // <--- Zapneme loading
    try {
      const res = await axios.post(`http://localhost:8000/api/book/${slotId}?email=${email}`);
      window.location.href = res.data.checkout_url;
    } catch (err) {
      alert("Chyba při vytváření platby.");
      setLoading(false); // <--- Vypneme při chybě
    }
  };

  const handleAdminReset = async () => {
    if (window.confirm("Opravdu chceš resetovat všechny termíny pro demo?")) {
      try {
        await fetch('http://localhost:8000/api/admin/reset');
        window.location.reload(); 
      } catch (err) {
        console.error("Chyba:", err);
        alert("Chyba při resetu databáze.");
      }
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 py-12">
      <div className="mb-12 max-w-md mx-auto">
        <label className="block text-sm font-medium text-zinc-400 mb-2 text-center uppercase tracking-widest">
          Váš E-mail pro potvrzení
        </label>
        <input
          type="email"
          placeholder="např. karel@email.cz"
          className="w-full bg-zinc-800 border border-zinc-700 text-white p-4 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-center transition-all"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="text-amber-500 font-bold animate-pulse text-xl uppercase tracking-widest">
            Přesměrování k platbě...
          </div>
        </div>
      )}

      <h2 className="text-xl text-zinc-300 mb-8 uppercase tracking-widest text-center">
        Dostupné termíny na dnešek
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {slots.map(slot => (
          <SlotCard key={slot.id} slot={slot} onBook={handleBook} />
        ))}
      </div>
      
      {slots.length === 0 && (
        <p className="text-zinc-500 text-center py-20 italic">Všechny termíny jsou dnes obsazené.</p>
      )}

      <div className="fixed bottom-4 right-4 z-50 opacity-100"> {/* Přidal jsem z-50 */}
  <button 
    onClick={handleAdminReset}
    className="text-[10px] text-amber-500 border border-amber-500/50 bg-zinc-900 px-3 py-2 rounded uppercase tracking-tighter shadow-xl"
  >
    Reset Demo DB
  </button>
</div>
    </main>
  );
}