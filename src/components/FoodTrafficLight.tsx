import React, { useState, useMemo } from 'react';
import {
  Search,
  ShieldAlert,
  RotateCcw,
  X,
  ChevronDown,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedFoods } from '../i18n/foodsEn';
import { ToxicFood } from '../types';

const normalizeText = (text: string): string => {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
};

const INITIAL_ROW_LIMIT = 12;

const FOOD_EMOJI_MAP: Record<string, string> = {
  chocolate: '🍫',
  uvas: '🍇',
  xilitol: '🍬',
  masa_cruda: '🥖',
  huesos_cocidos: '🦴',
  nueces_macadamia: '🌰',
  cebolla: '🧅',
  pan_blanco: '🍞',
  queso_lacteos: '🧀',
  atun_enlatado: '🥫',
  embutidos_salchichas: '🌭',
  huevo_cocido: '🥚',
  pescado_salmon: '🐟',
  arroz_blanco: '🍚',
  ahuyama_calabaza: '🎃',
  manzana: '🍎',
  zanahoria: '🥕',
};

const getFoodEmoji = (food: ToxicFood): string => {
  if (FOOD_EMOJI_MAP[food.id]) return FOOD_EMOJI_MAP[food.id];
  if (food.category === 'mortal') return '☠️';
  if (food.category === 'danger') return '⚠️';
  return '🥗';
};

