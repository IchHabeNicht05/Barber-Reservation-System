import React from 'react';
import Header from './components/Header';
import BookingSystem from './components/BookingSystem';
import Success from './components/Success';

function App() {

  const isSuccess = window.location.pathname === '/success' || new URLSearchParams(window.location.search).get('success');

  if (isSuccess) {
    return <Success />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 font-sans antialiased">
      <Header />
      <BookingSystem />
    </div>
  );
}

export default App;