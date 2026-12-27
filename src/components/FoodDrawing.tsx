import React, { useId } from 'react';

type Draw = (g: (name: string) => string) => React.ReactNode;

/** Degradados compartidos: [nombre, color claro, color medio, color oscuro] */
const TONES: Array<[string, string, string, string]> = [
  ['choc', '#8a5533', '#5f3419', '#3b1d0c'],
  ['grape', '#b48ad6', '#7440a3', '#43206b'],
  ['white', '#ffffff', '#f1eee8', '#cfc9bf'],
  ['mint', '#e9fbff', '#a9dfec', '#62aec4'],
  ['dough', '#fff6e2', '#f3dcb0', '#d1ab6d'],
  ['bone', '#fffdf6', '#f1e6cf', '#c9b48d'],
  ['nut', '#e3b27a', '#a9682f', '#6b3a14'],
  ['cream', '#fffaf0', '#f3e2c2', '#d6b98a'],
  ['onion', '#f6c98a', '#d98a3d', '#9c5118'],
  ['crust', '#e9ac62', '#c57a31', '#8d4d17'],
  ['cheese', '#ffe58a', '#f8c33a', '#d9921a'],
  ['tin', '#f4f7f9', '#b9c3ca', '#76838c'],
  ['sausage', '#e88b6c', '#c2523a', '#842b1c'],
  ['egg', '#fff3e4', '#f0c59d', '#c98c5c'],
  ['yolk', '#ffd873', '#f9ac25', '#d97c0a'],
  ['salmon', '#ffb593', '#f47e58', '#cf5531'],
  ['bowl', '#7fb0c9', '#3f7d9d', '#235770'],
  ['pumpkin', '#ffb757', '#ee8420', '#b75609'],
  ['apple', '#f7796a', '#d3322f', '#8f1720'],
  ['carrot', '#ffb055', '#f0801d', '#bd550a'],
  ['leaf', '#9ccf6a', '#5c9a38', '#33691f']
];

const GRAPES: Array<[number, number]> = [
  [33, 38], [47, 35], [61, 38], [27, 50], [41, 49], [55, 49], [68, 50], [35, 62], [48, 62], [61, 62], [42, 74], [55, 74], [48, 85]
];

const RICE: Array<[number, number, number]> = Array.from({ length: 7 }, (_, r) => {
  const half = 33 * Math.sqrt(1 - ((r * 3.7) / 27) ** 2);
  const count = Math.max(2, Math.round(half / 3.4));
  return Array.from({ length: count }, (_, i): [number, number, number] => [
    48 - half + (2 * half * (i + 0.5)) / count, 49 - r * 3.7 + (i % 2) * 1.2, (i * 67 + r * 41) % 180
  ]);
}).flat();