export const FoodTrafficLight: React.FC = () => {
  const { activePet } = usePets();
  const { lang, isEn } = useLanguage();

  const petType = activePet?.type || 'dog';
  const petName = activePet?.name || (isEn ? 'your pet' : 'tu mascota');

  const [foodFilter, setFoodFilter] = useState<'all' | 'mortal' | 'danger' | 'superfood'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isExpandedList, setIsExpandedList] = useState<boolean>(false);
  const [openFoodIds, setOpenFoodIds] = useState<Record<string, boolean>>({});

  const localizedFoods = useMemo(() => getLocalizedFoods(lang), [lang]);

  // Filtrado exclusivo para la especie de la mascota activa
  const speciesMatchedFoods = useMemo(() => {
    return localizedFoods.filter((food) => {
      return food.appliesTo === 'both' || food.appliesTo === petType;
    });
  }, [localizedFoods, petType]);

  const counts = useMemo(() => {
    return {
      all: speciesMatchedFoods.length,
      mortal: speciesMatchedFoods.filter((f) => f.category === 'mortal').length,
      danger: speciesMatchedFoods.filter((f) => f.category === 'danger').length,
      superfood: speciesMatchedFoods.filter((f) => f.category === 'superfood').length,
    };
  }, [speciesMatchedFoods]);

  const filteredFoods = useMemo(() => {
    const normalizedQuery = normalizeText(searchQuery.trim());

    return speciesMatchedFoods.filter((food) => {
      const matchCategory = foodFilter === 'all' || food.category === foodFilter;
      if (!matchCategory) return false;

      if (!normalizedQuery) return true;

      const nameMatch = normalizeText(food.name).includes(normalizedQuery);
      const whyMatch = normalizeText(food.why).includes(normalizedQuery);
      const symptomsMatch = normalizeText(food.symptoms).includes(normalizedQuery);

      return nameMatch || whyMatch || symptomsMatch;
    });
  }, [speciesMatchedFoods, foodFilter, searchQuery]);

  const visibleFoods = useMemo(() => {
    if (isExpandedList || searchQuery.trim().length > 0) return filteredFoods;
    return filteredFoods.slice(0, INITIAL_ROW_LIMIT);
  }, [filteredFoods, isExpandedList, searchQuery]);

  const remainingCount = Math.max(0, filteredFoods.length - visibleFoods.length);
  const autoExpandMatch = searchQuery.trim().length > 0 && filteredFoods.length <= 3;

  // Agrupación visual por nivel de riesgo para dar ritmo editorial
  const groupedSections = useMemo(() => {
    const order: Array<{
      key: ToxicFood['category'];
      title: string;
      headerTint: string;
      dot: string;
    }> = [
      {
        key: 'mortal',
        title: isEn ? 'Lethal · Avoid completely' : 'Mortales · Evitar siempre',
        headerTint: 'text-red-700 dark:text-red-400',
        dot: 'bg-red-600 dark:bg-red-500',
      },
      {
        key: 'danger',
        title: isEn ? 'Caution · Risky or dose-dependent' : 'Precaución · Riesgo o dosis controlada',
        headerTint: 'text-amber-800 dark:text-amber-300',
        dot: 'bg-amber-500 dark:bg-amber-400',
      },
      {
        key: 'superfood',
        title: isEn ? 'Safe & Superfoods · Healthy snacks' : 'Seguros & Superalimentos · Aptos',
        headerTint: 'text-emerald-800 dark:text-emerald-400',
        dot: 'bg-emerald-600 dark:bg-emerald-400',
      },
    ];

    return order
      .map((sec) => ({
        ...sec,
        items: visibleFoods.filter((f) => f.category === sec.key),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [visibleFoods, isEn]);

  const toggleFoodRow = (id: string) => {
    setOpenFoodIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFoodFilter('all');
    setIsExpandedList(false);
    setOpenFoodIds({});
  };

  const getCategoryMeta = (category: ToxicFood['category']) => {
    if (category === 'mortal') {
      return {
        icon: <AlertOctagon className="w-3.5 h-3.5" />,
        iconBox: 'bg-red-50/90 border-red-200/70 dark:bg-red-950/60 dark:border-red-900/60',
        statusDot: 'bg-red-600 dark:bg-red-500',
        badge: 'bg-red-50 text-red-700 border-red-200/80 dark:bg-red-950/60 dark:text-red-300 dark:border-red-900/60',
        openRowBg: 'bg-red-50/45 dark:bg-red-950/20',
        levelText: 'text-red-700 dark:text-red-400',
        secondLabel: isEn ? 'Toxicity symptoms' : 'Síntomas de intoxicación',
      };
    }
    if (category === 'danger') {
      return {
        icon: <AlertTriangle className="w-3.5 h-3.5" />,
        iconBox: 'bg-amber-50/90 border-amber-200/70 dark:bg-amber-950/60 dark:border-amber-900/60',
        statusDot: 'bg-amber-500 dark:bg-amber-400',
        badge: 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/60',
        openRowBg: 'bg-amber-50/45 dark:bg-amber-950/20',
        levelText: 'text-amber-800 dark:text-amber-300',
        secondLabel: isEn ? 'Caution symptoms' : 'Síntomas de precaución',
      };
    }
    return {
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
      iconBox: 'bg-emerald-50/90 border-emerald-200/70 dark:bg-emerald-950/60 dark:border-emerald-900/60',
      statusDot: 'bg-emerald-600 dark:bg-emerald-400',
      badge: 'bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900/60',
      openRowBg: 'bg-emerald-50/40 dark:bg-emerald-950/20',
      levelText: 'text-emerald-700 dark:text-emerald-400',
      secondLabel: isEn ? 'Nutritional benefits' : 'Beneficios nutricionales',
    };
  };

  return (
    <div className="space-y-4">
      {/* 1. BARRA DE BÚSQUEDA Y FILTROS CON CONTRAPESO VISUAL */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Buscador principal */}
          <div className="relative flex-1 md:max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsExpandedList(false);
              }}
              placeholder={
                isEn
                  ? `Search food for ${petName} (chocolate, grape, apple...)`
                  : `Buscar alimento para ${petName} (chocolate, uva, manzana...)`
              }
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-stone-900/12 dark:border-white/12 bg-white dark:bg-[#161e19] text-stone-900 dark:text-stone-100 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 placeholder:text-stone-400 shadow-2xs transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer"
                title={isEn ? 'Clear search' : 'Limpiar búsqueda'}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Segmentador de categorías limpio */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
            <button
              type="button"
              onClick={() => {
                setFoodFilter('all');
                setIsExpandedList(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 border ${
                foodFilter === 'all'
                  ? 'bg-[#143826] text-white border-[#143826] dark:bg-emerald-600 dark:border-emerald-600 shadow-2xs'
                  : 'bg-white dark:bg-[#161e19] text-stone-600 dark:text-stone-300 border-stone-900/10 dark:border-white/10 hover:border-stone-900/20'
              }`}
            >
              <span>{isEn ? 'All' : 'Todos'}</span>
              <span className="opacity-75 font-mono text-[10px] font-tabular">{counts.all}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFoodFilter('mortal');
                setIsExpandedList(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 border ${
                foodFilter === 'mortal'
                  ? 'bg-red-700 text-white border-red-700 shadow-2xs'
                  : 'bg-white dark:bg-[#161e19] text-red-700 dark:text-red-300 border-red-200/80 dark:border-red-900/50 hover:bg-red-50/70 dark:hover:bg-red-950/40'
              }`}
            >
              <AlertOctagon className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? 'Lethal' : 'Mortales'}</span>
              <span className="opacity-75 font-mono text-[10px] font-tabular">{counts.mortal}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFoodFilter('danger');
                setIsExpandedList(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 border ${
                foodFilter === 'danger'
                  ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                  : 'bg-white dark:bg-[#161e19] text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-900/50 hover:bg-amber-50/70 dark:hover:bg-amber-950/40'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? 'Caution' : 'Precaución'}</span>
              <span className="opacity-75 font-mono text-[10px] font-tabular">{counts.danger}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFoodFilter('superfood');
                setIsExpandedList(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 border ${
                foodFilter === 'superfood'
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-2xs'
                  : 'bg-white dark:bg-[#161e19] text-emerald-800 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-900/50 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? 'Safe' : 'Seguros'}</span>
              <span className="opacity-75 font-mono text-[10px] font-tabular">{counts.superfood}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
          <span>
            {isEn
              ? `Showing ${visibleFoods.length} of ${filteredFoods.length} items for ${petName} (${petType === 'dog' ? 'Dog' : 'Cat'})`
              : `Mostrando ${visibleFoods.length} de ${filteredFoods.length} alimentos para ${petName} (${petType === 'dog' ? 'Perro' : 'Gato'})`}
          </span>
          <span className="hidden sm:inline">
            {isEn ? 'Tap any item to expand symptoms & details' : 'Toca cualquier alimento para ver síntomas y detalle'}
          </span>
        </div>
      </div>

      {/* 2. ÍNDICE EDITORIAL AGRUPADO CON EMBELEMA SEMÁNTICO Y PROFUNDIDAD SUTIL */}
      {filteredFoods.length > 0 ? (
        <div id="toxic-foods-preview-grid" className="space-y-5">
          {groupedSections.map((section) => (
            <section key={section.key} className="space-y-2">
              {/* Subtítulo editorial de grupo con icono y línea de ritmo */}
              <div className="flex items-center gap-2.5 px-1">
                <div className={`inline-flex items-center gap-1.5 shrink-0 ${section.headerTint}`}>
                  {getCategoryMeta(section.key).icon}
                  <h2 className="text-[11px] font-mono font-bold uppercase tracking-wider">
                    {section.title}
                  </h2>
                </div>
                <div className="h-px flex-1 bg-stone-900/8 dark:bg-white/10" aria-hidden="true" />
                <span className="text-[10.5px] font-mono font-bold text-stone-400 dark:text-stone-500 font-tabular shrink-0">
                  {section.items.length}
                </span>
              </div>

              {/* Hoja limpia con divisores y filas interactivas con ritmo visual */}
              <div className="bg-white dark:bg-[#161e19] border border-stone-900/10 dark:border-white/10 rounded-2xl shadow-2xs divide-y divide-stone-900/8 dark:divide-white/10 overflow-hidden">
                {section.items.map((food) => {
                  const meta = getCategoryMeta(food.category);
                  const isRowOpen = autoExpandMatch || Boolean(openFoodIds[food.id]);
                  const speciesOnlyLabel =
                    food.appliesTo === 'dog'
                      ? (isEn ? 'Dogs only' : 'Solo perros')
                      : food.appliesTo === 'cat'
                        ? (isEn ? 'Cats only' : 'Solo gatos')
                        : null;

                  return (
                    <div
                      key={food.id}
                      className={`transition-colors ${
                        isRowOpen
                          ? meta.openRowBg
                          : 'hover:bg-stone-50/90 dark:hover:bg-white/[0.025]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleFoodRow(food.id)}
                        aria-expanded={isRowOpen}
                        className="w-full text-left px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          <div
                            className={`relative w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${meta.iconBox}`}
                            aria-hidden="true"
                          >
                            <span className="text-xl leading-none select-none">{getFoodEmoji(food)}</span>
                            <span
                              className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white dark:border-[#161e19] ${meta.statusDot}`}
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span className="font-heading font-bold text-sm sm:text-[15px] text-stone-900 dark:text-stone-100 leading-snug">
                                {food.name}
                              </span>
                              {speciesOnlyLabel && (
                                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
                                  · {speciesOnlyLabel}
                                </span>
                              )}
                            </div>
                            {!isRowOpen && (
                              <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-1 mt-0.5">
                                {food.why}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <span
                            className={`hidden sm:inline-flex items-center text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${meta.badge}`}
                          >
                            {food.dangerLevel}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-stone-400 transition-transform ${
                              isRowOpen ? 'rotate-180 text-stone-700 dark:text-stone-200' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {isRowOpen && (
                        <div className="px-4 sm:px-5 pb-4 pt-1 sm:pl-[68px] space-y-3 animate-fade-in">
                          {/* En móvil mostramos la píldora de nivel aquí */}
                          <span
                            className={`sm:hidden inline-flex items-center text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${meta.badge}`}
                          >
                            {food.dangerLevel}
                          </span>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            <div className="space-y-1">
                              <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                                {isEn ? 'Clinical reason' : 'Motivo clínico'}
                              </span>
                              <p className="text-xs sm:text-[13px] text-stone-800 dark:text-stone-200 leading-relaxed">
                                {food.why}
                              </p>
                            </div>

                            <div className="space-y-1 sm:border-l sm:border-stone-900/10 sm:dark:border-white/10 sm:pl-6">
                              <span className={`block text-[10px] font-mono font-bold uppercase tracking-wider ${meta.levelText}`}>
                                {meta.secondLabel}
                              </span>
                              <p className="text-xs sm:text-[13px] text-stone-800 dark:text-stone-200 leading-relaxed">
                                {food.symptoms}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {remainingCount > 0 && (
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setIsExpandedList(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white dark:bg-[#161e19] border border-stone-900/12 dark:border-white/12 text-xs font-bold text-[#143826] dark:text-emerald-300 hover:bg-stone-50 dark:hover:bg-stone-800 shadow-2xs transition-colors cursor-pointer"
              >
                <span>
                  {isEn
                    ? `Show all foods (+${remainingCount} more)`
                    : `Ver todos los alimentos (+${remainingCount} más)`}
                </span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {isExpandedList && filteredFoods.length > INITIAL_ROW_LIMIT && !searchQuery.trim() && (
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setIsExpandedList(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 transition-colors cursor-pointer"
              >
                <span>{isEn ? 'Show fewer' : 'Mostrar menos'}</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-10 px-4 border-t border-stone-900/10 dark:border-white/10 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-heading font-bold text-stone-900 dark:text-stone-100 text-sm sm:text-base">
              {isEn ? 'No foods found' : 'No se encontraron alimentos'}
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto">
              {searchQuery
                ? (isEn
                    ? `No results for "${searchQuery}" in the selected category.`
                    : `No hay resultados para "${searchQuery}" en la categoría seleccionada.`)
                : (isEn
                    ? 'No foods available under this filter.'
                    : 'No hay alimentos disponibles bajo este filtro.')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#143826] hover:bg-[#1a4a32] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isEn ? 'Reset filters' : 'Restablecer filtros'}
          </button>
        </div>
      )}
    </div>
  );
};
