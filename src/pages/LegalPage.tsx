import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { NutriPetLogo } from '../components/NutriPetLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useLanguage } from '../context/LanguageContext';
import {
  COOKIE_CONSENT_CHANGED_EVENT,
  CookieConsentChoice,
  getSavedCookieConsent,
  openCookieSettings,
} from '../components/CookieConsentBanner';

export type LegalSection = 'privacy' | 'terms' | 'cookies';

const CONTACT_EMAIL = 'nutripet.v2@gmail.com';
const LAST_UPDATED_ES = '13 de diciembre de 2026';
const LAST_UPDATED_EN = 'December 13, 2026';

function resolveSectionFromPath(pathname: string): LegalSection {
  const clean = pathname.toLowerCase();
  if (clean.includes('term') || clean.includes('terminos')) return 'terms';
  if (clean.includes('cookie')) return 'cookies';
  return 'privacy';
}

export const LegalPage: React.FC<{ initialSection?: LegalSection }> = ({ initialSection }) => {
  const { isEn } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const activeSection: LegalSection = initialSection ?? resolveSectionFromPath(location.pathname);
  const [currentConsent, setCurrentConsent] = useState<CookieConsentChoice | null>(() => getSavedCookieConsent());

  useEffect(() => {
    const syncConsent = () => setCurrentConsent(getSavedCookieConsent());
    window.addEventListener(COOKIE_CONSENT_CHANGED_EVENT, syncConsent);
    window.addEventListener('storage', syncConsent);
    return () => {
      window.removeEventListener(COOKIE_CONSENT_CHANGED_EVENT, syncConsent);
      window.removeEventListener('storage', syncConsent);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const titles: Record<LegalSection, { es: string; en: string }> = {
      privacy: { es: 'Política de Privacidad | NutriPet OTB', en: 'Privacy Policy | NutriPet OTB' },
      terms: { es: 'Términos y Condiciones | NutriPet OTB', en: 'Terms of Service | NutriPet OTB' },
      cookies: { es: 'Política de Cookies | NutriPet OTB', en: 'Cookie Policy | NutriPet OTB' },
    };
    document.title = isEn ? titles[activeSection].en : titles[activeSection].es;
  }, [activeSection, isEn]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const tabs: { id: LegalSection; to: string; labelEs: string; labelEn: string }[] = [
    {
      id: 'privacy',
      to: isEn ? '/privacy' : '/privacidad',
      labelEs: 'Privacidad',
      labelEn: 'Privacy Policy',
    },
    {
      id: 'terms',
      to: isEn ? '/terms' : '/terminos',
      labelEs: 'Términos de Uso',
      labelEn: 'Terms of Service',
    },
    {
      id: 'cookies',
      to: '/cookies',
      labelEs: 'Cookies',
      labelEn: 'Cookies',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f4efe6] dark:bg-[#1c241f] text-stone-900 dark:text-stone-100 flex flex-col">
      {/* Cabecera editorial limpia */}
      <header className="sticky top-0 z-30 border-b border-stone-900/10 dark:border-white/10 bg-[#f4efe6]/95 dark:bg-[#1c241f]/95">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-stone-900 dark:text-stone-100 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isEn ? 'Back' : 'Volver'}</span>
            </button>
            <Link to="/" className="shrink-0">
              <NutriPetLogo size="sm" />
            </Link>
          </div>

          <LanguageSwitcher />
        </div>
      </header>

      {/* Contenido legal editorial */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="font-heading text-2xl sm:text-4xl font-extrabold leading-[1.1] text-stone-900 dark:text-stone-100">
            {activeSection === 'privacy' && (isEn ? 'Privacy Policy' : 'Política de Privacidad')}
            {activeSection === 'terms' && (isEn ? 'Terms of Service & Disclaimers' : 'Términos y Condiciones de Uso')}
            {activeSection === 'cookies' && (isEn ? 'Cookie & Analytics Policy' : 'Política de Cookies y Analítica')}
          </h1>
          <p className="mt-2 text-sm text-stone-700 dark:text-stone-300">
            {isEn
              ? `Last updated: ${LAST_UPDATED_EN} · Operated independently as NutriPet OTB (Colombia)`
              : `Última actualización: ${LAST_UPDATED_ES} · Proyecto independiente NutriPet OTB (Colombia)`}
          </p>
        </div>

        {/* Pestañas underline */}
        <nav
          aria-label={isEn ? 'Legal sections' : 'Secciones legales'}
          className="mb-8 grid grid-cols-3 gap-1 rounded-2xl bg-[#e6dfd2] dark:bg-stone-800 shadow-[inset_0_1px_3px_rgba(68,48,20,0.18)] p-1 sm:max-w-lg"
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeSection;
            return (
              <Link
                key={tab.id}
                to={tab.to}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-11 items-center justify-center rounded-xl px-1.5 text-center text-sm font-bold leading-tight ${
                  isActive
                    ? 'bg-[#ffffff] dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-[0_2px_6px_rgba(68,48,20,0.22)]'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                <span>{isEn ? tab.labelEn : tab.labelEs}</span>
              </Link>
            );
          })}
        </nav>

        {/* ===================== POLÍTICA DE PRIVACIDAD ===================== */}
        {activeSection === 'privacy' && (
          <article className="max-w-3xl space-y-6 text-base leading-relaxed text-stone-800 dark:text-stone-200">
            {isEn ? (
              <>
                <section className="space-y-2">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    1. Data Controller &amp; Contact
                  </h2>
                  <p>
                    <strong>NutriPet OTB</strong> is an independent digital pet nutrition and wellness project operated from Colombia and accessible worldwide. For any privacy, data access, or deletion inquiry, contact us directly at{' '}
                    <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold text-stone-900 dark:text-stone-100 underline underline-offset-4 decoration-stone-400 hover:decoration-current [overflow-wrap:anywhere]">
                      {CONTACT_EMAIL}
                    </a>
                    .
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    2. Information We Collect
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>Account Data:</strong> Name, email address, and profile photo provided when you sign in with Google via Firebase Authentication.
                    </li>
                    <li>
                      <strong>Pet Profile &amp; Health Data:</strong> Information you voluntarily enter, including pet name, species, breed, age, weight history, vaccine reminders, medical notes, routines, and pet photos.
                    </li>
                    <li>
                      <strong>Public Emergency QR Card (Optional):</strong> Only the fields you explicitly enable (such as owner name, phone number, city, allergies, or clinical alerts) are made publicly readable through your pet&apos;s unique QR link. You can disable or edit this at any time.
                    </li>
                    <li>
                      <strong>Usage Analytics (Consent-Based):</strong> Aggregated, anonymous usage statistics via Google Analytics 4, strictly disabled by default until you grant consent.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    3. How We Use Your Data &amp; No Sale Commitment
                  </h2>
                  <p>
                    We use your information exclusively to calculate nutritional estimates, synchronize your pets&apos; health records across devices, generate printable PDFs and emergency QR cards, and manage your free trial or Pro access. We <strong>never sell, rent, or trade</strong> your personal data with advertisers or data brokers.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    4. Third-Party Infrastructure &amp; Payment Processors
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li><strong>Google Firebase:</strong> Authentication and encrypted cloud database (Firestore) with per-user isolation.</li>
                    <li><strong>Vercel:</strong> Web application hosting and delivery.</li>
                    <li><strong>Wompi &amp; PayPal:</strong> External payment gateways for Pro access. NutriPet OTB <strong>never accesses or stores</strong> your credit card numbers, CVV, or banking credentials.</li>
                    <li><strong>Google Analytics 4:</strong> Optional anonymized product analytics (only active with your consent).</li>
                  </ul>
                  <p className="text-sm text-stone-600 dark:text-stone-400">
                    Because these cloud providers operate globally (including the United States and Europe), your data may be processed internationally under their respective security and data-transfer safeguards.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    5. Your Global Privacy Rights (GDPR, CCPA/CPRA, LATAM / Colombia Law 1581)
                  </h2>
                  <p>
                    Regardless of where you live, you have the right to access, correct, export, withdraw consent, or permanently delete your account and all associated pet records:
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>Immediate Self-Service Deletion:</strong> Open your profile menu inside NutriPet and select <em>Delete account &amp; data</em> to erase your user account, pet profiles, photos, reminders, and public QR records.
                    </li>
                    <li>
                      <strong>Direct Request:</strong> Email{' '}
                      <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold text-stone-900 dark:text-stone-100 underline underline-offset-4 decoration-stone-400 hover:decoration-current [overflow-wrap:anywhere]">
                        {CONTACT_EMAIL}
                      </a>{' '}
                      and we will process your request within 15 business days.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    6. Children&apos;s Privacy
                  </h2>
                  <p>
                    NutriPet OTB is intended for users aged 16 or older (or the minimum digital consent age in your country). We do not knowingly collect personal data from minors without parental authorization.
                  </p>
                </section>
              </>
            ) : (
              <>
                <section className="space-y-2">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    1. Responsable del Tratamiento y Contacto
                  </h2>
                  <p>
                    <strong>NutriPet OTB</strong> es un proyecto independiente de bienestar y orientación nutricional para mascotas, operado desde Colombia y disponible a nivel mundial. Para cualquier consulta, reclamo o solicitud sobre tus datos personales, escríbenos a{' '}
                    <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold text-stone-900 dark:text-stone-100 underline underline-offset-4 decoration-stone-400 hover:decoration-current [overflow-wrap:anywhere]">
                      {CONTACT_EMAIL}
                    </a>
                    .
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    2. Qué Datos Recolectamos
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>Datos de cuenta:</strong> Nombre, correo electrónico y foto de perfil al iniciar sesión con Google mediante Firebase Authentication.
                    </li>
                    <li>
                      <strong>Datos de tus mascotas:</strong> Información que registras voluntariamente (nombre, especie, raza, edad, peso, vacunas, historial médico, rutinas y fotos).
                    </li>
                    <li>
                      <strong>Ficha QR SOS pública (opcional):</strong> Únicamente los datos que tú habilites de forma explícita (nombre del tutor, teléfono, ciudad, alergias o alertas clínicas) serán visibles al escanear el código QR. Puedes modificarlos o desactivarlos en cualquier momento.
                    </li>
                    <li>
                      <strong>Analítica de uso (bajo consentimiento):</strong> Métricas agregadas y anónimas mediante Google Analytics 4, desactivadas por defecto hasta que decidas aceptarlas.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    3. Finalidad y Compromiso de No Venta de Datos
                  </h2>
                  <p>
                    Usamos tu información exclusivamente para calcular porciones orientativas, guardar y sincronizar el expediente de tus mascotas, generar fichas PDF/QR y gestionar tu prueba gratuita o acceso Pro. <strong>Nunca vendemos, alquilamos ni compartimos</strong> tus datos con terceros con fines publicitarios.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    4. Proveedores Tecnológicos y Pasarelas de Pago
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li><strong>Google Firebase:</strong> Autenticación y base de datos en la nube (Firestore) con aislamiento por usuario.</li>
                    <li><strong>Vercel:</strong> Alojamiento y distribución segura de la aplicación web.</li>
                    <li><strong>Wompi y PayPal:</strong> Pasarelas externas para pagos del plan Pro. NutriPet OTB <strong>nunca recibe ni almacena</strong> números de tarjetas, códigos de seguridad ni credenciales bancarias.</li>
                    <li><strong>Google Analytics 4:</strong> Analítica anónima opcional para mejorar la experiencia (solo activa si otorgas consentimiento).</li>
                  </ul>
                  <p className="text-sm text-stone-600 dark:text-stone-400">
                    Dado que estos proveedores operan en servidores internacionales (EE. UU. y Europa), los datos pueden transferirse y alojarse fuera de tu país bajo sus estándares de cifrado y seguridad.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    5. Tus Derechos Globales (Ley 1581 Colombia, LATAM, GDPR Europa, CCPA EE. UU.)
                  </h2>
                  <p>
                    Desde cualquier país tienes derecho a conocer, actualizar, rectificar, revocar el consentimiento y solicitar la eliminación total de tus datos:
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>Eliminación inmediata desde la app:</strong> Abre tu menú de perfil y selecciona <em>Eliminar cuenta y datos</em> para borrar tu cuenta, mascotas, fotos, recordatorios y fichas QR públicas.
                    </li>
                    <li>
                      <strong>Solicitud directa:</strong> Escríbenos a{' '}
                      <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold text-stone-900 dark:text-stone-100 underline underline-offset-4 decoration-stone-400 hover:decoration-current [overflow-wrap:anywhere]">
                        {CONTACT_EMAIL}
                      </a>{' '}
                      y atenderemos tu solicitud en un plazo máximo de 15 días hábiles.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    6. Menores de Edad
                  </h2>
                  <p>
                    NutriPet OTB está dirigido a mayores de 16 años (o la edad mínima de consentimiento digital aplicable en tu país). No recolectamos intencionalmente datos de menores sin autorización de sus padres o tutores.
                  </p>
                </section>
              </>
            )}
          </article>
        )}

        {/* ===================== TÉRMINOS Y CONDICIONES ===================== */}
        {activeSection === 'terms' && (
          <article className="max-w-3xl space-y-6 text-base leading-relaxed text-stone-800 dark:text-stone-200">
            {isEn ? (
              <>
                <section className="space-y-2">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    1. Acceptance of Terms
                  </h2>
                  <p>
                    By accessing or using <strong>NutriPet OTB</strong>, you agree to these Terms of Service and our{' '}
                    <Link to="/privacy" className="font-bold text-stone-900 dark:text-stone-100 underline underline-offset-4 decoration-stone-400 hover:decoration-current [overflow-wrap:anywhere]">
                      Privacy Policy
                    </Link>
                    . If you do not agree with any part of these terms, please refrain from using the platform.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    2. Veterinary &amp; Nutritional Disclaimer (Important)
                  </h2>
                  <p>
                    All portion calculations (RER/MER), food safety traffic-light lists, BARF/homemade recipe estimators, breed susceptibility guides, and vaccine reminder calendars are provided <strong>strictly for informational and educational purposes</strong> based on general FEDIAF and NRC references.
                  </p>
                  <p>
                    NutriPet OTB <strong>is not a veterinary service</strong> and does not provide medical diagnosis, clinical prescriptions, or emergency care. Every pet has unique physiological needs, allergies, or medical conditions. You assume full responsibility for validating any dietary change, supplement, or health protocol with a licensed veterinarian.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    3. Commercial Food Brands Directory
                  </h2>
                  <p>
                    Food brands listed by country are independent informational references and do not imply sponsorship, affiliation, or endorsement. Manufacturers may alter formulas, caloric densities, or ingredients without notice; always verify the physical bag label before feeding your pet.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    4. Free Trial, Pro Access, Payments &amp; Refund Policy
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>15-Day Free Trial:</strong> New registered accounts receive full access to Pro features for 15 days at no cost and with no credit card required, so you can thoroughly evaluate the platform before paying.
                    </li>
                    <li>
                      <strong>One-Time Payments (Wompi &amp; PayPal):</strong> Pro access is purchased as a one-time payment via <strong>Wompi</strong> (COP) or <strong>PayPal</strong> (USD), with no automatic recurring charges.
                    </li>
                    <li>
                      <strong>No-Refund Policy:</strong> Because every user receives a full 15-day free trial prior to purchase and digital Pro access is activated immediately upon payment confirmation, <strong>all completed payments are final and non-refundable</strong>, except where mandatory local consumer protection law expressly requires otherwise.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    5. Public Emergency QR Card &amp; User Responsibility
                  </h2>
                  <p>
                    You are solely responsible for the accuracy of the information you enter and for choosing which contact details (such as phone number or owner name) are displayed publicly on your pet&apos;s Emergency QR profile.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    6. Intellectual Property &amp; Limitation of Liability
                  </h2>
                  <p>
                    The NutriPet OTB brand, interface, software, and original guides are protected intellectual property. The platform is provided <em>&ldquo;as is&rdquo;</em> and <em>&ldquo;as available&rdquo;</em>; to the maximum extent permitted by law, NutriPet OTB and its independent creator shall not be liable for indirect, incidental, or consequential damages arising from the use or inability to use the service.
                  </p>
                </section>
              </>
            ) : (
              <>
                <section className="space-y-2">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    1. Aceptación de los Términos
                  </h2>
                  <p>
                    Al acceder o utilizar <strong>NutriPet OTB</strong>, aceptas estos Términos y Condiciones junto con nuestra{' '}
                    <Link to="/privacidad" className="font-bold text-stone-900 dark:text-stone-100 underline underline-offset-4 decoration-stone-400 hover:decoration-current [overflow-wrap:anywhere]">
                      Política de Privacidad
                    </Link>
                    . Si no estás de acuerdo con alguna disposición, te pedimos no utilizar la plataforma.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    2. Deslinde Veterinario y Nutricional (Muy Importante)
                  </h2>
                  <p>
                    Todos los cálculos de porciones (RER/MER), el semáforo de alimentos, las recetas orientativas BARF/caseras, las guías de razas y los recordatorios de vacunación tienen un carácter <strong>estrictamente informativo y educativo</strong>, basados en pautas generales de FEDIAF y NRC.
                  </p>
                  <p>
                    NutriPet OTB <strong>no presta servicios médicos veterinarios</strong> ni sustituye el diagnóstico, la prescripción clínica ni la atención de urgencias. Cada mascota puede presentar alergias, patologías o requerimientos particulares. El usuario asume la responsabilidad de validar cualquier cambio de dieta o protocolo sanitario con un médico veterinario colegiado.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    3. Catálogo de Marcas Comerciales
                  </h2>
                  <p>
                    Las marcas de alimento mostradas por país son referencias informativas independientes y no implican patrocinio ni relación comercial. Los fabricantes pueden modificar ingredientes o densidad calórica sin previo aviso; verifica siempre la etiqueta física del empaque antes de suministrar el alimento.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    4. Prueba Gratuita, Acceso Pro, Pagos y Política de Reembolsos
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>Prueba gratuita de 15 días:</strong> Toda cuenta nueva recibe 15 días de acceso completo a las funciones Pro sin costo ni tarjeta requerida, para evaluar la herramienta antes de decidir una compra.
                    </li>
                    <li>
                      <strong>Pagos únicos (Wompi y PayPal):</strong> El acceso Pro se adquiere mediante pago único procesado por <strong>Wompi</strong> (COP) o <strong>PayPal</strong> (USD), sin cobros automáticos recurrentes.
                    </li>
                    <li>
                      <strong>Política de no reembolso:</strong> Dado que se ofrecen 15 días completos de prueba gratuita previa y que el acceso digital Pro se activa de manera inmediata tras confirmar el pago, <strong>no se realizan reembolsos una vez completada la transacción</strong>, salvo en los casos en que la normativa imperativa de protección al consumidor del país del usuario disponga expresamente lo contrario.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    5. Ficha QR SOS Pública y Responsabilidad del Usuario
                  </h2>
                  <p>
                    El usuario es el único responsable de la veracidad de los datos registrados y de decidir qué información de contacto (como teléfono o nombre) desea mostrar públicamente en la Ficha QR de emergencia de su mascota.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    6. Propiedad Intelectual y Limitación de Responsabilidad
                  </h2>
                  <p>
                    La marca NutriPet OTB, el diseño, el software y los textos originales están protegidos por derechos de autor. La plataforma se ofrece <em>&ldquo;tal cual&rdquo;</em> y <em>&ldquo;según disponibilidad&rdquo;</em>. En la máxima medida permitida por la ley, NutriPet OTB y su creador independiente no serán responsables por daños indirectos, incidentales o derivados del uso o imposibilidad de uso de la plataforma.
                  </p>
                </section>
              </>
            )}
          </article>
        )}

        {/* ===================== POLÍTICA DE COOKIES ===================== */}
        {activeSection === 'cookies' && (
          <article className="max-w-3xl space-y-6 text-base leading-relaxed text-stone-800 dark:text-stone-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl border border-[#d8cdb9] dark:border-white/12 p-4 sm:p-5">
              <div>
                <p className="text-sm text-stone-600 dark:text-stone-400">
                  {isEn ? 'Your current setting' : 'Tu configuración actual'}
                </p>
                <p className="text-base font-bold text-stone-900 dark:text-stone-100">
                  {currentConsent === 'accepted'
                    ? (isEn ? 'Essential + Anonymous Analytics (GA4)' : 'Esenciales + Analítica Anónima (GA4)')
                    : (isEn ? 'Essential storage only (Analytics disabled)' : 'Solo almacenamiento esencial (Analítica desactivada)')}
                </p>
              </div>
              <button
                type="button"
                onClick={openCookieSettings}
                className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-2xl bg-stone-900 px-5 text-base font-bold text-white cursor-pointer dark:bg-stone-100 dark:text-stone-900"
              >
                {isEn ? 'Change cookie preferences' : 'Cambiar preferencias'}
              </button>
            </div>

            {isEn ? (
              <>
                <section className="space-y-2">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    1. Essential Cookies &amp; Local Storage (Always Active)
                  </h2>
                  <p>
                    Required for NutriPet OTB to work properly. They store your authenticated Firebase session, selected language (ES/EN), light/dark theme preference, unit system (kg/lb), and your cookie consent choice. They cannot be turned off without breaking core functionality.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    2. Optional Anonymous Analytics (Google Analytics 4)
                  </h2>
                  <p>
                    We use Google Analytics 4 with <strong>Google Consent Mode v2</strong> and IP anonymization to understand which tools are most helpful and fix usability issues. Analytics storage is <strong>denied by default</strong> and is only enabled if you click <em>Accept analytics</em>. We do not use advertising or cross-site tracking cookies.
                  </p>
                </section>
              </>
            ) : (
              <>
                <section className="space-y-2">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    1. Cookies y Almacenamiento Esencial (Siempre Activos)
                  </h2>
                  <p>
                    Son indispensables para que NutriPet OTB funcione correctamente: mantienen tu sesión segura con Firebase, recuerdan tu idioma (ES/EN), tu tema claro/oscuro, tus unidades (kg/lb) y tu elección de cookies.
                  </p>
                </section>

                <section className="space-y-2 pt-6 border-t border-stone-900/10 dark:border-white/10">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">
                    2. Analítica Anónima Opcional (Google Analytics 4)
                  </h2>
                  <p>
                    Utilizamos Google Analytics 4 con <strong>Google Consent Mode v2</strong> e IP anonimizada para entender qué funciones ayudan más a los tutores y mejorar la plataforma. Esta analítica permanece <strong>desactivada por defecto</strong> y solo se activa si haces clic en <em>Aceptar analíticas</em>. No utilizamos cookies de publicidad ni rastreo comercial.
                  </p>
                </section>
              </>
            )}
          </article>
        )}

        {/* Bloque de contacto al pie */}
        <div className="mt-10 pt-6 border-t border-stone-900/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-stone-700 dark:text-stone-300">
          <div className="flex items-center gap-2">
            <span>
              {isEn ? 'Questions or data requests:' : 'Dudas o solicitudes de datos:'}{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold text-stone-900 dark:text-stone-100 underline underline-offset-4 decoration-stone-400 hover:decoration-current [overflow-wrap:anywhere]">
                {CONTACT_EMAIL}
              </a>
            </span>
          </div>
          <span>© {new Date().getFullYear()} NutriPet OTB</span>
        </div>
      </main>
    </div>
  );
};

export default LegalPage;