const DRAWINGS: Record<string, Draw> = {
  chocolate: g => (
    <g transform="rotate(-10 48 48)">
      <rect x="22" y="12" width="52" height="72" rx="5" fill={g('choc')} />
      {[0, 1, 2, 3].flatMap(r => [0, 1, 2].map(c => (
        <g key={`${r}${c}`} transform={`translate(${26 + c * 15.4} ${16 + r * 16.6})`}>
          <rect width="13.4" height="14.4" rx="2" fill="#4a2612" />
          <path d="M1 1.8Q1 1 2 1H12L10 3.4H3.4V11L1 13Z" fill="#a56c46" opacity=".75" />
          <rect x="3.2" y="3.2" width="7.6" height="8.4" rx="1" fill="#6b3d20" />
        </g>
      )))}
      <path d="M17 55L25 50L33 56L42 50L51 56L60 50L69 56L79 51V83Q79 88 74 88H22Q17 88 17 83Z" fill="#d9434a" />
      <path d="M17 55L25 50L33 56L42 50L51 56L60 50L69 56L79 51V56L69 61L60 55L51 61L42 55L33 61L25 55L17 60Z" fill="#f7f3ec" />
      <path d="M71 62H79V83Q79 88 74 88H69Z" fill="#a92c35" opacity=".55" />
    </g>
  ),
  uvas: g => (
    <>
      <path d="M49 30Q48 18 55 9" stroke="#7b5a2e" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M51 24Q58 9 78 13Q80 28 64 32Q56 33 51 24Z" fill={g('leaf')} />
      <path d="M54 24Q64 18 74 17" stroke="#33691f" strokeWidth="1.2" fill="none" opacity=".6" />
      {GRAPES.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="8.6" fill={g('grape')} />
          <ellipse cx={x - 2.8} cy={y - 3.2} rx="2.3" ry="1.7" fill="#fff" opacity=".6" />
        </g>
      ))}
    </>
  ),
  xilitol: g => (
    <>
      <g transform="rotate(-14 46 40)">
        <rect x="15" y="21" width="58" height="34" rx="5" fill={g('mint')} />
        <path d="M15 26Q15 21 20 21H68Q73 21 73 26V29H15Z" fill="#fff" opacity=".7" />
        {[0, 1, 2, 3].map(i => (
          <rect key={i} x={20 + i * 13} y="32" width="9.6" height="17" rx="4" fill={g('white')} stroke="#74b5c6" strokeWidth=".8" />
        ))}
      </g>
      {[[33, 72, -18], [54, 76, 12], [72, 64, -30]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <rect x="-10" y="-6" width="20" height="13" rx="5" fill="#9fb9c0" />
          <rect x="-10" y="-7" width="20" height="12" rx="5" fill={g('white')} />
          <path d="M-6-4H4" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  masa_cruda: g => (
    <>
      <path d="M12 73Q9 52 24 40Q34 22 54 26Q76 27 82 48Q91 63 83 74Q70 84 47 83Q19 84 12 73Z" fill={g('dough')} />
      <path d="M30 45Q40 31 55 34M66 40Q74 45 75 54M24 62Q30 55 38 57M52 66Q62 60 70 66" stroke="#c39a5b" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".7" />
      {[[45, 47, 4], [58, 51, 2.8], [35, 70, 3], [70, 72, 2.4], [49, 73, 2]].map(([x, y, r], i) => (
        <g key={i}><circle cx={x} cy={y} r={r} fill="#dcb880" /><circle cx={x - .6} cy={y - .8} r={r * .75} fill="#fff4dc" /></g>
      ))}
      <path d="M22 50Q29 36 40 32" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".8" />
    </>
  ),
  huesos_cocidos: g => (
    <g transform="rotate(-36 48 48)">
      <path d="M22 41C15 43 7 39 7 31C7 23 17 20 22 26C27 31 26 37 31 40H65C70 37 69 31 74 26C79 20 89 23 89 31C89 39 81 43 78 45C82 48 89 51 89 59C89 67 79 70 74 64C69 59 70 55 65 54H31C26 55 27 59 22 64C17 70 7 67 7 59C7 51 14 48 18 45Z" fill="#bfa87d" transform="translate(-1 2.4)" />
      <path d="M22 41C15 43 7 39 7 31C7 23 17 20 22 26C27 31 26 37 31 40H65C70 37 69 31 74 26C79 20 89 23 89 31C89 39 81 43 78 45C82 48 89 51 89 59C89 67 79 70 74 64C69 59 70 55 65 54H31C26 55 27 59 22 64C17 70 7 67 7 59C7 51 14 48 18 45Z" fill={g('bone')} />
      <path d="M12 31Q13 26 18 27M33 43H60M76 29Q80 25 84 29" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M46 40L50 45L46 48L51 54" stroke="#8a6b3d" strokeWidth="1.8" fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </g>
  ),
  nueces_macadamia: g => (
    <>
      <circle cx="37" cy="44" r="25" fill={g('nut')} />
      <path d="M20 34Q27 23 39 24" stroke="#f6d3a5" strokeWidth="3.4" fill="none" strokeLinecap="round" opacity=".85" />
      <path d="M37 19Q43 43 35 69" stroke="#6b3a14" strokeWidth="1.6" fill="none" opacity=".65" />
      <circle cx="63" cy="62" r="23" fill="#71401a" />
      <circle cx="63" cy="61" r="20" fill="#c98f55" />
      <circle cx="63" cy="61" r="15.5" fill={g('cream')} />
      <path d="M54 55Q58 49 65 50" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  cebolla: g => (
    <>
      <path d="M48 7Q44 20 36 27Q13 36 13 56Q13 79 42 82H54Q83 79 83 56Q83 36 60 27Q52 20 50 7Z" fill={g('onion')} />
      <path d="M44 25Q27 40 31 62Q34 76 43 81M52 25Q69 40 65 62Q62 76 53 81M48 23V81" stroke="#a65c20" strokeWidth="1.5" fill="none" opacity=".6" />
      <path d="M22 50Q24 39 34 34" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".65" />
      <path d="M41 82L36 89M46 82L45 91M51 82L53 91M55 82L61 88" stroke="#b08a57" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  pan_blanco: g => (
    <>
      <path d="M25 27Q14 14 34 12H69Q90 13 83 31Q81 34 80 36V75Q80 81 74 81H34Q26 81 26 75Z" fill="#8d4d17" />
      <path d="M17 30Q7 16 27 14H60Q81 16 73 34Q71 37 70 39V77Q70 83 64 83H25Q19 83 19 77V39Q18 34 17 30Z" fill={g('crust')} />
      <path d="M22 30Q14 20 28 19H59Q75 21 68 33Q65 36 65 40V74Q65 78 61 78H28Q24 78 24 74V40Q24 34 22 30Z" fill={g('cream')} />
      {[[34, 35], [48, 29], [55, 45], [36, 53], [47, 61], [57, 68], [33, 69], [44, 44]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="2" ry="1.3" fill="#d9bd8d" />
      ))}
    </>
  ),
  queso_lacteos: g => (
    <>
      <path d="M8 47L62 19Q84 26 88 46L8 51Z" fill="#ffefaa" />
      <path d="M8 49L88 45V72Q88 76 84 76L12 81Q8 81 8 77Z" fill={g('cheese')} />
      <path d="M8 49L88 45" stroke="#fff6cc" strokeWidth="2" />
      {[[27, 64, 7, 6], [51, 58, 5, 4.4], [70, 66, 7, 5.6], [44, 74, 4, 3]].map(([x, y, a, b], i) => (
        <g key={i}><ellipse cx={x} cy={y} rx={a} ry={b} fill="#c07c12" /><ellipse cx={x + .8} cy={y + 1.2} rx={a - 1.2} ry={b - 1.2} fill="#e9a825" /></g>
      ))}
      <ellipse cx="62" cy="33" rx="6" ry="3.2" fill="#e9b93f" />
      <ellipse cx="42" cy="41" rx="4" ry="2" fill="#e9b93f" />
    </>
  ),
  atun_enlatado: g => (
    <>
      <path d="M11 46V66Q14 82 48 82T85 66V46Z" fill={g('tin')} />
      <path d="M11 53V65Q15 79 48 79T85 65V53Q79 66 48 66T11 53Z" fill="#3e83a8" />
      <path d="M38 71Q46 65 55 70L61 66V77L55 73Q46 78 38 71Z" fill="#fff" />
      <ellipse cx="48" cy="46" rx="37" ry="16" fill="#e8edf0" stroke="#8d9aa3" strokeWidth="1.4" />
      <ellipse cx="48" cy="46.5" rx="32" ry="12.6" fill="#b2726a" />
      {[[30, 45, 10], [44, 41, -8], [60, 44, 14], [38, 51, -12], [54, 52, 6], [70, 47, -16]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <rect x="-9" y="-4" width="18" height="8" rx="3" fill={i % 2 ? '#ecc0b0' : '#dfa596'} />
          <path d="M-6-1H6M-5 1.8H5" stroke="#b97a6c" strokeWidth=".9" />
        </g>
      ))}
      <path d="M14 40Q22 15 57 14Q83 15 83 39" fill="none" stroke="#9aa6ae" strokeWidth="3.6" strokeLinecap="round" />
    </>
  ),
  embutidos_salchichas: g => (
    <>
      <path d="M17 31Q36 57 76 47" stroke="#6f2014" strokeWidth="21" fill="none" strokeLinecap="round" />
      <path d="M17 29Q36 55 76 45" stroke={g('sausage')} strokeWidth="19" fill="none" strokeLinecap="round" />
      <path d="M17 25Q36 47 73 40" stroke="#f8b59b" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".8" />
      {[[31, 74], [53, 76], [73, 70]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y + 1} r="12.5" fill="#7c2419" />
          <circle cx={x} cy={y} r="12" fill="#d9705a" />
          {[[-4, -4], [3, -5], [5, 3], [-2, 4], [-6, 2], [0, -1]].map(([a, b], k) => <circle key={k} cx={x + a} cy={y + b} r="1.5" fill="#fbdccf" />)}
        </g>
      ))}
    </>
  ),
  huevo_cocido: g => (
    <>
      <path d="M31 12C46 12 57 33 57 49C57 64 46 73 31 73S6 64 6 49C6 33 16 12 31 12Z" fill={g('egg')} />
      <path d="M18 36Q21 24 29 21" stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" opacity=".85" />
      <g transform="rotate(16 63 60)">
        <ellipse cx="63" cy="62" rx="23" ry="27" fill="#d4cec3" />
        <ellipse cx="63" cy="60" rx="23" ry="27" fill={g('white')} />
        <circle cx="63" cy="65" r="12.5" fill={g('yolk')} />
        <path d="M55 61Q58 56 63 56" stroke="#fff0b8" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      </g>
    </>
  ),
  pescado_salmon: g => (
    <>
      <path d="M10 60Q9 38 32 27Q58 14 83 27Q91 33 86 43Q74 68 41 78Q12 83 10 60Z" fill="#8c98a0" />
      <path d="M11 56Q11 36 33 25Q58 13 82 25Q89 30 84 40Q72 63 41 73Q13 78 11 56Z" fill={g('salmon')} />
      <path d="M21 62Q22 42 38 31M34 66Q34 45 52 27M48 62Q49 45 65 27M62 54Q64 42 76 30" stroke="#ffe1d2" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M57 86Q74 85 86 67" stroke="#5c9a38" strokeWidth="2" fill="none" strokeLinecap="round" />
      {[[63, 85, -20], [71, 81, -40], [79, 75, -55], [84, 69, -70]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx="6" ry="1.9" fill="#74ad4c" transform={`rotate(${r + 90} ${x} ${y})`} />
      ))}
    </>
  ),
  arroz_blanco: g => (
    <>
      <path d="M15 51Q18 24 48 23T81 51Z" fill="#e9e4da" />
      {RICE.map(([x, y, r], i) => (
        <ellipse key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} rx="4.2" ry="1.9" fill={i % 4 ? '#fff' : '#f6f1e6'} stroke="#d3cbbb" strokeWidth=".6" transform={`rotate(${r} ${x.toFixed(1)} ${y.toFixed(1)})`} />
      ))}
      <path d="M8 49H88Q87 74 65 83H31Q9 74 8 49Z" fill={g('bowl')} />
      <path d="M8 49H88L87 55H9Z" fill="#a9d0e2" />
      <path d="M18 61Q21 71 31 76" stroke="#cfe7f1" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
      <rect x="32" y="82" width="32" height="5" rx="2" fill="#235770" />
    </>
  ),
  ahuyama_calabaza: g => (
    <>
      <ellipse cx="25" cy="55" rx="18" ry="26" fill="#cf6a10" />
      <ellipse cx="71" cy="55" rx="18" ry="26" fill="#c05c0a" />
      <ellipse cx="35" cy="55" rx="17" ry="29" fill={g('pumpkin')} />
      <ellipse cx="61" cy="55" rx="17" ry="29" fill={g('pumpkin')} />
      <ellipse cx="48" cy="56" rx="14" ry="31" fill={g('pumpkin')} />
      <path d="M42 28Q45 17 40 10L51 8Q51 19 56 28Z" fill={g('leaf')} />
      <path d="M41 39Q38 50 40 62M24 41Q20 50 22 60" stroke="#ffdc9c" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".75" />
    </>
  ),
  manzana: g => (
    <>
      <path d="M48 28Q32 17 19 29Q7 42 15 63Q23 86 39 86Q44 86 48 83Q52 86 57 86Q73 86 81 63Q89 42 77 29Q64 17 48 28Z" fill={g('apple')} />
      <path d="M34 28Q48 37 62 28Q55 24 48 28Q41 24 34 28Z" fill="#7f141c" opacity=".55" />
      <path d="M48 31Q47 18 52 9" stroke="#6d4522" strokeWidth="3.6" fill="none" strokeLinecap="round" />
      <path d="M53 20Q59 7 77 9Q75 24 53 20Z" fill={g('leaf')} />
      <path d="M22 49Q21 38 29 34" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".65" />
    </>
  ),
  zanahoria: g => (
    <g transform="rotate(42 48 48)">
      <path d="M46 28Q31 17 34 2Q44 8 47 20Q46 7 50-4Q58 7 51 20Q55 8 66 4Q66 19 51 28Z" fill={g('leaf')} />
      <path d="M33 30Q34 23 48 23T64 30Q67 47 53 87Q48 96 44 87Q30 47 33 30Z" fill={g('carrot')} />
      <path d="M34 39H43M53 45H63M36 52H45M52 59H60M41 66H47M47 75H54" stroke="#b9560d" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M41 31Q38 44 43 59" stroke="#ffdbaa" strokeWidth="3.2" fill="none" strokeLinecap="round" opacity=".8" />
    </g>
  )
};

/** Dibujo del alimento. Vectorial: nítido a cualquier tamaño y casi sin peso. */
export const FoodDrawing: React.FC<{ foodId: string; className?: string }> = ({ foodId, className }) => {
  const id = useId().replace(/:/g, '');
  const draw = DRAWINGS[foodId];
  if (!draw) return null;
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <defs>
        {TONES.map(([name, light, mid, dark]) => (
          <radialGradient key={name} id={`${id}${name}`} cx=".34" cy=".26" r=".85">
            <stop offset="0" stopColor={light} />
            <stop offset=".5" stopColor={mid} />
            <stop offset="1" stopColor={dark} />
          </radialGradient>
        ))}
      </defs>
      <ellipse cx="48" cy="89" rx="31" ry="4" fill="#1c1917" opacity=".12" />
      {draw(name => `url(#${id}${name})`)}
    </svg>
  );
};
