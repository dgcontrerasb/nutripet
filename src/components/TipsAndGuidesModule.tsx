import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  AlertTriangle,
  Flame,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Pill
} from 'lucide-react';
import { DETAILED_CARE_GUIDES } from '../data/tipsGuidesData';
import { HEALTH_AND_NUTRITION_GUIDES } from '../data';
import { DETAILED_CARE_GUIDES_EN, HEALTH_AND_NUTRITION_GUIDES_EN } from '../i18n/tipsGuidesEn';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';

const normalizeText = (text: string = '') =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const CATEGORY_MEDALLION: Record<string, { emoji: string; classes: string }> = {
  dental: {
    emoji: '🦷',
    classes: 'bg-sky-50 dark:bg-sky-950/50 border-sky-200/70 dark:border-sky-800/60'
  },
  bathing: {
    emoji: '🛁',
    classes: 'bg-cyan-50 dark:bg-cyan-950/50 border-cyan-200/70 dark:border-cyan-800/60'
  },
  coat: {
    emoji: '✨',
    classes: 'bg-violet-50 dark:bg-violet-950/50 border-violet-200/70 dark:border-violet-800/60'
  },
  fleas: {
    emoji: '🧴',
    classes: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/70 dark:border-emerald-800/60'
  },
  emergencies: {
    emoji: '🚨',
    classes: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200/70 dark:border-rose-800/60'
  },
  nutrition: {
    emoji: '🥣',
    classes: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200/70 dark:border-amber-800/60'
  }
};

