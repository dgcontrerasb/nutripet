<div align="center">
  <img src="./public/logo.png" alt="NutriPet OTB" width="300" />

  <h1>NutriPet — OTB</h1>
  <p>
    Plataforma integral de nutrición clínica, seguimiento médico y pasaporte digital de emergencia para perros y gatos.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-143826?style=flat-square&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-Strict-0c9964?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-0c9964?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Firebase-Auth_%26_Firestore-143826?style=flat-square&logo=firebase&logoColor=white" alt="Firebase" />
    <img src="https://img.shields.io/badge/PWA_%26_Capacitor-Android-1c1917?style=flat-square" alt="PWA y Android" />
  </p>
</div>

---

## Descripción

**NutriPet OTB** centraliza en una aplicación web progresiva (PWA) bilingüe (**ES / EN**) el cálculo nutricional diario, el expediente clínico y la identificación rápida de mascotas ante emergencias. Toda la dosificación energética y nutricional se calcula 100% en el dispositivo del usuario tomando como referencia las pautas **FEDIAF** y **NRC**, con conversión automática entre sistema métrico (`kg`, `g`, `ml`, `°C`) e imperial (`lb`, `oz`, `fl oz`, `°F`), respaldo multi-dispositivo en la nube y persistencia local para consulta sin conexión.

---

## Módulos Principales

- **Inicio Inteligente & Modo Exploración (`/inicio`, `/en/home`):** Resumen diario personalizado (*Hoy con tu mascota*: ración, agua, próximo cuidado y accesos rápidos) más vista previa interactiva con mascota de ejemplo antes de registrarse y tour guiado bajo demanda (`SpotlightTour`).
- **Calculadora Metabólica & Presupuesto de Alimentación:** Cálculo de **RER** y **MER** ajustado por especie, edad, esterilización y nivel de actividad física, con soporte para croquetas secas, dieta mixta (50/50) y **BARF 100% fresca**, rendimiento por saco/lote y selector multidivisa con detección regional (`COP`, `USD`, `MXN`, `EUR`, `ARS`, `CLP`, `PEN`, `PLN`, etc.).
- **Credencial Clínica & Modo SOS con QR:** Carnet digital interactivo de doble cara (anverso clínico y reverso de emergencia) con acceso directo por teléfono al veterinario y tutor responsable, alertas de alergias, exportación a **PDF** y enlace público escaneable por código **QR**.
- **Curva y Control de Peso:** Gráfica evolutiva sincronizada con el peso actual del perfil frente a la meta ideal recomendada según raza, simulador de ritmo semanal e historial de pesajes.
- **Historial Clínico, Vacunas & Calendario de Recordatorios:** Registro organizado de consultas, vacunas, desparasitaciones, baños, cirugías, exámenes e imágenes diagnósticas con agenda de vencimientos y guía de protocolos preventivos.
- **Organizador de Rutina & Hábitos:** Cronograma diario de tomas, hidratación y paseos sincronizado automáticamente con el gramaje calculado de la mascota y exportable para impresión.
- **Semáforo Toxicológico, Razas, Recetas BARF & Marcas por País:** Guía de alimentos seguros, restringidos y tóxicos, enciclopedia de 27 razas, generador de recetas caseras/BARF con alertas por alergias del perfil y comparativa de marcas separada por mercado (LATAM/España en ES; EE. UU./Global en EN).

---

## Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Interfaz** | React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons, Motion |
| **Empaquetado y PWA** | Vite 8, `vite-plugin-pwa` (Workbox), `esbuild` |
| **Datos y Auth** | Firebase Authentication (Google), Cloud Firestore (`persistentLocalCache`), Firebase Admin SDK, IndexedDB |
| **Gráficas y Documentos** | Recharts, `qrcode`, `jsPDF`, `html2canvas-pro` |
| **Backend, Pagos y Móvil** | Express, Vercel Serverless Functions (`api/`), React Router DOM v7, Wompi (COP) / PayPal (USD), Capacitor (Android) |

---

## Puesta en Marcha Local

### Requisitos previos

- Node.js 20 o superior
- Cuenta y proyecto en Firebase (Authentication con Google y Firestore habilitados)

### Instalación

1. Clona el repositorio e instala las dependencias:

```bash
npm install
```

2. Configura las variables de entorno tomando `.env.example` como referencia en tu `.env` local:

```env
# Aplicación y servidor local
APP_URL=http://localhost:3000
ALLOWED_ORIGIN=http://localhost:3000
PORT=3000

# Configuración cliente Firebase (públicas VITE_*)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_RECAPTCHA_SITE_KEY=

# Backend — Firebase Admin SDK y pasarelas (solo servidor, opcionales en dev)
FIREBASE_PROJECT_ID=
FIREBASE_SERVICE_ACCOUNT_KEY=
WOMPI_PUBLIC_KEY=
WOMPI_INTEGRITY_SECRET=
WOMPI_EVENTS_SECRET=
PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_SECRET=
```

3. Inicia el entorno de desarrollo:

```bash
npm run dev
```

---

## Scripts Disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Levanta el servidor de desarrollo junto con Vite. |
| `npm run build` | Genera el bundle de producción en `dist/` y empaqueta `dist/server.cjs`. |
| `npm run preview` | Previsualiza localmente el build de producción. |
| `npm start` | Ejecuta el servidor compilado en producción (`dist/server.cjs`). |
| `npm run lint` | Ejecuta la verificación de tipos con TypeScript (`tsc --noEmit`). |

---

## Estructura General

```text
api/                              # Endpoints serverless (trial, suscripción, Wompi, PayPal, borrado de cuenta)
server/                           # Firebase Admin, pasarelas de pago y rate limiting en memoria
firestore.rules                   # Reglas multi-inquilino de Firestore (aislamiento por uid)
vercel.json                       # Rewrites SPA y cabeceras HTTP de seguridad (CSP, HSTS, etc.)
src/
├── App.tsx                       # Layout principal, vistas internas y pie de página
├── index.css                     # Tokens de color, tipografía y modo oscuro
├── main.tsx                      # Enrutamiento bilingüe (/inicio, /porciones, /en/..., /sign-in)
├── config/                       # Inicialización de Firebase y caché persistente
├── context/                      # AuthContext, PetContext y LanguageContext (ES/EN)
├── data/                         # Catálogos de marcas por país, guías y mascota demo
├── i18n/                         # Traducciones EN de alimentos, razas y guías clínicas
├── services/                     # Consulta pública de fichas SOS (publicPets)
├── utils/                        # Conversión métrico/imperial, exportación PDF y seguridad de ingredientes
├── pages/
│   ├── LoginPage.tsx             # Acceso con Google y modo exploración
│   └── LegalPage.tsx             # Términos, privacidad y aviso legal
└── components/
    ├── HomeDashboard.tsx         # Pantalla de inicio inteligente (Hoy con tu mascota / Demo)
    ├── Sidebar.tsx               # Menú lateral agrupado y barra inferior móvil
    ├── PetHeaderBar.tsx          # Selector de mascota y menú unificado de preferencias
    ├── CalculatorView.tsx        # Vista de porciones y timeline de salud
    ├── UnifiedFoodCalculator.tsx # Rendimiento por saco/lote, dietas y presupuesto
    ├── PetTechSheet.tsx          # Credencial clínica, modo SOS QR e historial de peso
    ├── PublicPetProfile.tsx      # Ficha pública de emergencia al escanear el QR
    ├── RoutineSchedule.tsx       # Organizador de rutina y horarios
    ├── MedicalHistory.tsx        # Expediente clínico por categorías
    ├── RemindersModule.tsx       # Vacunas, calendario y protocolos preventivos
    ├── FoodTrafficLight.tsx      # Semáforo toxicológico de alimentos
    ├── BarfRecipeGenerator.tsx   # Generador de recetas caseras y BARF
    ├── BreedEncyclopedia.tsx     # Enciclopedia de razas y susceptibilidades
    ├── CountryFoodAdvisor.tsx    # Comparativa de marcas por país y dieta mixta
    ├── TipsAndGuidesModule.tsx   # Guías clínicas y triaje rápido
    └── SpotlightTour.tsx         # Tour interactivo bilingüe bajo demanda
```

---

## Aviso Clínico

NutriPet OTB ofrece herramientas de cálculo y organización orientadas al cuidado preventivo basadas en referencias nutricionales estándar (**FEDIAF** y **NRC**). No sustituye el diagnóstico, prescripción ni seguimiento presencial de un médico veterinario colegiado.

---

## Comunidad Oficial

- Facebook: [@NutriPet.v2](https://www.facebook.com/NutriPet.v2)
- TikTok: [@nutripetv2](https://www.tiktok.com/@nutripetv2)
