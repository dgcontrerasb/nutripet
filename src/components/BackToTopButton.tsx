import React, { useState, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const BackToTopButton: React.FC = () => {
  const { isEn } = useLanguage();
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 280) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  if (!isVisible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      title={isEn ? 'Back to top' : 'Volver arriba'}
      aria-label={isEn ? 'Back to top' : 'Volver arriba'}
      className="back-to-top fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 lg:bottom-20 lg:right-6 z-30 p-3 rounded-2xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 shadow-xl hover:scale-110 active:scale-95 transition-all duration-300 border border-white/25 backdrop-blur-md flex items-center justify-center group cursor-pointer animate-fade-in no-print"
    >
      <ChevronUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
    </button>
  );
};
