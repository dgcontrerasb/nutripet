import React, { useId } from 'react';
import type { PlannedMeal } from '../utils/mealPlan';

/** Puntos repartidos de forma pareja dentro de un círculo (siempre en el mismo sitio). */
const spread = (count: number, radius: number) =>
  Array.from({ length: count }, (_, i) => {
    const r = radius * Math.sqrt((i + 0.5) / count);
    const angle = i * 2.39996;
    return { x: 60 + r * Math.cos(angle), y: 60 + r * Math.sin(angle), turn: (i * 47) % 180 };
  });

const KIBBLE = spread(86, 37);
const KIBBLE_TONES = ['#b0713a', '#a26431', '#bd7e45', '#96592a'];

const MEAT = spread(17, 33);
const MEAT_TONES = ['#c0554c', '#a9443d', '#cf6d60'];
const VEGETABLES = spread(20, 34);

interface FoodPlateProps {
  food: PlannedMeal['food'];
  empty?: boolean;
  className?: string;
}

/** Plato visto desde arriba. Es un dibujo vectorial: no pesa como una foto. */
export const FoodPlate: React.FC<FoodPlateProps> = ({ food, empty = false, className }) => {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dedbd4" />
        </linearGradient>
        <radialGradient id={`${id}well`} cx="0.5" cy="0.45" r="0.55">
          <stop offset="0.7" stopColor="#f3f1ec" />
          <stop offset="1" stopColor="#cfcbc2" />
        </radialGradient>
        <clipPath id={`${id}clip`}>
          <circle cx="60" cy="60" r="41.5" />
        </clipPath>
      </defs>
      <ellipse cx="61" cy="65" rx="54" ry="53" fill="#1c1917" opacity="0.1" />
      <circle cx="60" cy="60" r="54" fill={`url(#${id}rim)`} stroke="#d6d3cb" strokeWidth="0.6" />
      <circle cx="60" cy="60" r="43" fill={`url(#${id}well)`} />
      {!empty && (
        <g clipPath={`url(#${id}clip)`}>
          {food === 'kibble' ? (
            <>
              <circle cx="60" cy="60" r="41" fill="#70401c" />
              {KIBBLE.map((p, i) => (
                <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.turn})`}>
                  <ellipse cy="0.7" rx="5" ry="4.2" fill="#5b3214" />
                  <ellipse rx="4.8" ry="3.9" fill={KIBBLE_TONES[i % 4]} />
                  <ellipse cx="-1.2" cy="-1.2" rx="1.9" ry="1.2" fill="#dba873" opacity="0.55" />
                </g>
              ))}
            </>
          ) : (
            <>
              <circle cx="60" cy="60" r="41" fill="#7d2f2a" />
              {MEAT.map((p, i) => (
                <g key={`m${i}`} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.turn})`}>
                  <path d="M-10-5Q-7-10 1-8T11-4Q13 3 7 7T-6 7Q-13 3-10-5Z" fill="#74251f" transform="translate(0.6 1.4)" />
                  <path d="M-10-5Q-7-10 1-8T11-4Q13 3 7 7T-6 7Q-13 3-10-5Z" fill={MEAT_TONES[i % 3]} />
                  <path d="M-6-3Q0-6 6-2M-5 3Q1 0 5 3" fill="none" stroke="#f0b7ab" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
                </g>
              ))}
              {VEGETABLES.map((p, i) => (
                <g key={`v${i}`} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.turn})`}>
                  {i % 3 === 0 ? (
                    <>
                      <rect x="-3.4" y="-3" width="7.2" height="6.8" rx="1.4" fill="#b45a12" />
                      <rect x="-3.6" y="-3.5" width="7.2" height="6.4" rx="1.4" fill="#ec8f35" />
                    </>
                  ) : i % 3 === 1 ? (
                    <>
                      <path d="M-6 0Q0-5.5 6 0Q0 5.5-6 0Z" fill="#4f8a3c" />
                      <path d="M-4.5 0H4.5" stroke="#a5cf8b" strokeWidth="0.7" />
                    </>
                  ) : null}
                </g>
              ))}
            </>
          )}
        </g>
      )}
      <path d="M22 42A42 42 0 0 1 45 20" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
};
