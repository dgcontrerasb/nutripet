import React from 'react';

const LINKS: Array<{ name: string; href: string; logo: React.ReactNode }> = [
  { name: 'Facebook', href: 'https://www.facebook.com/NutriPet.v2', logo: <img src="/facebook-logo.png" alt="" className="h-5 w-5 object-contain" /> },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/nutripet_otb/',
    logo: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <defs>
          <radialGradient id="ig-grad" cx="30%" cy="107%" r="150%">
            <stop offset="0%" stopColor="#fdf497" />
            <stop offset="5%" stopColor="#fdf497" />
            <stop offset="45%" stopColor="#fd5949" />
            <stop offset="60%" stopColor="#d6249f" />
            <stop offset="90%" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
        <rect x="4.5" y="4.5" width="15" height="15" rx="4.2" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="3.6" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
        <circle cx="16.6" cy="7.4" r="1.15" fill="#FFFFFF" />
      </svg>
    )
  },
  { name: 'TikTok', href: 'https://www.tiktok.com/@nutripetotb', logo: <img src="/tiktok-logo.png" alt="" className="h-5 w-5 object-contain" /> },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/channel/UC2X0nvFOdDYcE8t8-o-SNZQ',
    logo: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path fill="#FF0000" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z" />
        <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    )
  }
];

export const SocialLinks: React.FC = () => (
  <div className="flex items-center gap-1">
    {LINKS.map(({ name, href, logo }) => (
      <a
        key={name}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`NutriPet · ${name}`}
        title={name}
        className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-stone-900/6 dark:hover:bg-white/8"
      >
        {logo}
      </a>
    ))}
  </div>
);
