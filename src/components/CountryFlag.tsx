import React from 'react';

export type FlagCode = 'CO' | 'MX' | 'AR' | 'CL' | 'PE' | 'ES' | 'US' | 'CA' | 'GB' | 'AU' | 'EU' | 'PL';

interface CountryFlagProps {
  code: FlagCode | string;
  className?: string;
}

/**
 * Vector SVG country/region flags (works offline in PWA and renders crisply on Windows, macOS, iOS & Android).
 */
export const CountryFlag: React.FC<CountryFlagProps> = ({ code, className = 'w-5 h-3.5' }) => {
  const baseClass = `${className} rounded-[3px] overflow-hidden shrink-0 shadow-2xs border border-stone-200/90 dark:border-stone-700 inline-block`;

  switch (code) {
    case 'CO':
      return (
        <svg viewBox="0 0 640 480" className={baseClass} aria-label="Colombia">
          <path fill="#FCD116" d="M0 0h640v240H0z" />
          <path fill="#003893" d="M0 240h640v120H0z" />
          <path fill="#CE1126" d="M0 360h640v120H0z" />
        </svg>
      );
    case 'MX':
      return (
        <svg viewBox="0 0 640 480" className={baseClass} aria-label="México">
          <path fill="#006847" d="M0 0h213.3v480H0z" />
          <path fill="#ffffff" d="M213.3 0h213.4v480H213.3z" />
          <path fill="#CE1126" d="M426.7 0H640v480H426.7z" />
          <circle cx="320" cy="240" r="28" fill="#8B5A2B" opacity="0.9" />
          <circle cx="320" cy="240" r="16" fill="#FCD116" opacity="0.85" />
        </svg>
      );
    case 'AR':
      return (
        <svg viewBox="0 0 640 480" className={baseClass} aria-label="Argentina">
          <path fill="#74ACDF" d="M0 0h640v160H0zM0 320h640v160H0z" />
          <path fill="#ffffff" d="M0 160h640v160H0z" />
          <circle cx="320" cy="240" r="30" fill="#F6B40E" />
        </svg>
      );
    case 'CL':
      return (
        <svg viewBox="0 0 640 480" className={baseClass} aria-label="Chile">
          <path fill="#D52B1E" d="M0 240h640v240H0z" />
          <path fill="#ffffff" d="M240 0h400v240H240z" />
          <path fill="#0039A6" d="M0 0h240v240H0z" />
          <polygon fill="#ffffff" points="120,52 132,90 172,90 140,114 152,152 120,128 88,152 100,114 68,90 108,90" />
        </svg>
      );
    case 'PE':
      return (
        <svg viewBox="0 0 640 480" className={baseClass} aria-label="Perú">
          <path fill="#D91023" d="M0 0h213.3v480H0zM426.7 0H640v480H426.7z" />
          <path fill="#ffffff" d="M213.3 0h213.4v480H213.3z" />
        </svg>
      );
    case 'ES':
      return (
        <svg viewBox="0 0 640 480" className={baseClass} aria-label="España">
          <path fill="#AA151B" d="M0 0h640v120H0zM0 360h640v120H0z" />
          <path fill="#F1BF00" d="M0 120h640v240H0z" />
          <rect x="180" y="200" width="40" height="80" rx="6" fill="#AA151B" opacity="0.85" />
        </svg>
      );
    case 'US':
      return (
        <svg viewBox="0 0 640 480" className={baseClass} aria-label="United States">
          <path fill="#ffffff" d="M0 0h640v480H0z" />
          <path fill="#B22234" d="M0 0h640v37H0zm0 74h640v37H0zm0 74h640v37H0zm0 74h640v37H0zm0 74h640v37H0zm0 74h640v37H0zm0 73h640v37H0z" />
          <path fill="#3C3B6E" d="M0 0h280v259H0z" />
          <g fill="#ffffff">
            <circle cx="42" cy="38" r="10" /><circle cx="96" cy="38" r="10" /><circle cx="150" cy="38" r="10" /><circle cx="204" cy="38" r="10" /><circle cx="250" cy="38" r="10" />
            <circle cx="69" cy="84" r="10" /><circle cx="123" cy="84" r="10" /><circle cx="177" cy="84" r="10" /><circle cx="231" cy="84" r="10" />
            <circle cx="42" cy="130" r="10" /><circle cx="96" cy="130" r="10" /><circle cx="150" cy="130" r="10" /><circle cx="204" cy="130" r="10" /><circle cx="250" cy="130" r="10" />
            <circle cx="69" cy="176" r="10" /><circle cx="123" cy="176" r="10" /><circle cx="177" cy="176" r="10" /><circle cx="231" cy="176" r="10" />
            <circle cx="42" cy="222" r="10" /><circle cx="96" cy="222" r="10" /><circle cx="150" cy="222" r="10" /><circle cx="204" cy="222" r="10" /><circle cx="250" cy="222" r="10" />
          </g>
        </svg>
      );
    case 'CA':
      return (
        <svg viewBox="0 0 640 480" className={baseClass} aria-label="Canada">
          <path fill="#D80621" d="M0 0h160v480H0zM480 0h160v480H480z" />
          <path fill="#ffffff" d="M160 0h320v480H160z" />
          <path fill="#D80621" d="M320 110l24 68 48-22-18 58 46 20-16 26 22 18-62 10 8 34-44-16-8 64h-16l-8-64-44 16 8-34-62-10 22-18-16-26 46-20-18-58 48 22z" />
        </svg>
      );
    case 'GB':
      return (
        <svg viewBox="0 0 640 480" className={baseClass} aria-label="United Kingdom">
          <path fill="#012169" d="M0 0h640v480H0z" />
          <path stroke="#ffffff" strokeWidth="80" d="M0 0l640 480M640 0L0 480" />
          <path stroke="#C8102E" strokeWidth="44" d="M0 0l640 480M640 0L0 480" />
          <path stroke="#ffffff" strokeWidth="128" d="M320 0v480M0 240h640" />
          <path stroke="#C8102E" strokeWidth="76" d="M320 0v480M0 240h640" />
        </svg>
      );
    case 'AU':
      return (
        <svg viewBox="0 0 640 480" className={baseClass} aria-label="Australia">
          <path fill="#012169" d="M0 0h640v480H0z" />
          <g>
            <path stroke="#ffffff" strokeWidth="36" d="M0 0l300 220M300 0L0 220" />
            <path stroke="#C8102E" strokeWidth="18" d="M0 0l300 220M300 0L0 220" />
            <path stroke="#ffffff" strokeWidth="64" d="M150 0v220M0 110h300" />
            <path stroke="#C8102E" strokeWidth="36" d="M150 0v220M0 110h300" />
          </g>
          <circle cx="150" cy="355" r="30" fill="#ffffff" />
          <circle cx="480" cy="110" r="18" fill="#ffffff" />
          <circle cx="545" cy="195" r="16" fill="#ffffff" />
          <circle cx="430" cy="225" r="16" fill="#ffffff" />
          <circle cx="485" cy="365" r="20" fill="#ffffff" />
        </svg>
      );
    case 'PL':
      return (
        <svg viewBox="0 0 640 480" className={baseClass} aria-label="Poland">
          <path fill="#ffffff" d="M0 0h640v240H0z" />
          <path fill="#DC143C" d="M0 240h640v240H0z" />
        </svg>
      );
    case 'EU':
      return (
        <svg viewBox="0 0 640 480" className={baseClass} aria-label="European Union">
          <path fill="#003399" d="M0 0h640v480H0z" />
          <g fill="#FFCC00">
            <circle cx="320" cy="100" r="16" />
            <circle cx="390" cy="119" r="16" />
            <circle cx="441" cy="170" r="16" />
            <circle cx="460" cy="240" r="16" />
            <circle cx="441" cy="310" r="16" />
            <circle cx="390" cy="361" r="16" />
            <circle cx="320" cy="380" r="16" />
            <circle cx="250" cy="361" r="16" />
            <circle cx="199" cy="310" r="16" />
            <circle cx="180" cy="240" r="16" />
            <circle cx="199" cy="170" r="16" />
            <circle cx="250" cy="119" r="16" />
          </g>
        </svg>
      );
    default:
      return (
        <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-stone-200 dark:bg-stone-700 text-[9px] font-black text-stone-700 dark:text-stone-200">
          {code}
        </span>
      );
  }
};
