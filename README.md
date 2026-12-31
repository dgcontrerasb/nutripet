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
    <img src="https://img.shields.io/badge/PWA-Instalable-1c1917?style=flat-square" alt="PWA instalable" />
  </p>
</div>

---

## Descripción

**NutriPet OTB** centraliza en una aplicación web progresiva (PWA) bilingüe (**ES / EN**) el cálculo nutricional diario, el expediente clínico y la identificación rápida de mascotas ante emergencias. Toda la dosificación energética y nutricional se calcula 100% en el dispositivo del usuario tomando como referencia las pautas **FEDIAF** y **NRC**, con conversión automática entre sistema métrico (`kg`, `g`, `ml`, `°C`) e imperial (`lb`, `oz`, `fl oz`, `°F`), respaldo multi-dispositivo en la nube y persistencia local para consulta sin conexión.

---

## Módulos Principales

El menú tiene cuatro lugares: **Hoy**, **Comida**, **Salud** y el de la mascota, que lleva su nombre.

- **Hoy (`/inicio`, `/en/home`):** Ración del día, comida del momento y próximo cuidado. Sin cuenta se puede explorar con una mascota de ejemplo, y hay un tour guiado (`SpotlightTour`).
- **Porciones:** Ración diaria según especie, edad, esterilización y actividad, con las pautas de **FEDIAF 2024**. Admite croquetas, dieta mixta y comida natural (BARF), y calcula rendimiento del saco y gasto en varias monedas.
- **Semáforo:** 78 alimentos clasificados por riesgo para perros y gatos, cada uno con su figura 3D.
- **Recetas y Marcas:** Recetas caseras y BARF que respetan las alergias registradas, y comparador de marcas por país (Latinoamérica y España en español; EE. UU. y mercado global en inglés).
- **Vacunas, higiene y calendario:** Recordatorios de vacunas, desparasitación y baños, con envío a WhatsApp y Google Calendar.
- **Expediente y peso:** Consultas, exámenes y cirugías por año, y gráfica de peso frente a la meta.
- **Horarios:** Comidas y rutina del día con los gramos ya calculados.
- **Ficha y QR:** Carnet de dos caras, exportación a **PDF** y ficha pública de emergencia por **QR**. El dueño decide si es pública y qué datos muestra.
- **Urgencias y Razas:** Guías de primeros auxilios y enciclopedia de 27 razas.

---

## Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Interfaz** | React 19, TypeScript, React Router v7, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons |
| **Empaquetado y PWA** | Vite 8, `vite-plugin-pwa` (Workbox), `esbuild` |
| **Datos y Auth** | Firebase Authentication (Google), Cloud Firestore (`persistentLocalCache`), Firebase Admin SDK, IndexedDB |
| **Documentos y QR** | `qrcode`, `jsPDF`, `html2canvas-pro` |
| **Backend y Pagos** | Vercel Serverless Functions (`api/`), Express, Wompi (COP) / PayPal (USD) |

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
| `npx tsx herramientas/prueba-alimentos.mts` | Comprueba el catálogo de alimentos y las alergias. Debe terminar en `FALLOS 0`. |

---

## Cambios y Publicación

Cada subida a `main` se publica automáticamente en Vercel. Por eso:

1. Todo cambio se hace en una rama nueva: `git switch -c app/<tema>`.
2. Antes de unirla se ejecutan `npm run lint`, `npm run build` y, si toca alimentos, la prueba de alimentos.
3. Solo se une y se sube a `main` con la aprobación del dueño del proyecto.

Las reglas de `firestore.rules` se publican aparte, en Firebase.

---

## Estructura General

```text
api/                              # Funciones de Vercel (prueba gratis, suscripción, Wompi, PayPal, borrado de cuenta)
server/                           # Firebase Admin, pasarelas de pago y límite de peticiones
server.ts                         # Servidor local y alternativa a Vercel
firestore.rules                   # Permisos de Firestore (cada usuario accede solo a sus datos)
vercel.json                       # Rutas y cabeceras de seguridad
herramientas/                     # Prueba de alimentos, figuras 3D e iconos (ver LEEME.md)
public/                           # Figuras de alimentos, iconos y páginas legales
src/
├── main.tsx                      # Rutas públicas, legales y de la app
├── App.tsx                       # Estructura general y cambio de sección
├── index.css                     # Colores, letras, tamaños y modo oscuro
├── config/                       # Inicio de Firebase y caché
├── context/                      # Sesión, mascotas e idioma
├── data.ts, data/                # Razas, raciones, alimentos, marcas y guías
├── i18n/                         # Textos en inglés de razas y guías
├── services/                     # Fichas públicas del QR
├── utils/                        # Unidades, edad, comidas, alergias y PDF
├── pages/                        # Entrada y páginas legales
└── components/
    ├── navigation.ts             # Los cuatro lugares del menú y sus secciones
    ├── HomeDashboard.tsx         # Hoy
    ├── CalculatorView.tsx        # Porciones
    ├── FoodTrafficLight.tsx      # Semáforo
    ├── BarfRecipeGenerator.tsx   # Recetas
    ├── CountryFoodAdvisor.tsx    # Marcas
    ├── RemindersModule.tsx       # Vacunas, higiene y calendario
    ├── MedicalHistory.tsx        # Expediente y peso
    ├── RoutineSchedule.tsx       # Horarios
    ├── TipsAndGuidesModule.tsx   # Urgencias
    ├── PetTechSheet.tsx          # Ficha y QR
    ├── PublicPetProfile.tsx      # Ficha pública al escanear el QR
    ├── BreedEncyclopedia.tsx     # Razas
    ├── pet-sheet/                # Carnet, edición y meta de peso
    ├── reminders/                # Piezas de vacunas e higiene
    └── salud/                    # Botones, tarjetas y ventanas compartidas
```

---

## Aviso Clínico

NutriPet OTB ofrece herramientas de cálculo y organización orientadas al cuidado preventivo basadas en referencias nutricionales estándar (**FEDIAF** y **NRC**). No sustituye el diagnóstico, prescripción ni seguimiento presencial de un médico veterinario colegiado.

---

## Comunidad Oficial

- Facebook: [@NutriPet.v2](https://www.facebook.com/NutriPet.v2)
- Instagram: [@nutripet_otb](https://www.instagram.com/nutripet_otb/)
- TikTok: [@nutripetotb](https://www.tiktok.com/@nutripetotb)
- YouTube: [NutriPet OTB](https://www.youtube.com/channel/UC2X0nvFOdDYcE8t8-o-SNZQ)
