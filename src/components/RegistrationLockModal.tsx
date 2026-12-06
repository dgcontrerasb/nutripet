import React, { useState, useEffect } from 'react';
import { Sparkles, ShieldCheck, CheckCircle2, ChevronRight, RefreshCw, AlertCircle, X } from 'lucide-react';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { NutriPetLogo } from './NutriPetLogo';

interface RegistrationLockModalProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

export const RegistrationLockModal: React.FC<RegistrationLockModalProps> = ({ forceOpen = false, onClose }) => {
  const { user, loginWithGoogle } = usePets();
  const { isEn } = useLanguage();
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showModalInternal, setShowModalInternal] = useState<boolean>(false);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      await loginWithGoogle();
      setShowModalInternal(false);
      if (onClose) onClose();
    } catch (err: any) {
      console.error('Error al iniciar sesión con Google:', err);
      setLoginError(
        err.code === 'auth/popup-closed-by-user'
          ? (isEn
              ? 'Sign-in window closed. Try again whenever you are ready.'
              : 'Ventana de inicio de sesión cerrada. Intenta de nuevo cuando lo desees.')
          : (isEn
              ? 'Could not complete sign-in. Please check your internet connection.'
              : 'No se pudo completar el inicio de sesión. Revisa tu conexión a internet.')
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleClose = () => {
    setShowModalInternal(false);
    if (onClose) onClose();
  };

  const isModalVisible = forceOpen || showModalInternal;

  useEffect(() => {
    if (isModalVisible) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalVisible]);

  // Si el usuario ya está conectado, no mostrar nada
  if (user) {
    return null;
  }

  return (
    <>
      {/* Modal Amigable de Registro con Google */}
      {isModalVisible && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/70 backdrop-blur-sm no-print animate-fade-in"
          onClick={handleClose} // Cerrar al hacer clic fuera
        >
          <div 
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-emerald-200 text-stone-800 relative overflow-hidden my-8 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()} // Evitar cerrar al hacer clic dentro
          >
            
            {/* Decoración superior */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500" />

            {/* Botón para cerrar la ventana sin sentir la obligación */}
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-500 font-bold text-sm cursor-pointer transition-colors z-10"
              title={isEn ? 'Close and keep exploring' : 'Cerrar y continuar explorando'}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-6 text-center pt-2">
              
              {/* Logo Oficial de NutriPet */}
              <div className="flex justify-center pb-1">
                <NutriPetLogo size="lg" />
              </div>

              {/* Títulos */}
              <div>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  {isEn ? 'NutriPet Pro Free Trial' : 'Prueba Gratuita NutriPet Pro'}
                </span>
                <h3 className="text-xl sm:text-2xl font-heading font-black text-stone-900 leading-tight">
                  {isEn ? (
                    <>Save your Pet&apos;s Profile and get <span className="text-emerald-700">15 Days Pro Free</span></>
                  ) : (
                    <>Guarda la Ficha de tu Mascota y obtén <span className="text-emerald-700">15 Días Pro Gratis</span></>
                  )}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 mt-2 leading-relaxed">
                  {isEn
                    ? 'Connect your Google account in 1 click so your pet’s records stay safely backed up in the cloud.'
                    : 'Conecta tu cuenta de Google en 1 clic para que los expedientes de tu mascota queden guardados de forma segura en la nube.'}
                </p>
              </div>

              {/* Beneficios de Registrarse */}
              <div className="text-left bg-emerald-50/50 border border-emerald-200/80 rounded-2xl p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-stone-800 leading-snug">
                    {isEn ? (
                      <><strong>15 Days Pro Free:</strong> Enjoy PDF Health ID with QR, Groq AI Assistant, and unlimited weight tracking.</>
                    ) : (
                      <><strong>15 Días Pro Gratis:</strong> Disfruta de Ficha Técnica PDF con QR, Asistente IA Groq y control de peso ilimitado.</>
                    )}
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-stone-800 leading-snug">
                    {isEn ? (
                      <><strong>Multi-Device Backup:</strong> Access your pet&apos;s information from any phone or computer.</>
                    ) : (
                      <><strong>Respaldo Multi-Dispositivo:</strong> Accede a la información de tu mascota desde cualquier teléfono o computador.</>
                    )}
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-stone-800 leading-snug">
                    {isEn ? (
                      <><strong>No credit card required:</strong> 100% free sign-up with no hidden fees or automatic charges.</>
                    ) : (
                      <><strong>Sin tarjeta de crédito:</strong> Registro 100% libre sin cargos ocultos ni cobros automáticos.</>
                    )}
                  </p>
                </div>
              </div>

              {/* Alerta de Error si falla Google */}
              {loginError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2 text-left">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              {/* Botón Principal de Inicio con Google */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isLoggingIn}
                  className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-heading font-extrabold text-sm sm:text-base flex items-center justify-center gap-3 shadow-lg shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-75"
                >
                  {isLoggingIn ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      <span>{isEn ? 'Connecting with Google...' : 'Conectando con Google...'}</span>
                    </>
                  ) : (
                    <>
                      {/* Logo SVG Oficial de Google */}
                      <svg className="w-5 h-5 bg-white p-0.5 rounded-full shrink-0" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span>{isEn ? 'Continue with Google (Activate 15 Days Pro)' : 'Continuar con Google (Activar 15 Días Pro)'}</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  className="text-xs text-stone-500 hover:text-stone-700 font-bold hover:underline cursor-pointer pt-1"
                >
                  {isEn ? 'Continue exploring without an account for now' : 'Continuar explorando sin cuenta por ahora'}
                </button>
              </div>

              {/* Pie de confianza */}
              <div className="pt-3 border-t border-stone-100 flex items-center justify-center gap-4 text-[11px] text-stone-500">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> {isEn ? 'No Credit Card' : 'Sin Tarjeta de Crédito'}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> {isEn ? '15-Day Pro Trial' : '15 Días de Prueba Pro'}
                </span>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
};