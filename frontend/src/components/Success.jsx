import React from 'react';

export default function Success() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 p-10 rounded-3xl text-center shadow-2xl">
        <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-white mb-4 uppercase tracking-tight">Rezervace hotova!</h2>
        <p className="text-zinc-400 mb-8 leading-relaxed">
          Děkujeme! Tvůj termín byl úspěšně zarezervován. Potvrzení o platbě ti právě přistálo v e-mailu.
        </p>
        <button 
          onClick={() => window.location.href = '/'}
          className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-xl transition-all uppercase text-sm tracking-widest"
        >
          Zpět na úvod
        </button>
      </div>
    </div>
  );
}