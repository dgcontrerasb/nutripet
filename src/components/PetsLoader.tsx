import React from 'react';

/** Perro y gato saltando por turnos. Los movimientos están en index.html, que los muestra antes de cargar la app. */
export const PetsLoader: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div aria-hidden="true" className={`pets ${className}`}>
    <span><img src="/alimentos/perro.webp" alt="" width={360} height={360} draggable={false} /></span>
    <span><img src="/alimentos/gato.webp" alt="" width={360} height={360} draggable={false} /></span>
  </div>
);
