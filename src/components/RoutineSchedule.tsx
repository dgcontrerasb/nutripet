import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { PetProfile, CalculationResult } from '../types';
import { DEMO_ROUTINES } from '../data/demoPet';
import { formatMealTime, sortByTime, toMinutes } from '../utils/todayMeals';
import { getMealPlan } from '../utils/mealPlan';
import { useLanguage } from '../context/LanguageContext';
import { FoodPicture } from './FoodPicture';
import { PageSheet } from './PageSheet';
import { BTN, BTN_LINE, CARD, CARD_TAP, DeleteButton, Dialog, Field, H2, INPUT, LINK } from './salud/ui';
import {
  formatPortion,
  formatWaterRange,
} from '../utils/units';

interface RoutineScheduleProps {
  profile: PetProfile;
  result: CalculationResult;
}

interface RoutineItem {
  id: string;
  time: string;
  activity: string;
  notes: string;
  type: 'food' | 'walk' | 'water' | 'care';
}

/** Hora guardada ("07:30 PM") a la del selector ("19:30"), y al revés. */
const toInputTime = (time: string): string => {
  const minutes = toMinutes(time);
  return minutes === null ? '' : `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
};

const toSavedTime = (value: string, isEn: boolean): string => {
  const minutes = toMinutes(value);
  if (minutes === null) return isEn ? 'Flexible time' : 'Hora libre';
  const hour = Math.floor(minutes / 60);
  return `${String(hour % 12 || 12).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
};

const routinePicture = (item: RoutineItem, natural: boolean): string => {
  if (item.type === 'food') return natural || /natural\)/i.test(item.activity) ? 'plato_natural' : 'plato_croquetas';
  if (item.type === 'walk') return 'correa';
  if (item.type === 'water') return 'agua';
  const text = item.activity.toLowerCase();
  if (/jueg|jugar|play|estimul/.test(text)) return 'pelota';
  if (/dormir|siesta|descans|sleep|nap|\brest\b/.test(text)) return 'cama';
  if (/medic|pastilla|pill/.test(text)) return 'pastillas';
  if (/baño|bath/.test(text)) return 'champu';
  return 'cepillo';
};

