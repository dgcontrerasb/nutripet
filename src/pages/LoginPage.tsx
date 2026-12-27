import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { NutriPetLogo } from '../components/NutriPetLogo';
import { AccountTransition } from '../components/AccountTransition';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { FoodPicture } from '../components/FoodPicture';
import { SocialLinks } from '../components/SocialLinks';
import { BTN, BTN_LINE } from '../components/salud/ui';

export const LoginPage: React.FC = () => {
  const { user, loading, loginWithGoogle } = useAuth();
  const { isEn, tabPath } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const preservedPaymentSearch = (() => {
    const params = new URLSearchParams(location.search);
    return (params.has('token') || params.has('id') || params.has('transaction_id') || params.has('payment'))
      ? location.search
      : '';
  })();

  useEffect(() => {
    document.title = isEn
      ? 'Sign In | NutriPet OTB'
      : 'Iniciar Sesión | NutriPet OTB';
  }, [isEn]);

  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoginSuccess, setIsLoginSuccess] = useState(false);
  const [showDogTransition, setShowDogTransition] = useState(false);

  // Modo oscuro sincronizado con la aplicación
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('nutripet_dark_mode');
    return saved !== null ? saved === 'true' : false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('nutripet_dark_mode', String(darkMode));
  }, [darkMode]);

  // Si el usuario ya está autenticado y no hay animación en curso, redirigir al inicio
  useEffect(() => {
    if (!loading && user && !showDogTransition && !isLoggingIn) {
      navigate(`${tabPath('home')}${preservedPaymentSearch}`, { replace: true });
    }
  }, [user, loading, navigate, showDogTransition, isLoggingIn, tabPath, preservedPaymentSearch]);

  const handleGoogleLogin = async () => {
    try {
      setIsLoggingIn(true);
      setAuthError(null);
      await loginWithGoogle();
      setIsLoginSuccess(true);
      setShowDogTransition(true);
    } catch (err: any) {
      console.error('Error al iniciar sesión con Google:', err);
      if (err?.code !== 'auth/popup-closed-by-user') {
        setAuthError(
          isEn
            ? 'Could not complete sign-in. Please check your connection and try again.'
            : 'No se pudo completar el inicio de sesión. Por favor, verifica tu conexión e intenta de nuevo.'
        );
      }
      setIsLoggingIn(false);
      setShowDogTransition(false);
    }
  };

  const handleTransitionComplete = () => {
    navigate(`${tabPath('home')}${preservedPaymentSearch}`, { replace: true });
  };

  const features: Array<[string, string]> = [
    ['plato_croquetas', isEn ? 'How much to feed' : 'Cuánto darle'],
    ['zanahoria', isEn ? 'What is safe' : 'Qué puede comer'],
    ['vacuna', isEn ? 'Vaccines on time' : 'Vacunas al día']
  ];
  const legalLink = 'inline-block py-1 font-bold text-stone-900 dark:text-stone-100 underline underline-offset-4 decoration-stone-400 hover:decoration-current';

  return (
    <div className="relative min-h-dvh bg-[#f4efe6] dark:bg-[#1c241f] text-stone-900 dark:text-stone-100 antialiased lg:grid lg:grid-cols-2">
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-end gap-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <LanguageSwitcher compact />
        <button
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          aria-label={darkMode ? (isEn ? 'Use light mode' : 'Usar modo claro') : (isEn ? 'Use dark mode' : 'Usar modo oscuro')}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ffffff]/90 dark:bg-stone-900/90 text-stone-800 dark:text-stone-100 cursor-pointer"
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>

      <div className="relative h-[37dvh] min-h-60 overflow-hidden lg:sticky lg:top-0 lg:h-dvh">
        <img
          src="/auth-hero-pet.jpg"
          alt={isEn ? 'A cat touching a puppy’s head with its paw' : 'Un gato toca con la pata la cabeza de un cachorro'}
          className="absolute inset-0 h-full w-full object-cover object-[55%_62%]"
        />
      </div>

      <main className="relief relative z-10 -mt-8 flex flex-col rounded-t-[2rem] bg-[#f4efe6] dark:bg-[#1c241f] px-5 pt-7 pb-[max(1rem,env(safe-area-inset-bottom))] lg:mt-0 lg:min-h-dvh lg:rounded-none lg:px-12 lg:pt-20">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col lg:justify-center">
          <div className="self-start"><NutriPetLogo size="md" /></div>
          <h1 className="mt-5 font-heading text-[2rem] sm:text-5xl font-extrabold leading-[1.05]">
            {isEn ? 'Feed them right, every day' : 'Que coma bien, todos los días'}
          </h1>

          <ul className="mt-5 grid grid-cols-3 gap-2">
            {features.map(([picture, label]) => (
              <li key={picture} className="flex min-w-0 flex-col items-center text-center">
                <FoodPicture foodId={picture} className="h-20 w-20 sm:h-24 sm:w-24" />
                <span className="mt-1 text-sm font-bold leading-tight">{label}</span>
              </li>
            ))}
          </ul>

          {authError && (
            <p role="alert" className="mt-5 text-base font-bold leading-snug text-[#c0281f] dark:text-[#ffb4ac]">{authError}</p>
          )}

          <button type="button" onClick={handleGoogleLogin} disabled={isLoggingIn || isLoginSuccess} className={`${BTN} mt-6 min-h-14! w-full`}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ffffff]">
              <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
            </span>
            {isLoginSuccess
              ? (isEn ? 'Welcome' : '¡Hola!')
              : isLoggingIn
                ? (isEn ? 'Connecting…' : 'Conectando…')
                : (isEn ? 'Continue with Google' : 'Continuar con Google')}
          </button>
          <p className="mt-2 text-center text-sm text-stone-700 dark:text-stone-300">
            {isEn ? 'Keeps your pets’ data on all your devices' : 'Guarda los datos de tus mascotas en todos tus equipos'}
          </p>
          <button type="button" onClick={() => navigate(tabPath('home'))} className={`${BTN_LINE} mt-4 min-h-12! w-full text-base!`}>
            {isEn ? 'Try it without an account' : 'Probar sin cuenta'}
          </button>
          <p className="mt-3 text-center text-sm leading-snug text-stone-700 dark:text-stone-300">
            {isEn ? 'By continuing you accept the ' : 'Al continuar aceptas los '}
            <Link to={isEn ? '/terms' : '/terminos'} className={legalLink}>{isEn ? 'Terms' : 'Términos'}</Link>
            {isEn ? ' and the ' : ' y la '}
            <Link to={isEn ? '/privacy' : '/privacidad'} className={legalLink}>{isEn ? 'Privacy Policy' : 'Política de privacidad'}</Link>.
          </p>
        </div>

        <footer className="mx-auto mt-5 flex w-full max-w-md flex-col items-center border-t border-stone-900/10 dark:border-white/10 pt-3 text-sm">
          <SocialLinks />
          <Link to="/cookies" className="inline-flex min-h-11 items-center text-stone-700 dark:text-stone-300 underline underline-offset-4 decoration-stone-400">
            {isEn ? 'Cookie Policy' : 'Política de cookies'}
          </Link>
        </footer>
      </main>

      <AccountTransition
        mode="in"
        isOpen={showDogTransition}
        onComplete={handleTransitionComplete}
        userName={user?.displayName}
      />
    </div>
  );
};

export default LoginPage;
