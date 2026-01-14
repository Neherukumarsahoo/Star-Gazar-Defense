'use client';

import dynamic from 'next/dynamic';

const StarGazerGame = dynamic(() => import('./components/StarGazerGame'), {
  ssr: false,
  loading: () => (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100vw',
      height: '100vh',
      color: 'white',
      backgroundColor: '#000'
    }}>
      Loading Vision Engines...
    </div>
  )
});

export default function Home() {
  return (
    <main style={{ width: '100vw', height: '100vh', margin: 0, padding: 0 }}>
      <StarGazerGame />
    </main>
  );
}