const escapeHtml = (str: string) => {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

/** Cantidad entre paréntesis: "(101 g)", "(3.6 oz)", "(212 g natural)" */
const FOOD_PORTION = /\(\d+(?:\.\d+)?\s*(?:g|oz)(?:\s+(?:natural|croquetas|kibble))?\)/i;

const withPortion = (activity: string, portion: string): string =>
  FOOD_PORTION.test(activity) ? activity.replace(FOOD_PORTION, `(${portion})`) : `${activity} (${portion})`.trim();

export const RoutineSchedule: React.FC<RoutineScheduleProps> = ({ profile, result }) => {
  const { lang, isEn } = useLanguage();
  const petName = profile.name.trim() || (isEn ? 'Your Pet' : 'Tu Mascota');
  const diet = profile.diet || 'kibble';
  // Texto de cada comida del día según la dieta: "101 g", "212 g natural"...
  const mealPortions = useMemo(
    () => getMealPlan(result, diet).map(meal => {
      const portion = formatPortion(meal.grams, lang);
      if (diet === 'kibble') return portion;
      return `${portion} ${meal.food === 'natural' ? 'natural' : (isEn ? 'kibble' : 'croquetas')}`;
    }),
    [result, diet, lang, isEn]
  );
  const portionAt = useCallback(
    (index: number) => mealPortions[Math.min(Math.max(index, 0), mealPortions.length - 1)],
    [mealPortions]
  );
  const mealPortionStr = Array.from(new Set(mealPortions)).join(' / ');
  const waterRange = formatWaterRange(result.waterDailyMl.min, result.waterDailyMl.max, lang);
  const waterTargetStr = `${waterRange.text} ${waterRange.unit}/${isEn ? 'day' : 'día'}`;

  // Comidas extra cuando la ración se divide en 3 o 4 tomas (gatos adultos y cachorros)
  const getExtraMeals = useCallback((): RoutineItem[] => {
    const slots = result.mealsPerDay >= 4
      ? [
          { id: 'meal-2', time: '12:00 PM', es: 'Almuerzo', en: 'Lunch' },
          { id: 'meal-3', time: '04:00 PM', es: 'Merienda', en: 'Afternoon meal' }
        ]
      : result.mealsPerDay === 3
        ? [{ id: 'meal-2', time: '02:00 PM', es: 'Almuerzo', en: 'Lunch' }]
        : [];
    return slots.map((slot, i) => ({
      id: slot.id,
      time: slot.time,
      activity: `${isEn ? slot.en : slot.es} (${portionAt(i + 1)})`,
      notes: isEn ? `One of ${result.mealsPerDay} daily meals` : `Una de las ${result.mealsPerDay} comidas del día`,
      type: 'food'
    }));
  }, [result.mealsPerDay, isEn, portionAt]);

  const getBaseRoutines = useCallback((): RoutineItem[] => {
    if (isEn) {
      return profile.type === 'dog'
        ? [
            {
              id: '1',
              time: '07:30 AM',
              activity: 'Morning walk & potty break',
              notes: '20-30 min outdoor walk to start the day',
              type: 'walk',
            },
            {
              id: '2',
              time: '08:00 AM',
              activity: `Breakfast (${portionAt(0)})`,
              notes: 'Serve with fresh, clean water',
              type: 'food',
            },
            {
              id: '3',
              time: '02:00 PM',
              activity: 'Fresh water check',
              notes: `Daily hydration goal: ${waterTargetStr}`,
              type: 'water',
            },
            ...(result.mealsPerDay >= 2
              ? [
                  {
                    id: '4',
                    time: '07:30 PM',
                    activity: `Dinner (${portionAt(result.mealsPerDay - 1)})`,
                    notes: 'Avoid vigorous play right after eating',
                    type: 'food' as const,
                  },
                ]
              : []),
            {
              id: '5',
              time: '09:00 PM',
              activity: 'Short evening walk',
              notes: 'Final potty break and calm wind-down',
              type: 'walk',
            },
          ]
        : [
            {
              id: '1',
              time: '08:00 AM',
              activity: `Breakfast (${portionAt(0)})`,
              notes: 'Clean bowl kept away from the litter box',
              type: 'food',
            },
            {
              id: '2',
              time: '11:00 AM',
              activity: 'Fresh water refill',
              notes: 'Fresh bowl or running water fountain preferred',
              type: 'water',
            },
            {
              id: '3',
              time: '06:00 PM',
              activity: 'Interactive play session',
              notes: '15 min hunting-style enrichment play',
              type: 'care',
            },
            {
              id: '4',
              time: '08:30 PM',
              activity: `Dinner (${portionAt(result.mealsPerDay - 1)})`,
              notes: 'Helps prevent nighttime zoomies',
              type: 'food',
            },
          ];
    }

    return profile.type === 'dog'
      ? [
          {
            id: '1',
            time: '07:30 AM',
            activity: 'Paseo matutino y necesidades',
            notes: '20-30 min al aire libre para activarse',
            type: 'walk',
          },
          {
            id: '2',
            time: '08:00 AM',
            activity: `Desayuno (${portionAt(0)})`,
            notes: 'Servir con agua fresca renovada',
            type: 'food',
          },
          {
            id: '3',
            time: '02:00 PM',
            activity: 'Revisión de agua fresca',
            notes: `Meta de hidratación: ${waterTargetStr}`,
            type: 'water',
          },
          ...(result.mealsPerDay >= 2
            ? [
                {
                  id: '4',
                  time: '07:30 PM',
                  activity: `Cena (${portionAt(result.mealsPerDay - 1)})`,
                  notes: 'Evitar juegos bruscos justo después de comer',
                  type: 'food' as const,
                },
              ]
            : []),
          {
            id: '5',
            time: '09:00 PM',
            activity: 'Paseo nocturno corto',
            notes: 'Última salida para necesidades y calma',
            type: 'walk',
          },
        ]
      : [
          {
            id: '1',
            time: '08:00 AM',
            activity: `Desayuno (${portionAt(0)})`,
            notes: 'Plato limpio lejos de su caja de arena',
            type: 'food',
          },
          {
            id: '2',
            time: '11:00 AM',
            activity: 'Renovación de agua fresca',
            notes: 'Preferir agua fresca o fuentes activas',
            type: 'water',
          },
          {
            id: '3',
            time: '06:00 PM',
            activity: 'Sesión de juego interactivo',
            notes: '15 min de estimulación cazadora',
            type: 'care',
          },
          {
            id: '4',
            time: '08:30 PM',
            activity: `Cena (${portionAt(result.mealsPerDay - 1)})`,
            notes: 'Evita hiperactividad nocturna',
            type: 'food',
          },
        ];
  }, [profile.type, result.mealsPerDay, isEn, portionAt, waterTargetStr]);

  const getInitialRoutines = useCallback(
    (): RoutineItem[] => sortByTime([...getBaseRoutines(), ...getExtraMeals()]),
    [getBaseRoutines, getExtraMeals]
  );

  const isDemo = profile.id === 'demo_pet_otb';

  const getDemoRoutines = useCallback((): RoutineItem[] => {
    if (isEn) {
      return [
        {
          id: 'demo-r1',
          time: '07:00 AM',
          activity: 'Morning walk & activation',
          notes: '30 min light outdoor walk and potty break.',
          type: 'walk',
        },
        {
          id: 'demo-r2',
          time: '07:45 AM',
          activity: `Breakfast (${portionAt(0)})`,
          notes: 'Dry kibble served in a slow-feeder bowl with fresh water.',
          type: 'food',
        },
        {
          id: 'demo-r3',
          time: '01:30 PM',
          activity: 'Hydration check',
          notes: `Daily hydration goal: ${waterTargetStr}`,
          type: 'water',
        },
        {
          id: 'demo-r4',
          time: '07:00 PM',
          activity: `Dinner (${portionAt(result.mealsPerDay - 1)})`,
          notes: 'Second daily meal. Keep 40-60 min calm rest after eating.',
          type: 'food',
        },
        {
          id: 'demo-r5',
          time: '09:30 PM',
          activity: 'Short evening walk',
          notes: '15 min calm stroll before bedtime.',
          type: 'walk',
        },
      ];
    }
    return DEMO_ROUTINES.map(r => ({
      ...r,
      activity: r.type === 'food' ? (r.time.includes('07:45') ? `Desayuno (${portionAt(0)})` : `Cena (${portionAt(result.mealsPerDay - 1)})`) : r.activity,
      notes: r.type === 'water' ? `Meta de hidratación: ${waterTargetStr}` : r.notes
    }));
  }, [isEn, portionAt, waterTargetStr]);

  const [routines, setRoutines] = useState<RoutineItem[]>(() => {
    if (isDemo) return getDemoRoutines();
    try {
      const saved = localStorage.getItem(`nutripet_routines_${profile.id}`);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error al cargar rutinas guardadas:', e);
    }
    return getInitialRoutines();
  });

  useEffect(() => {
    if (isDemo) {
      setRoutines(getDemoRoutines());
      return;
    }
    try {
      const saved = localStorage.getItem(`nutripet_routines_${profile.id}`);
      if (saved) {
        setRoutines(JSON.parse(saved));
        return;
      }
    } catch (e) {
      console.warn('Error al sincronizar rutinas:', e);
    }
    setRoutines(getInitialRoutines());
  }, [profile.id, getInitialRoutines, getDemoRoutines, isDemo]);

  useEffect(() => {
    if (isDemo) return;
    try {
      localStorage.setItem(`nutripet_routines_${profile.id}`, JSON.stringify(routines));
    } catch (e) {
      console.warn('Error al guardar rutinas:', e);
    }
  }, [routines, profile.id, isDemo]);

  /** Hábito abierto en la ventana; con id vacío es uno nuevo. */
  const [editingItem, setEditingItem] = useState<RoutineItem | null>(null);
  const [askReset, setAskReset] = useState(false);

  // Posición de cada comida en el día, para darle la cantidad que le toca
  const portionById = useMemo(
    () => new Map(sortByTime(routines.filter(r => r.type === 'food')).map((r, i) => [r.id, portionAt(i)])),
    [routines, portionAt]
  );
  const hasOutdatedFoodGrams = routines.some(r => {
    const match = r.type === 'food' ? FOOD_PORTION.exec(r.activity) : null;
    return match !== null && match[0] !== `(${portionById.get(r.id)})`;
  });

  const scheduledMeals = routines.filter(r => r.type === 'food').length;
  const editingPortion = (editingItem && portionById.get(editingItem.id)) ?? portionAt(scheduledMeals);
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nextId = routines.find(r => (toMinutes(r.time) ?? -1) >= nowMinutes)?.id;
  const missingMeals = getExtraMeals()
    .filter(meal => !routines.some(r => r.id === meal.id))
    .slice(0, Math.max(0, result.mealsPerDay - scheduledMeals));

  const handleUpdateAllFoodGrams = () => {
    const updated = routines.map(r => {
      if (r.type === 'food') {
        return { ...r, activity: withPortion(r.activity, portionById.get(r.id) ?? portionAt(0)) };
      }
      if (r.type === 'water') {
        let updatedNotes = r.notes;
        if (/(\d+)\s*-\s*(\d+)\s*(?:ml|fl oz)/i.test(updatedNotes)) {
          updatedNotes = updatedNotes.replace(/(\d+)\s*-\s*(\d+)\s*(?:ml|fl oz)/i, `${waterRange.text} ${waterRange.unit}`);
        }
        return { ...r, notes: updatedNotes };
      }
      return r;
    });

    setRoutines(updated);
    try {
      localStorage.setItem(`nutripet_routines_${profile.id}`, JSON.stringify(updated));
    } catch (e) {
      console.warn('Error al guardar rutinas sincronizadas:', e);
    }
  };

  const handleStartEdit = (item: RoutineItem) => {
    let preparedItem = { ...item };
    if (preparedItem.type === 'food' && FOOD_PORTION.test(preparedItem.activity)) {
      preparedItem.activity = withPortion(preparedItem.activity, portionById.get(item.id) ?? portionAt(0));
    }
    setEditingItem(preparedItem);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.activity.trim()) return;
    const item = {
      ...editingItem,
      time: editingItem.time || (isEn ? 'Flexible time' : 'Hora libre'),
      activity: editingItem.activity.trim(),
      notes: editingItem.notes.trim()
    };
    setRoutines(prev => sortByTime(item.id ? prev.map(r => (r.id === item.id ? item : r)) : [...prev, { ...item, id: Date.now().toString() }]));
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    setRoutines(prev => prev.filter((r) => r.id !== id));
  };

  const handleResetToSuggested = () => {
    const fresh = getInitialRoutines();
    setRoutines(fresh);
    try {
      localStorage.setItem(`nutripet_routines_${profile.id}`, JSON.stringify(fresh));
    } catch (e) {
      console.warn('Error al restablecer rutinas:', e);
    }
  };

  const handleDownloadPdf = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert(
        isEn
          ? 'Please allow pop-ups in your browser to download the PDF.'
          : 'Por favor permite las ventanas emergentes en tu navegador para descargar el PDF.'
      );
      return;
    }

    const typeIconsMap: Record<string, string> = {
      food: 'plato_croquetas',
      walk: 'correa',
      water: 'agua',
      care: 'cepillo',
    };

    const rowsHtml = sortByTime(routines).map((r) => `
      <tr style="border-bottom: 1px solid #e7e5e4;">
        <td style="padding: 10px 8px; font-weight: bold; color: #1c1917; font-size: 13px;">${escapeHtml(r.time)}</td>
        <td style="padding: 10px 8px;">
          <img src="${window.location.origin}/alimentos/${typeIconsMap[r.type] || 'pelota'}.webp" alt="" style="width: 26px; height: 26px; margin-right: 6px; vertical-align: middle;">
          <strong style="color: #0c0a09; font-size: 13px;">${escapeHtml(r.activity)}</strong>
        </td>
        <td style="padding: 10px 8px; color: #57534e; font-size: 12px;">${escapeHtml(r.notes || '-')}</td>
        <td style="padding: 10px 8px; text-align: center; color: #a8a29e; font-size: 12px;">[ &nbsp; ]</td>
      </tr>
    `).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="${lang}">
      <head>
        <meta charset="utf-8">
        <title>${isEn ? 'Daily Routine & Schedule' : 'Rutina y Horarios'} - ${escapeHtml(petName)} | NutriPet</title>
        <style>
          @page { size: A4 portrait; margin: 15mm; }
          body { font-family: system-ui, -apple-system, sans-serif; color: #1c1917; margin: 0; padding: 20px; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #059669; padding-bottom: 12px; margin-bottom: 16px; }
          .title { font-size: 22px; font-weight: 900; color: #064e3b; margin: 0; }
          .subtitle { font-size: 12px; color: #57534e; margin-top: 3px; }
          .summary-card { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 12px 16px; margin-bottom: 18px; display: flex; justify-content: space-between; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th { background: #059669; color: white; text-align: left; padding: 8px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
          th:first-child { border-top-left-radius: 8px; }
          th:last-child { border-top-right-radius: 8px; }
          .footer { margin-top: 24px; text-align: center; font-size: 11px; color: #78716c; border-top: 1px dashed #d6d3d1; padding-top: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="title">${isEn ? 'Daily Routine' : 'Horario de Rutina'}: ${escapeHtml(petName)}</h1>
            <p class="subtitle">${isEn ? 'Official feeding, walk & daily habit schedule - NutriPet' : 'Guía oficial de alimentación, paseos y hábitos diarios - NutriPet'}</p>
          </div>
          <div style="text-align: right; font-size: 11px; color: #78716c;">
            ${isEn ? 'Issued on:' : 'Fecha de emisión:'}<br><strong>${new Date().toLocaleDateString(isEn ? 'en-US' : 'es-ES')}</strong>
          </div>
        </div>

        <div class="summary-card">
          <div><strong>${isEn ? 'Pet:' : 'Mascota:'}</strong> ${escapeHtml(petName)} (${profile.type === 'dog' ? (isEn ? 'Dog' : 'Perro') : (isEn ? 'Cat' : 'Gato')})</div>
          <div><strong>${isEn ? 'Portion per meal:' : 'Ración por toma:'}</strong> ${mealPortionStr}</div>
          <div><strong>${isEn ? 'Water goal:' : 'Meta de agua:'}</strong> ${waterTargetStr}</div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 20%;">${isEn ? 'Time' : 'Hora'}</th>
              <th style="width: 40%;">${isEn ? 'Activity' : 'Actividad'}</th>
              <th style="width: 30%;">${isEn ? 'Details / Notes' : 'Detalle / Instrucción'}</th>
              <th style="width: 10%; text-align: center;">${isEn ? 'Done' : 'Listo'}</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="footer">
          <em>${isEn ? `Pin this sheet to your fridge so the whole family keeps ${escapeHtml(petName)}’s routine consistent.` : `Pega esta hoja en la nevera para asegurar que toda la familia mantenga la rutina de ${escapeHtml(petName)}.`}</em>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const meals = isEn
    ? `${result.mealsPerDay} ${result.mealsPerDay === 1 ? 'meal' : 'meals'} of ${mealPortionStr}`
    : `${result.mealsPerDay} ${result.mealsPerDay === 1 ? 'comida' : 'comidas'} de ${mealPortionStr}`;
  const facts: Array<[string, React.ReactNode, React.ReactNode]> = [
    [
      diet === 'kibble' ? 'plato_croquetas' : 'plato_natural',
      <>{mealPortionStr}<span className="block text-sm font-normal text-stone-600 dark:text-stone-400">{isEn ? `per meal, ${result.mealsPerDay} a day` : `por comida, ${result.mealsPerDay} al día`}</span></>,
      isEn
        ? `Splitting daily food into ${result.mealsPerDay} meals prevents glucose spikes and reduces gut fermentation in ${petName}.`
        : `Dividir el alimento en ${result.mealsPerDay} tomas previene picos de glucosa y reduce la fermentación intestinal en ${petName}.`
    ],
    [
      'agua',
      <>{waterRange.text} {waterRange.unit}<span className="block text-sm font-normal text-stone-600 dark:text-stone-400">{isEn ? 'of water a day' : 'de agua al día'}</span></>,
      isEn ? 'About 1 fl oz per pound of body weight.' : 'Unos 50 a 60 ml por cada kilo de peso.'
    ]
  ];
  const guides: Array<{ picture: string; title: string; points: Array<[string, string]> }> = [
    {
      picture: 'cama',
      title: isEn ? 'Golden rule: digestive rest' : 'Regla de oro: reposo digestivo',
      points: isEn
        ? [
            ['Pre-meal pause:', 'Rest 30 min before feeding.'],
            ['Post-meal rest:', 'Avoid jumping or running for 60-90 min to prevent gastric bloat (GDV).'],
            ['Gastric emptying:', 'Dry kibble takes 8 to 10 hours to digest completely.']
          ]
        : [
            ['Sin ejercicio previo:', 'Reposar 30 min antes de comer.'],
            ['Reposo posterior:', 'Evitar saltos o carreras 60-90 min tras comer para prevenir dilatación gástrica.'],
            ['Vaciado fisiológico:', 'El pienso seco tarda entre 8 y 10 horas en digerirse.']
          ]
    },
    {
      picture: 'cepillo',
      title: isEn ? 'Hygiene and coat' : 'Higiene y manto',
      points: isEn
        ? [
            ['Regular brushing:', '2 to 3 times/week to aerate skin and remove loose fur.'],
            ['Bath frequency:', 'Every 3 to 5 weeks with pH-balanced pet shampoo.'],
            ['Dates:', 'log them in Vaccines, under Grooming.']
          ]
        : [
            ['Cepillado regular:', '2 a 3 veces/semana para oxigenar su piel.'],
            ['Frecuencia de baño:', 'Cada 3 a 5 semanas con champú específico.'],
            ['Las fechas:', 'anótalas en Vacunas, dentro de Higiene.']
          ]
    }
  ];

  return (
    <>
      <PageSheet
        title={isEn ? `${petName}’s routine` : `Rutina de ${petName}`}
        subtitle={isDemo ? (isEn ? `Example. ${meals}` : `Ejemplo. ${meals}`) : meals}
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            {/* La ración por toma supone un número de comidas: avisar si el horario tiene otro */}
            {!isDemo && scheduledMeals !== result.mealsPerDay && (
              <div className="mb-5 border-l-2 border-stone-900 dark:border-stone-100 pl-4">
                <p className="text-base leading-relaxed text-stone-800 dark:text-stone-200">
                  {isEn
                    ? `This schedule has ${scheduledMeals} ${scheduledMeals === 1 ? 'meal' : 'meals'}, but ${petName}’s portion is split into ${result.mealsPerDay} meals of ${mealPortionStr}.`
                    : `Este horario tiene ${scheduledMeals} ${scheduledMeals === 1 ? 'comida' : 'comidas'}, pero la ración de ${petName} se divide en ${result.mealsPerDay} de ${mealPortionStr}.`}
                  {scheduledMeals > result.mealsPerDay && (isEn ? ' Remove the extra ones.' : ' Quita las que sobran.')}
                </p>
                {missingMeals.length > 0 && (
                  <button type="button" onClick={() => setRoutines(prev => sortByTime([...prev, ...missingMeals]))} className={`${BTN_LINE} mt-3`}>
                    {isEn ? 'Add missing meals' : 'Agregar las que faltan'}
                  </button>
                )}
              </div>
            )}

            {hasOutdatedFoodGrams && (
              <div className="mb-5 border-l-2 border-stone-900 dark:border-stone-100 pl-4">
                <p className="text-base leading-relaxed text-stone-800 dark:text-stone-200">
                  {isEn ? `The amounts below are old. Now it is ${mealPortionStr} per meal.` : `Las cantidades de abajo son viejas. Ahora son ${mealPortionStr} por comida.`}
                </p>
                <button type="button" onClick={handleUpdateAllFoodGrams} className={`${BTN_LINE} mt-3`}>
                  {isEn ? `Update to ${mealPortionStr}` : `Actualizar a ${mealPortionStr}`}
                </button>
              </div>
            )}

            <ol id="routine-schedule-events-box" className="space-y-3">
              {routines.map((item, index) => (
                <li key={item.id} id={index === 0 ? 'first-routine-event-card' : undefined} className={`${CARD_TAP} ${item.id === nextId ? 'ring-2 ring-stone-900 dark:ring-stone-100' : ''}`}>
                  <button type="button" onClick={() => handleStartEdit(item)} className="flex w-full items-center gap-3 p-3 text-left cursor-pointer sm:gap-5">
                    <FoodPicture foodId={routinePicture(item, diet === 'barf')} className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline gap-x-2 text-sm font-bold text-stone-600 dark:text-stone-400">
                        {formatMealTime(item.time, isEn)}
                        {item.id === nextId && <span className="text-[#1f7a4d] dark:text-[#7fd3a6]">{isEn ? 'Up next' : 'Lo que sigue'}</span>}
                      </span>
                      <span className="block font-heading text-lg font-extrabold leading-snug text-stone-900 dark:text-stone-100 break-words">{item.activity}</span>
                      {item.notes && <span className="mt-0.5 block text-sm leading-snug text-stone-600 dark:text-stone-400 break-words">{item.notes}</span>}
                    </span>
                    <span className="shrink-0 self-center text-sm font-bold text-stone-800 dark:text-stone-200 underline underline-offset-4 decoration-stone-400">{isEn ? 'Edit' : 'Editar'}</span>
                  </button>
                </li>
              ))}
            </ol>

            <button type="button" onClick={() => setEditingItem({ id: '', time: '', activity: '', notes: '', type: 'care' })} className={`${BTN} mt-5 min-h-14! w-full`}>
              {isEn ? 'Add to the routine' : 'Agregar a la rutina'}
            </button>
            <div className="mt-2 flex flex-wrap items-center gap-x-6">
              <button type="button" onClick={handleDownloadPdf} className={LINK}>{isEn ? 'Print or save as PDF' : 'Imprimir o guardar en PDF'}</button>
              <button type="button" onClick={() => setAskReset(true)} className={LINK}>{isEn ? 'Back to the suggested one' : 'Volver a la sugerida'}</button>
            </div>
            <p className="mt-4 text-base leading-relaxed text-stone-600 dark:text-stone-400">
              {isEn
                ? 'Dogs and cats feel much calmer and more secure when their meal and walk times stay consistent.'
                : 'Los perros y gatos se sienten mucho más seguros y tranquilos cuando sus horarios de paseo y comida son estables.'}
            </p>
          </div>

          <aside className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              {facts.map(([picture, value, text]) => (
                <div key={picture} className={`${CARD} min-w-0 p-4`}>
                  <FoodPicture foodId={picture} className="h-20 w-20 sm:h-24 sm:w-24" />
                  <p className="mt-1 font-heading text-lg font-extrabold leading-tight text-stone-900 dark:text-stone-100">{value}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-stone-400">{text}</p>
                </div>
              ))}
            </div>
            {guides.map(g => (
              <section key={g.title} className={`${CARD} p-4 sm:p-5`}>
                <div className="flex items-center gap-3">
                  <FoodPicture foodId={g.picture} className="h-12 w-12 shrink-0" />
                  <h2 className={H2}>{g.title}</h2>
                </div>
                <ul className="mt-3 space-y-2 text-base leading-relaxed text-stone-700 dark:text-stone-300">
                  {g.points.map(([name, text]) => <li key={name}><strong className="text-stone-900 dark:text-stone-100">{name}</strong> {text}</li>)}
                </ul>
              </section>
            ))}
            <p className="text-sm text-stone-600 dark:text-stone-400">{isEn ? 'Portions based on FEDIAF / NRC.' : 'Raciones según FEDIAF / NRC.'}</p>
          </aside>
        </div>
      </PageSheet>

      {editingItem && (
        <Dialog
          title={editingItem.id ? (isEn ? 'Edit' : 'Editar') : (isEn ? 'Add to the routine' : 'Agregar a la rutina')}
          onClose={() => setEditingItem(null)}
          isEn={isEn}
          onSubmit={handleSaveEdit}
          footer={
            <>
              <button type="submit" className={BTN}>{isEn ? 'Save' : 'Guardar'}</button>
              {editingItem.id && (
                <span className="flex justify-center">
                  <DeleteButton isEn={isEn} label={isEn ? 'Remove from the routine' : 'Quitar de la rutina'} onDelete={() => { handleDelete(editingItem.id); setEditingItem(null); }} />
                </span>
              )}
            </>
          }
        >
          <div role="group" aria-label={isEn ? 'Type' : 'Tipo'} className="grid grid-cols-4 gap-2">
            {([
              ['food', diet === 'kibble' ? 'plato_croquetas' : 'plato_natural', isEn ? 'Meal' : 'Comida'],
              ['walk', 'correa', isEn ? 'Walk' : 'Paseo'],
              ['water', 'agua', isEn ? 'Water' : 'Agua'],
              ['care', 'cepillo', isEn ? 'Care' : 'Cuidado']
            ] as const).map(([type, picture, label]) => (
              <button
                key={type}
                type="button"
                aria-pressed={editingItem.type === type}
                onClick={() => setEditingItem({ ...editingItem, type })}
                className={`flex min-w-0 flex-col items-center rounded-2xl border-2 px-1 pt-1 pb-2 text-sm cursor-pointer ${
                  editingItem.type === type
                    ? 'border-stone-900 dark:border-stone-100 font-extrabold text-stone-900 dark:text-stone-100'
                    : 'border-transparent font-bold text-stone-600 dark:text-stone-400'
                }`}
              >
                <FoodPicture foodId={picture} className="h-14 w-14" />
                {label}
              </button>
            ))}
          </div>
          <Field label={isEn ? 'What is done' : 'Qué se hace'}>
            <input
              type="text"
              required
              value={editingItem.activity}
              onChange={e => setEditingItem({ ...editingItem, activity: e.target.value })}
              placeholder={
                editingItem.type === 'food' ? (isEn ? `e.g. Breakfast (${portionAt(0)})` : `Ej. Desayuno (${portionAt(0)})`)
                  : editingItem.type === 'walk' ? (isEn ? 'e.g. Evening walk' : 'Ej. Paseo de la tarde')
                  : editingItem.type === 'water' ? (isEn ? 'e.g. Fresh water' : 'Ej. Agua fresca')
                  : (isEn ? 'e.g. Brushing or play' : 'Ej. Cepillado o juego')
              }
              className={INPUT}
            />
          </Field>
          {editingItem.type === 'food' && !editingItem.activity.includes(`(${editingPortion})`) && (
            <button
              type="button"
              onClick={() => setEditingItem({ ...editingItem, activity: withPortion(editingItem.activity.trim() || (isEn ? 'Meal' : 'Comida'), editingPortion) })}
              className={`${BTN_LINE} -mt-2`}
            >
              {isEn ? `Add its portion: ${editingPortion}` : `Poner su ración: ${editingPortion}`}
            </button>
          )}
          <Field label={isEn ? 'Time (optional)' : 'Hora (opcional)'}>
            <input
              type="time"
              value={toInputTime(editingItem.time)}
              onChange={e => setEditingItem({ ...editingItem, time: e.target.value ? toSavedTime(e.target.value, isEn) : '' })}
              className={INPUT}
            />
          </Field>
          <Field label={isEn ? 'Note (optional)' : 'Nota (opcional)'}>
            <input
              type="text"
              value={editingItem.notes}
              onChange={e => setEditingItem({ ...editingItem, notes: e.target.value })}
              placeholder={isEn ? 'e.g. 15 minutes' : 'Ej. 15 minutos'}
              className={INPUT}
            />
          </Field>
        </Dialog>
      )}

      {askReset && (
        <Dialog
          title={isEn ? 'Go back to the suggested routine?' : '¿Volver a la rutina sugerida?'}
          onClose={() => setAskReset(false)}
          isEn={isEn}
          footer={
            <>
              <button type="button" onClick={() => { handleResetToSuggested(); setAskReset(false); }} className={BTN}>{isEn ? 'Yes, go back' : 'Sí, volver'}</button>
              <button type="button" onClick={() => setAskReset(false)} className={BTN_LINE}>{isEn ? 'Cancel' : 'Cancelar'}</button>
            </>
          }
        >
          <p className="text-base leading-relaxed text-stone-700 dark:text-stone-300">
            {isEn ? 'Your times and what you added will be replaced.' : 'Se reemplazan tus horarios y lo que hayas agregado.'}
          </p>
        </Dialog>
      )}
    </>
  );
};
