import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { PetProvider } from './context/PetContext.tsx';
import { LanguageProvider, getPreferredLanguage, getSignInPath, getTabPath } from './context/LanguageContext.tsx';
import { CookieConsentBanner } from './components/CookieConsentBanner.tsx';
import { AppErrorBoundary } from './components/AppErrorBoundary.tsx';
import { PetsLoader } from './components/PetsLoader.tsx';
import './index.css';

// Tras publicar una versión nueva, una pestaña abierta puede pedir archivos que ya no existen.
// Se recarga una vez para traer la versión actual; si vuelve a fallar enseguida, responde AppErrorBoundary.
window.addEventListener('vite:preloadError', () => {
  const KEY = 'nutripet_chunk_reload_at';
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY) || 0) < 30_000) return;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return; // sin almacenamiento no se puede evitar un bucle de recargas
  }
  window.location.reload();
});

const App = lazy(() => import('./App.tsx'));
const PublicPetProfile = lazy(() =>
  import('./components/PublicPetProfile').then((m) => ({ default: m.PublicPetProfile }))
);
const LoginPage = lazy(() => import('./pages/LoginPage.tsx'));
const LegalPage = lazy(() => import('./pages/LegalPage.tsx'));

const prefersDark = () => {
  try {
    return localStorage.getItem('nutripet_dark_mode') === 'true';
  } catch {
    return false;
  }
};

const RouteFallback = () => (
  <div className={`pets-page ${prefersDark() ? 'dark' : ''}`} role="status" aria-label="NutriPet">
    <PetsLoader />
  </div>
);

const AuthLayout = () => (
  <AuthProvider>
    <Outlet />
  </AuthProvider>
);

const RootRedirect = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Carnets antiguos: el QR pequeño apuntaba a /?pet=ID; la ficha solo se abre si sigue activa
  const legacyPetId = new URLSearchParams(location.search).get('pet');
  if (legacyPetId) {
    return <Navigate to={`/qr/${encodeURIComponent(legacyPetId)}`} replace />;
  }

  if (loading) {
    return <RouteFallback />;
  }

  const preferredLang = getPreferredLanguage();
  const target = user ? getTabPath('home', preferredLang) : getSignInPath(preferredLang);
  return <Navigate to={`${target}${location.search}`} replace />;
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
    <BrowserRouter>
      <LanguageProvider>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Rutas para código QR público y carnet de emergencia (carga ultrarrápida aislada) */}
            <Route path="/qr/:publicToken" element={<PublicPetProfile />} />
            <Route path="/pet/:publicToken" element={<PublicPetProfile />} />
            <Route path="/public/:publicToken" element={<PublicPetProfile />} />

            {/* Rutas legales públicas accesibles sin iniciar sesión (ES + EN) */}
            <Route path="/privacidad" element={<LegalPage initialSection="privacy" />} />
            <Route path="/privacy" element={<LegalPage initialSection="privacy" />} />
            <Route path="/en/privacy" element={<LegalPage initialSection="privacy" />} />
            <Route path="/terminos" element={<LegalPage initialSection="terms" />} />
            <Route path="/terms" element={<LegalPage initialSection="terms" />} />
            <Route path="/en/terms" element={<LegalPage initialSection="terms" />} />
            <Route path="/cookies" element={<LegalPage initialSection="cookies" />} />
            <Route path="/en/cookies" element={<LegalPage initialSection="cookies" />} />

            {/* Rutas autenticables y de la aplicación interna con una sola instancia de AuthProvider */}
            <Route element={<AuthLayout />}>
              <Route path="/" element={<RootRedirect />} />

              {/* Rutas dedicadas de autenticación y bienvenida oficial (ES + EN) */}
              <Route path="/sign-in" element={<LoginPage />} />
              <Route path="/sing-in" element={<LoginPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/en/sign-in" element={<LoginPage />} />
              <Route path="/en/login" element={<LoginPage />} />

              {/* Todas las demás rutas de la app interna cargan App con PetProvider */}
              <Route
                path="/*"
                element={
                  <PetProvider>
                    <App />
                  </PetProvider>
                }
              />
            </Route>
          </Routes>
        </Suspense>
        <CookieConsentBanner />
      </LanguageProvider>
    </BrowserRouter>
    </AppErrorBoundary>
  </StrictMode>,
);