export const TipsAndGuidesModule: React.FC = () => {
  const { isEn } = useLanguage();
  const { activePet } = usePets();
  const petName = activePet?.name || (isEn ? 'Your Pet' : 'Tu Mascota');

  const detailedGuidesSource = isEn ? DETAILED_CARE_GUIDES_EN : DETAILED_CARE_GUIDES;
  const nutritionGuidesSource = isEn ? HEALTH_AND_NUTRITION_GUIDES_EN : HEALTH_AND_NUTRITION_GUIDES;

  // Sincronización automática de especie
  const [selectedSpecies, setSelectedSpecies] = useState<'both' | 'dog' | 'cat'>(
    activePet?.type === 'cat' ? 'cat' : 'dog'
  );

  useEffect(() => {
    if (activePet?.type === 'cat') setSelectedSpecies('cat');
    else if (activePet?.type === 'dog') setSelectedSpecies('dog');
  }, [activePet?.type]);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedGuideId, setExpandedGuideId] = useState<string | null>(null);
  const [showEmergencyTriage, setShowEmergencyTriage] = useState<boolean>(false);

  const categories = isEn
    ? [
        { id: 'all', label: 'All Topics', icon: '🐾' },
        { id: 'dental', label: 'Dental & Tartar', icon: '🦷' },
        { id: 'bathing', label: 'Hygiene & Bathing', icon: '🛁' },
        { id: 'coat', label: 'Coat & Grooming', icon: '✨' },
        { id: 'fleas', label: 'Parasite Control', icon: '🧴' },
        { id: 'emergencies', label: 'Emergencies & Heat', icon: '🚨' },
        { id: 'nutrition', label: 'Nutrition & Labels', icon: '🥣' }
      ]
    : [
        { id: 'all', label: 'Todos los Temas', icon: '🐾' },
        { id: 'dental', label: 'Dental & Sarro', icon: '🦷' },
        { id: 'bathing', label: 'Higiene & Baño', icon: '🛁' },
        { id: 'coat', label: 'Pelo & Manto', icon: '✨' },
        { id: 'fleas', label: 'Antiparasitarios', icon: '🧴' },
        { id: 'emergencies', label: 'Urgencias & Calor', icon: '🚨' },
        { id: 'nutrition', label: 'Nutrición & Etiquetas', icon: '🥣' }
      ];

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    if (catId === 'emergencies') {
      setShowEmergencyTriage(true);
    }
  };

  const filteredDetailedGuides = useMemo(() => {
    return detailedGuidesSource.filter(guide => {
      if (selectedCategory !== 'all' && guide.category !== selectedCategory) {
        return false;
      }

      const q = normalizeText(searchQuery.trim());
      if (q) {
        const inTitle = normalizeText(guide.title).includes(q);
        const inSubtitle = normalizeText(guide.subtitle).includes(q);
        const inBadge = normalizeText(guide.badge).includes(q);
        const inDog = guide.dogSpecific.products.some(p => normalizeText(p).includes(q)) ||
          guide.dogSpecific.steps.some(s => normalizeText(s.title).includes(q) || normalizeText(s.desc).includes(q));
        const inCat = guide.catSpecific.products.some(p => normalizeText(p).includes(q)) ||
          guide.catSpecific.steps.some(s => normalizeText(s.title).includes(q) || normalizeText(s.desc).includes(q));

        if (!inTitle && !inSubtitle && !inBadge && !inDog && !inCat) return false;
      }

      return true;
    });
  }, [detailedGuidesSource, selectedCategory, searchQuery]);

  const filteredNutritionGuides = useMemo(() => {
    if (selectedCategory !== 'all' && selectedCategory !== 'nutrition') return [];

    const nonDuplicateGuides = nutritionGuidesSource.filter(
      g =>
        g.id !== 'transicion' &&
        !normalizeText(g.title).includes('7 dias') &&
        !normalizeText(g.title).includes('cambiar de alimento')
    );

    const q = normalizeText(searchQuery.trim());
    if (!q) return nonDuplicateGuides;

    return nonDuplicateGuides.filter(guide => {
      const inTitle = normalizeText(guide.title).includes(q);
      const inSubtitle = normalizeText(guide.subtitle).includes(q);
      return inTitle || inSubtitle;
    });
  }, [nutritionGuidesSource, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6 animate-fade-in pb-12">

      {/* 1. CABECERA EDITORIAL LIMPIA */}
      <header className="space-y-1 no-print">
        <h1 className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 leading-tight">
          {isEn ? (
            <>
              Clinical Guides &amp; <span className="italic font-normal text-emerald-700 dark:text-emerald-400">First Aid</span>
            </>
          ) : (
            <>
              Guías Clínicas &amp; <span className="italic font-normal text-emerald-700 dark:text-emerald-400">Primeros Auxilios</span>
            </>
          )}
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
          {isEn
            ? `Health, hygiene, and emergency triage protocols for ${petName} (FEDIAF).`
            : `Protocolos de salud, higiene y triaje de urgencias para ${petName} (FEDIAF).`}
        </p>
      </header>

      {/* 2. BARRA DE CONTROL ABIERTA (SIN CAJA EXTERIOR) */}
      <div className="space-y-3 pb-4 border-b border-stone-900/8 dark:border-white/10 no-print">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">

          {/* Selector de Especie */}
          <div className="flex items-center gap-1 bg-stone-100/90 dark:bg-stone-800/80 p-1 rounded-xl self-start sm:self-auto text-xs font-bold">
            <button
              type="button"
              onClick={() => setSelectedSpecies('dog')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedSpecies === 'dog'
                  ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-2xs font-black'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <span>🐶</span>
              <span>{isEn ? 'Dogs' : 'Caninos'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedSpecies('cat')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedSpecies === 'cat'
                  ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-2xs font-black'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <span>🐱</span>
              <span>{isEn ? 'Cats' : 'Felinos'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedSpecies('both')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                selectedSpecies === 'both'
                  ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-2xs font-bold'
                  : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              {isEn ? 'Both' : 'Ambos'}
            </button>
          </div>

          {/* Buscador + Botón Triaje */}
          <div className="flex items-center gap-2 flex-1 sm:justify-end">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={isEn ? 'Search topics (tartar, bath, fleas, heat)...' : 'Buscar tema (sarro, baño, pulgas, calor)...'}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-7 py-1.5 bg-white/80 dark:bg-stone-900/70 text-stone-900 dark:text-stone-100 border border-stone-200/90 dark:border-stone-700/80 rounded-xl text-xs font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 text-xs cursor-pointer p-0.5"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowEmergencyTriage(!showEmergencyTriage)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 active:scale-95 ${
                showEmergencyTriage
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200/80 dark:border-rose-900/60'
              }`}
            >
              <Flame className={`w-3.5 h-3.5 ${showEmergencyTriage ? 'text-white' : 'text-rose-500'} animate-pulse`} />
              <span className="hidden sm:inline">
                {showEmergencyTriage
                  ? (isEn ? 'Hide Triage' : 'Ocultar Triaje')
                  : (isEn ? 'Urgent Triage' : 'Triaje Urgente')}
              </span>
              <span className="sm:hidden">
                {showEmergencyTriage
                  ? (isEn ? 'Close' : 'Cerrar')
                  : (isEn ? 'Triage' : 'Triaje')}
              </span>
            </button>
          </div>
        </div>

        {/* Chips de Categorías */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCategory(cat.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                selectedCategory === cat.id
                  ? 'bg-stone-900 text-white border-stone-900 dark:bg-stone-100 dark:text-stone-900 dark:border-stone-100'
                  : 'bg-transparent text-stone-600 border-stone-200/90 hover:bg-stone-100/80 dark:text-stone-300 dark:border-stone-700/80 dark:hover:bg-stone-800/60'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. PANEL DE TRIAJE DE URGENCIA (FRANJA CLÍNICA ABIERTA, SIN CAJAS ANIDADAS) */}
      {showEmergencyTriage && (
        <section className="border-l-2 border-rose-500 bg-rose-50/45 dark:bg-rose-950/20 rounded-r-2xl pl-4 sm:pl-5 pr-4 py-4 space-y-4 animate-fade-in no-print">

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-rose-200/70 dark:border-rose-900/40">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/70 border border-rose-200/80 dark:border-rose-800/60 flex items-center justify-center text-lg shrink-0">
                🚨
              </div>
              <div className="space-y-0.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                  <Flame className="w-3 h-3 text-rose-600" />
                  {isEn ? 'Clinical Protocol • Life-Threatening' : 'Protocolo Clínico • Riesgo Vital'}
                </span>
                <h3 className="font-heading font-black text-rose-950 dark:text-rose-100 text-sm sm:text-base leading-snug">
                  {isEn
                    ? 'How to act during Heatstroke? (Temperature > 104°F)'
                    : '¿Cómo actuar ante un Golpe de Calor? (Temperatura > 40°C)'}
                </h3>
                <p className="text-[11px] text-stone-600 dark:text-stone-300">
                  {isEn
                    ? 'Mandatory cooling rescue sequence while heading to emergency veterinary care.'
                    : 'Secuencia obligatoria de rescate térmico mientras te diriges a urgencias veterinarias.'}
                </p>
              </div>
            </div>
          </div>

          {/* 5 pasos en flujo editorial limpio */}
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-y-3 lg:gap-y-0 lg:divide-x divide-rose-200/70 dark:divide-rose-900/40 text-xs">
            <li className="flex items-start gap-2.5 lg:flex-col lg:gap-1.5 lg:pr-3">
              <span className="w-6 h-6 rounded-full bg-rose-600 text-white font-extrabold flex items-center justify-center text-[11px] shrink-0">1</span>
              <div className="min-w-0">
                <strong className="block text-stone-900 dark:text-stone-100 font-bold text-xs leading-tight">
                  {isEn ? 'Immediate Shade' : 'Sombra Inmediata'}
                </strong>
                <p className="text-stone-600 dark:text-stone-400 text-[11px] leading-snug mt-0.5">
                  {isEn
                    ? 'Move out of sunlight to a ventilated or air-conditioned area.'
                    : 'Retirar del sol a un área ventilada o climatizada.'}
                </p>
              </div>
            </li>

            <li className="flex items-start gap-2.5 lg:flex-col lg:gap-1.5 lg:px-3">
              <span className="w-6 h-6 rounded-full bg-rose-600 text-white font-extrabold flex items-center justify-center text-[11px] shrink-0">2</span>
              <div className="min-w-0">
                <strong className="block text-stone-900 dark:text-stone-100 font-bold text-xs leading-tight">
                  {isEn ? 'Cool Water' : 'Agua Fresca'}
                </strong>
                <p className="text-stone-600 dark:text-stone-400 text-[11px] leading-snug mt-0.5">
                  {isEn ? (
                    <>Wet neck, armpits, and groin. <strong className="text-rose-800 dark:text-rose-300">NEVER use ice!</strong> Causes shock.</>
                  ) : (
                    <>Mojar cuello, axilas e ingles. <strong className="text-rose-800 dark:text-rose-300">¡NUNCA hielo!</strong> Causa colapso.</>
                  )}
                </p>
              </div>
            </li>

            <li className="flex items-start gap-2.5 lg:flex-col lg:gap-1.5 lg:px-3">
              <span className="w-6 h-6 rounded-full bg-rose-600 text-white font-extrabold flex items-center justify-center text-[11px] shrink-0">3</span>
              <div className="min-w-0">
                <strong className="block text-stone-900 dark:text-stone-100 font-bold text-xs leading-tight">
                  {isEn ? 'Ventilation' : 'Ventilación'}
                </strong>
                <p className="text-stone-600 dark:text-stone-400 text-[11px] leading-snug mt-0.5">
                  {isEn
                    ? 'Apply damp towels and fan continuously to dissipate heat.'
                    : 'Colocar toalla húmeda y abanicar para disipar calor.'}
                </p>
              </div>
            </li>

            <li className="flex items-start gap-2.5 lg:flex-col lg:gap-1.5 lg:px-3">
              <span className="w-6 h-6 rounded-full bg-rose-600 text-white font-extrabold flex items-center justify-center text-[11px] shrink-0">4</span>
              <div className="min-w-0">
                <strong className="block text-stone-900 dark:text-stone-100 font-bold text-xs leading-tight">
                  {isEn ? 'Light Hydration' : 'Hidratación Leve'}
                </strong>
                <p className="text-stone-600 dark:text-stone-400 text-[11px] leading-snug mt-0.5">
                  {isEn
                    ? 'Offer small sips only if swallowing voluntarily. Do not force.'
                    : 'Sorbos pequeños si traga voluntariamente. No forzar.'}
                </p>
              </div>
            </li>

            <li className="flex items-start gap-2.5 lg:flex-col lg:gap-1.5 lg:pl-3">
              <span className="w-6 h-6 rounded-full bg-rose-700 text-white font-extrabold flex items-center justify-center text-[11px] shrink-0">5</span>
              <div className="min-w-0">
                <strong className="block text-rose-900 dark:text-rose-200 font-bold text-xs leading-tight">
                  {isEn ? 'Urgent Transport' : 'Traslado Urgente'}
                </strong>
                <p className="text-stone-600 dark:text-stone-400 text-[11px] leading-snug mt-0.5">
                  {isEn
                    ? 'Drive to the emergency vet hospital with the car A/C running.'
                    : 'Llevar al hospital veterinario con auto climatizado.'}
                </p>
              </div>
            </li>
          </ol>

          {/* Alerta Toxicológica sin caja blanca */}
          <div className="pt-3 border-t border-rose-200/70 dark:border-rose-900/40 flex items-start gap-2.5 text-xs">
            <Pill className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed text-stone-700 dark:text-stone-300">
              {isEn ? (
                <>
                  <strong className="text-rose-900 dark:text-rose-200 font-bold">CRITICAL TOXICOLOGY ALERT:</strong> Never give acetaminophen (Tylenol), ibuprofen, or human aspirin to your dog or cat. Even tiny doses can cause fatal liver or kidney failure. If ingestion is suspected, seek emergency vet care immediately.
                </>
              ) : (
                <>
                  <strong className="text-rose-900 dark:text-rose-200 font-bold">ALERTA TOXICOLÓGICA VITAL:</strong> Jamás suministres paracetamol, acetaminofén, ibuprofeno ni aspirina humana a tu perro o gato. Causan fallo hepático fulminante con dosis mínimas. Ante cualquier sospecha, acude de inmediato a urgencias.
                </>
              )}
            </p>
          </div>
        </section>
      )}

      {/* 4. ÍNDICE EDITORIAL DE GUÍAS CLÍNICAS (SIN TARJETAS EXTERIORES NI CAJAS ANIDADAS) */}
      {filteredDetailedGuides.length > 0 && (
        <section className="divide-y divide-stone-900/8 dark:divide-white/10">
          {filteredDetailedGuides.map(guide => {
            const isExpanded = expandedGuideId === guide.id;
            const isDogView = selectedSpecies === 'dog' || selectedSpecies === 'both';
            const isCatView = selectedSpecies === 'cat' || selectedSpecies === 'both';
            const medallion = CATEGORY_MEDALLION[guide.category] || {
              emoji: '🩺',
              classes: 'bg-stone-100 dark:bg-stone-800 border-stone-200/80 dark:border-stone-700'
            };

            return (
              <article key={guide.id} className="py-4 first:pt-1">
                {/* Fila colapsable completa */}
                <button
                  type="button"
                  onClick={() => setExpandedGuideId(isExpanded ? null : guide.id)}
                  aria-expanded={isExpanded}
                  className="w-full text-left flex items-start sm:items-center justify-between gap-3 py-1.5 px-2 -mx-2 rounded-xl hover:bg-stone-100/70 dark:hover:bg-stone-800/40 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg shrink-0 mt-0.5 ${medallion.classes}`}
                      aria-hidden="true"
                    >
                      {medallion.emoji}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${guide.badgeColor}`}>
                          {guide.badge}
                        </span>
                        <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-stone-400" />
                          <strong className="font-semibold text-stone-700 dark:text-stone-200">{guide.frequency}</strong>
                        </span>
                      </div>
                      <h3 className="font-heading font-extrabold text-sm sm:text-base text-stone-900 dark:text-stone-100 leading-snug group-hover:text-emerald-800 dark:group-hover:text-emerald-300 transition-colors">
                        {guide.title}
                      </h3>
                      <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                        {guide.subtitle}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-stone-500 dark:text-stone-400 group-hover:text-stone-900 dark:group-hover:text-stone-100 shrink-0 pt-1 sm:pt-0">
                    <span className="hidden sm:inline">
                      {isExpanded
                        ? (isEn ? 'Hide' : 'Ocultar')
                        : (isEn ? 'Protocol' : 'Ver protocolo')}
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </span>
                </button>

                {/* Protocolo Expandido — Lienzo abierto con divisores finos */}
                {isExpanded && (
                  <div className="mt-4 sm:pl-13 space-y-6 animate-fade-in">

                    {isDogView && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-l-2 border-amber-500 pl-3">
                          <div className="flex items-center gap-2">
                            <span className="text-base">🐶</span>
                            <h4 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs sm:text-sm">
                              {isEn ? `Canine Protocol • ${petName}` : `Protocolo Canino • ${petName}`}
                            </h4>
                          </div>
                          <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200/70 dark:border-amber-800/60 px-2.5 py-0.5 rounded-full">
                            {guide.dogSpecific.frequency}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                          {/* Productos */}
                          <div className="md:col-span-4 space-y-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-300 block">
                              {isEn ? 'Recommended Products' : '¿Qué productos usar?'}
                            </span>
                            <ul className="space-y-2 text-xs text-stone-700 dark:text-stone-300">
                              {guide.dogSpecific.products.map((prod, idx) => (
                                <li key={idx} className="flex items-start gap-2 leading-snug">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                  <span>{prod}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Paso a paso */}
                          <div className="md:col-span-5 md:border-l md:border-stone-900/8 dark:md:border-white/10 md:pl-5 space-y-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
                              {isEn ? 'Step-by-Step Application' : 'Paso a Paso de Aplicación'}
                            </span>
                            <ol className="divide-y divide-stone-900/6 dark:divide-white/8">
                              {guide.dogSpecific.steps.map((step, idx) => (
                                <li key={idx} className="py-2 first:pt-0 last:pb-0 flex items-start gap-2.5">
                                  <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                                    {idx + 1}
                                  </span>
                                  <div className="min-w-0">
                                    <strong className="text-stone-900 dark:text-stone-100 font-bold block text-xs font-heading leading-snug">
                                      {step.title}
                                    </strong>
                                    <p className="text-stone-600 dark:text-stone-400 text-[11px] leading-relaxed mt-0.5">
                                      {step.desc}
                                    </p>
                                  </div>
                                </li>
                              ))}
                            </ol>
                          </div>

                          {/* Nunca hacer */}
                          <div className="md:col-span-3 border-l-2 border-rose-500/80 pl-3.5 space-y-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-rose-700 dark:text-rose-300 flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              {isEn ? 'Never do this' : 'Lo que NUNCA hacer'}
                            </span>
                            <ul className="space-y-1.5 text-[11px] text-rose-950/90 dark:text-rose-200/90 leading-snug">
                              {guide.dogSpecific.donts.map((d, idx) => (
                                <li key={idx} className="flex items-start gap-1.5">
                                  <span className="text-rose-500 font-bold leading-snug">•</span>
                                  <span>{d}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}

                    {isCatView && (
                      <div className={`space-y-4 ${isDogView ? 'pt-5 border-t border-stone-900/8 dark:border-white/10' : ''}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-l-2 border-indigo-500 pl-3">
                          <div className="flex items-center gap-2">
                            <span className="text-base">🐱</span>
                            <h4 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs sm:text-sm">
                              {isEn ? 'Feline Protocol' : 'Protocolo Felino'}
                            </h4>
                          </div>
                          <span className="text-[11px] font-bold text-indigo-800 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/60 px-2.5 py-0.5 rounded-full">
                            {guide.catSpecific.frequency}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                          {/* Productos */}
                          <div className="md:col-span-4 space-y-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-800 dark:text-indigo-300 block">
                              {isEn ? 'Recommended Products' : '¿Qué productos usar?'}
                            </span>
                            <ul className="space-y-2 text-xs text-stone-700 dark:text-stone-300">
                              {guide.catSpecific.products.map((prod, idx) => (
                                <li key={idx} className="flex items-start gap-2 leading-snug">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                                  <span>{prod}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Paso a paso */}
                          <div className="md:col-span-5 md:border-l md:border-stone-900/8 dark:md:border-white/10 md:pl-5 space-y-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
                              {isEn ? 'Step-by-Step Application' : 'Paso a Paso de Aplicación'}
                            </span>
                            <ol className="divide-y divide-stone-900/6 dark:divide-white/8">
                              {guide.catSpecific.steps.map((step, idx) => (
                                <li key={idx} className="py-2 first:pt-0 last:pb-0 flex items-start gap-2.5">
                                  <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950/70 text-indigo-900 dark:text-indigo-300 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                                    {idx + 1}
                                  </span>
                                  <div className="min-w-0">
                                    <strong className="text-stone-900 dark:text-stone-100 font-bold block text-xs font-heading leading-snug">
                                      {step.title}
                                    </strong>
                                    <p className="text-stone-600 dark:text-stone-400 text-[11px] leading-relaxed mt-0.5">
                                      {step.desc}
                                    </p>
                                  </div>
                                </li>
                              ))}
                            </ol>
                          </div>

                          {/* Nunca hacer */}
                          <div className="md:col-span-3 border-l-2 border-rose-500/80 pl-3.5 space-y-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-rose-700 dark:text-rose-300 flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              {isEn ? 'Never do this' : 'Lo que NUNCA hacer'}
                            </span>
                            <ul className="space-y-1.5 text-[11px] text-rose-950/90 dark:text-rose-200/90 leading-snug">
                              {guide.catSpecific.donts.map((d, idx) => (
                                <li key={idx} className="flex items-start gap-1.5">
                                  <span className="text-rose-500 font-bold leading-snug">•</span>
                                  <span>{d}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Puntos Clave sin cajitas */}
                    {guide.keyTakeaways.length > 0 && (
                      <div className="pt-4 border-t border-stone-900/8 dark:border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-0 md:divide-x divide-stone-900/8 dark:divide-white/10">
                        {guide.keyTakeaways.map((takeaway, idx) => (
                          <div key={idx} className="md:px-4 first:md:pl-0 last:md:pr-0 space-y-0.5">
                            <strong className="text-stone-900 dark:text-stone-100 font-bold block text-xs">
                              {takeaway.title}
                            </strong>
                            <p className="text-stone-500 dark:text-stone-400 text-[11px] leading-relaxed">
                              {takeaway.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Nota Veterinaria con borde izquierdo */}
                    {guide.warningNote && (
                      <div className="border-l-2 border-amber-500 pl-3.5 py-1 flex items-start gap-2 text-xs text-amber-950 dark:text-amber-200">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          <strong className="font-bold">{isEn ? 'Veterinary Recommendation:' : 'Recomendación Veterinaria:'}</strong>{' '}
                          {guide.warningNote}
                        </p>
                      </div>
                    )}

                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* 5. GUÍAS NUTRICIONALES & HÁBITOS DIGESTIVOS (DOS COLUMNAS EDITORIALES ABIERTAS) */}
      {filteredNutritionGuides.length > 0 && (
        <section className="space-y-5 pt-4 border-t border-stone-900/10 dark:border-white/12">

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/60 flex items-center justify-center text-lg shrink-0">
                🥣
              </div>
              <div>
                <h2 className="font-heading font-black text-stone-900 dark:text-stone-100 text-sm sm:text-base leading-tight">
                  {isEn ? 'Nutrition Guides & Digestive Habits' : 'Guías Nutricionales & Hábitos Digestivos'}
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {isEn
                    ? 'Veterinary criteria for selecting quality food and preventing digestive emergencies'
                    : 'Criterios veterinarios para seleccionar alimento y prevenir accidentes digestivos'}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200/80 dark:border-stone-700 shrink-0">
              AAFCO • FEDIAF
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-0 md:divide-x divide-stone-900/8 dark:divide-white/10">
            {filteredNutritionGuides.map((guide, guideIdx) => {
              const isLabelGuide =
                guide.id === 'etiquetas' ||
                normalizeText(guide.title).includes('etiqueta') ||
                normalizeText(guide.title).includes('label');

              return (
                <div
                  key={guide.id}
                  className={`space-y-4 flex flex-col justify-between ${
                    guideIdx % 2 === 0 ? 'md:pr-7' : 'md:pl-7'
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center text-base shrink-0 mt-0.5 ${
                          isLabelGuide
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/70 dark:border-emerald-800/60'
                            : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200/70 dark:border-amber-800/60'
                        }`}
                        aria-hidden="true"
                      >
                        {isLabelGuide ? '🏷️' : '🛡️'}
                      </div>
                      <div className="space-y-0.5">
                        <span className={`text-[10px] font-black uppercase tracking-wider ${
                          isLabelGuide
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}>
                          {guide.badge}
                        </span>
                        <h3 className="font-heading font-black text-sm sm:text-base text-stone-900 dark:text-stone-100 leading-snug">
                          {guide.title}
                        </h3>
                        <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                          {guide.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Puntos Clave en lista numerada abierta */}
                    <ol className="divide-y divide-stone-900/6 dark:divide-white/8">
                      {guide.keyPoints.map((point, index) => (
                        <li key={index} className="py-2.5 first:pt-1 last:pb-0 flex items-start gap-2.5">
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5 ${
                            isLabelGuide
                              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                              : 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                          }`}>
                            {index + 1}
                          </span>
                          <div className="min-w-0">
                            <strong className="text-xs font-bold text-stone-900 dark:text-stone-100 font-heading block leading-snug">
                              {point.title}
                            </strong>
                            <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed mt-0.5">
                              {point.desc}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {guide.warningNote && (
                    <div className="border-l-2 border-amber-500 pl-3 py-1 flex items-start gap-2 text-[11px] text-amber-950 dark:text-amber-200 leading-relaxed">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong className="font-bold">{isEn ? 'Prevention Guideline:' : 'Pauta de Prevención:'}</strong>{' '}
                        {guide.warningNote}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Estado Vacío */}
      {filteredDetailedGuides.length === 0 && filteredNutritionGuides.length === 0 && (
        <div className="py-12 text-center space-y-3">
          <div className="text-3xl">🔍</div>
          <h4 className="font-heading font-black text-stone-900 dark:text-stone-100 text-sm">
            {isEn ? `No results for “${searchQuery}”` : `Sin resultados para “${searchQuery}”`}
          </h4>
          <p className="text-xs text-stone-500 dark:text-stone-400 max-w-xs mx-auto">
            {isEn
              ? 'Try searching for "tartar", "shampoo", "heat", "fleas" or reset the filters.'
              : 'Prueba buscando por "sarro", "shampoo", "calor", "pulgas" o restablece los filtros.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="px-3.5 py-1.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEn ? 'Reset' : 'Restablecer'}</span>
          </button>
        </div>
      )}

    </div>
  );
};