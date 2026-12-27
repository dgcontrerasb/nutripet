import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Download, Plus, Trash2, Heart, Edit3, Check, X, RotateCcw,
  Sparkles, Droplets, ShieldAlert, BookOpen
} from 'lucide-react';
import { PetProfile, CalculationResult } from '../types';
import { DEMO_ROUTINES } from '../data/demoPet';
import { useLanguage } from '../context/LanguageContext';
import {
  displayPortionValue,
  formatPortion,
  formatWaterRange,
  formatWeight,
  portionUnit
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

const escapeHtml = (str: string) => {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

/** Minutos desde medianoche; null si la hora es libre ("Hora libre"). */
const toMinutes = (time: string): number | null => {
  const match = /^\s*(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(time);
  if (!match) return null;
  const meridiem = match[3]?.toUpperCase();
  const hour = meridiem ? (Number(match[1]) % 12) + (meridiem === 'PM' ? 12 : 0) : Number(match[1]);
  return hour * 60 + Number(match[2]);
};

const sortByTime = (items: RoutineItem[]): RoutineItem[] =>
  [...items].sort((a, b) => (toMinutes(a.time) ?? 1440) - (toMinutes(b.time) ?? 1440));

export const RoutineSchedule: React.FC<RoutineScheduleProps> = ({ profile, result }) => {
  const { lang, isEn } = useLanguage();
  const petName = profile.name.trim() || (isEn ? 'Your Pet' : 'Tu Mascota');
  const mealPortionStr = formatPortion(result.gramsPerMeal, lang);
  const mealPortionVal = displayPortionValue(result.gramsPerMeal, lang);
  const pUnit = portionUnit(lang);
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
    return slots.map(slot => ({
      id: slot.id,
      time: slot.time,
      activity: `${isEn ? slot.en : slot.es} (${mealPortionStr})`,
      notes: isEn ? `One of ${result.mealsPerDay} daily meals` : `Una de las ${result.mealsPerDay} comidas del día`,
      type: 'food'
    }));
  }, [result.mealsPerDay, isEn, mealPortionStr]);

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
              activity: `Breakfast (${mealPortionStr})`,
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
                    activity: `Dinner (${mealPortionStr})`,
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
              activity: `Breakfast (${mealPortionStr})`,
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
              activity: `Dinner (${mealPortionStr})`,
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
            activity: `Desayuno (${mealPortionStr})`,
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
                  activity: `Cena (${mealPortionStr})`,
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
            activity: `Desayuno (${mealPortionStr})`,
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
            activity: `Cena (${mealPortionStr})`,
            notes: 'Evita hiperactividad nocturna',
            type: 'food',
          },
        ];
  }, [profile.type, result.mealsPerDay, isEn, mealPortionStr, waterTargetStr]);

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
          activity: `Breakfast (${mealPortionStr})`,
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
          activity: `Dinner (${mealPortionStr})`,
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
      activity: r.type === 'food' ? (r.time.includes('07:45') ? `Desayuno (${mealPortionStr})` : `Cena (${mealPortionStr})`) : r.activity,
      notes: r.type === 'water' ? `Meta de hidratación: ${waterTargetStr}` : r.notes
    }));
  }, [isEn, mealPortionStr, waterTargetStr]);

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

  const [newTime, setNewTime] = useState<string>('');
  const [newActivity, setNewActivity] = useState<string>('');
  const [newNotes, setNewNotes] = useState<string>('');
  const [newType, setNewType] = useState<'food' | 'walk' | 'water' | 'care'>('care');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<RoutineItem | null>(null);

  const hasOutdatedFoodGrams = useMemo(() => {
    return routines.some(r => {
      if (r.type !== 'food') return false;
      const match = r.activity.match(/\((\d+(?:\.\d+)?)\s*(g|oz)\)/i);
      if (match) {
        const val = parseFloat(match[1]);
        const unit = match[2].toLowerCase();
        return unit !== pUnit || val !== mealPortionVal;
      }
      return false;
    });
  }, [routines, mealPortionVal, pUnit]);

  const scheduledMeals = routines.filter(r => r.type === 'food').length;
  const missingMeals = getExtraMeals()
    .filter(meal => !routines.some(r => r.id === meal.id))
    .slice(0, Math.max(0, result.mealsPerDay - scheduledMeals));

  const handleUpdateAllFoodGrams = () => {
    const updated = routines.map(r => {
      if (r.type === 'food') {
        let updatedActivity = r.activity;
        if (/\(\d+(?:\.\d+)?\s*(?:g|oz)\)/i.test(updatedActivity)) {
          updatedActivity = updatedActivity.replace(/\(\d+(?:\.\d+)?\s*(?:g|oz)\)/gi, `(${mealPortionStr})`);
        } else if (!updatedActivity.includes(mealPortionStr)) {
          updatedActivity = `${updatedActivity} (${mealPortionStr})`;
        }
        return { ...r, activity: updatedActivity };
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
    setConfirmDeleteId(null);
    let preparedItem = { ...item };
    if (preparedItem.type === 'food') {
      if (/\(\d+(?:\.\d+)?\s*(?:g|oz)\)/i.test(preparedItem.activity)) {
        preparedItem.activity = preparedItem.activity.replace(/\(\d+(?:\.\d+)?\s*(?:g|oz)\)/gi, `(${mealPortionStr})`);
      }
    }
    setEditingItem(preparedItem);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActivity.trim()) return;

    const newItem: RoutineItem = {
      id: Date.now().toString(),
      time: newTime.trim() || (isEn ? 'Flexible time' : 'Hora libre'),
      activity: newActivity.trim(),
      notes: newNotes.trim() || (isEn ? 'Daily habit' : 'Hábito diario'),
      type: newType,
    };

    setRoutines(prev => [...prev, newItem]);
    setNewTime('');
    setNewActivity('');
    setNewNotes('');
    setNewType('care');
    setShowAddForm(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.activity.trim()) return;
    setRoutines(prev => prev.map((r) => (r.id === editingItem.id ? editingItem : r)));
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
      food: '🥣',
      walk: '🦮',
      water: '💧',
      care: '✨',
    };

    const rowsHtml = routines.map((r) => `
      <tr style="border-bottom: 1px solid #e7e5e4;">
        <td style="padding: 10px 8px; font-weight: bold; color: #1c1917; font-size: 13px;">${escapeHtml(r.time)}</td>
        <td style="padding: 10px 8px;">
          <span style="font-size: 15px; margin-right: 6px;">${typeIconsMap[r.type] || '📌'}</span>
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
            <h1 class="title">🐾 ${isEn ? 'Daily Routine' : 'Horario de Rutina'}: ${escapeHtml(petName)}</h1>
            <p class="subtitle">${isEn ? 'Official feeding, walk & daily habit schedule - NutriPet' : 'Guía oficial de alimentación, paseos y hábitos diarios - NutriPet'}</p>
          </div>
          <div style="text-align: right; font-size: 11px; color: #78716c;">
            ${isEn ? 'Issued on:' : 'Fecha de emisión:'}<br><strong>${new Date().toLocaleDateString(isEn ? 'en-US' : 'es-ES')}</strong>
          </div>
        </div>

        <div class="summary-card">
          <div><strong>${isEn ? 'Pet:' : 'Mascota:'}</strong> ${escapeHtml(petName)} (${profile.type === 'dog' ? (isEn ? 'Dog 🐶' : 'Perro 🐶') : (isEn ? 'Cat 🐱' : 'Gato 🐱')})</div>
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
          📌 <em>${isEn ? `Pin this sheet to your fridge so the whole family keeps ${escapeHtml(petName)}’s routine consistent.` : `Pega esta hoja en la nevera para asegurar que toda la familia mantenga la rutina de ${escapeHtml(petName)}.`}</em>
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

  return (
    <div className="w-full">
      {/* Encabezado exclusivo para impresión */}
      <div className="hidden print:block pb-3 mb-3 border-b-2 border-stone-800">
        <h1 className="text-xl font-black text-black">
          {isEn ? 'NutriPet • Daily Routine & Feeding Schedule' : 'NutriPet • Horario de Rutina y Alimentación'}
        </h1>
        <p className="text-xs text-stone-700 mt-1">
          {isEn ? (
            <>
              Pet: <strong>{petName}</strong> ({profile.type === 'dog' ? 'Dog' : 'Cat'} - {formatWeight(profile.weightKg, lang)}) | Recommended portion: <strong>{mealPortionStr}</strong> per meal ({result.mealsPerDay} meals/day) | Water goal: <strong>{waterTargetStr}</strong>
            </>
          ) : (
            <>
              Mascota: <strong>{petName}</strong> ({profile.type === 'dog' ? 'Perro' : 'Gato'} - {formatWeight(profile.weightKg, lang)}) | Ración recomendada: <strong>{mealPortionStr}</strong> por toma ({result.mealsPerDay} tomas/día) | Meta de agua: <strong>{waterTargetStr}</strong>
            </>
          )}
        </p>
      </div>

      {/* Cabecera editorial abierta + barra de acciones */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-stone-900/10 dark:border-white/10 print:hidden">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-2xs font-mono uppercase tracking-[0.14em] text-[#143826] dark:text-emerald-400 font-bold mb-1">
            <span>🗓️</span>
            <span>{isEn ? 'Daily Habit Planner' : 'Organizador de Rutina'}</span>
            <span className="text-stone-300 dark:text-stone-700">·</span>
            <span className="text-stone-500 dark:text-stone-400">
              {isEn ? `${routines.length} events` : `${routines.length} eventos`}
            </span>
          </div>
          <h3 className="font-heading font-black text-stone-900 dark:text-stone-100 text-xl sm:text-2xl tracking-tight leading-tight">
            {isEn ? `${petName}’s Daily Schedule` : `Rutina diaria de ${petName}`}
          </h3>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
            {isEn
              ? `Meals (${mealPortionStr} × ${result.mealsPerDay}/day), walks, hydration & care.`
              : `Tomas de comida (${mealPortionStr} × ${result.mealsPerDay}/día), paseos, agua y cuidados.`}
          </p>
        </div>

        {/* Trío de Botones alineados */}
        <div className="grid grid-cols-3 sm:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70 text-xs font-bold transition-all cursor-pointer active:scale-95"
            title={isEn ? 'Download schedule as PDF' : 'Descargar horario en PDF'}
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>

          <button
            type="button"
            onClick={handleResetToSuggested}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 text-xs font-bold transition-all cursor-pointer active:scale-95"
            title={isEn ? 'Reset to suggested schedule' : 'Restablecer sugerido'}
          >
            <RotateCcw className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400" />
            <span>{isEn ? 'Reset' : 'Restablecer'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white text-xs font-bold transition-all cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showAddForm ? (isEn ? 'Close' : 'Cerrar') : (isEn ? 'Add' : 'Añadir')}</span>
          </button>
        </div>
      </div>

      {/* Layout editorial abierto en 2 columnas sin cajas contenedoras pesadas */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

        {/* Columna Izquierda: Cronograma */}
        <div className="xl:col-span-7 space-y-4">

          {/* Formulario para agregar nuevo hábito */}
          {showAddForm && (
            <form onSubmit={handleAdd} className="bg-stone-50 dark:bg-stone-800/60 p-3 sm:p-4 rounded-xl border border-stone-200 dark:border-stone-700 space-y-2.5 no-print animate-fade-in print:hidden">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="text-2xs font-bold text-stone-600 dark:text-stone-300 block mb-1">
                    {isEn ? 'Category' : 'Categoría'}
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 font-bold cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="food">{isEn ? '🥣 Meal' : '🥣 Comida'}</option>
                    <option value="walk">{isEn ? '🦮 Walk / Exercise' : '🦮 Paseo / Ejercicio'}</option>
                    <option value="water">{isEn ? '💧 Water / Hydration' : '💧 Agua / Hidratación'}</option>
                    <option value="care">{isEn ? '✨ Care / Treat' : '✨ Cuidado / Premio'}</option>
                  </select>
                </div>
                <div>
                  <label className="text-2xs font-bold text-stone-600 dark:text-stone-300 block mb-1">
                    {isEn ? 'Time' : 'Hora'}
                  </label>
                  <input
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder={isEn ? 'e.g. 04:00 PM' : 'ej. 04:00 PM'}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 font-bold focus:outline-hidden focus:ring-1 focus:ring-emerald-500 placeholder:text-stone-400"
                  />
                </div>
                <div>
                  <label className="text-2xs font-bold text-stone-600 dark:text-stone-300 block mb-1">
                    {isEn ? 'Activity or Meal *' : 'Actividad o Toma *'}
                  </label>
                  <input
                    type="text"
                    value={newActivity}
                    onChange={(e) => setNewActivity(e.target.value)}
                    placeholder={isEn ? 'e.g. Brushing or meal' : 'ej. Cepillado o comida'}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 font-bold focus:outline-hidden focus:ring-1 focus:ring-emerald-500 placeholder:text-stone-400"
                    required
                  />
                  {newType === 'food' && (
                    <div className="mt-1">
                      <button
                        type="button"
                        onClick={() => {
                          let cur = newActivity.trim();
                          if (/\((\d+(?:\.\d+)?)\s*(?:g|oz)\)/i.test(cur)) {
                            cur = cur.replace(/\((\d+(?:\.\d+)?)\s*(?:g|oz)\)/i, `(${mealPortionStr})`);
                          } else if (!cur.includes(mealPortionStr)) {
                            cur = cur
                              ? `${cur} (${mealPortionStr})`
                              : `${isEn ? 'Meal' : 'Comida'} (${mealPortionStr})`;
                          }
                          setNewActivity(cur);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-2xs font-bold cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3 text-emerald-600" />
                        <span>{isEn ? `Insert ${mealPortionStr}` : `Insertar ${mealPortionStr}`}</span>
                      </button>
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-2xs font-bold text-stone-600 dark:text-stone-300 block mb-1">
                    {isEn ? 'Short notes' : 'Notas breves'}
                  </label>
                  <input
                    type="text"
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder={isEn ? 'e.g. 15 minutes' : 'ej. 15 minutos'}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 font-medium focus:outline-hidden focus:ring-1 focus:ring-emerald-500 placeholder:text-stone-400"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-2.5 py-1 rounded-xl text-stone-500 hover:bg-stone-200 dark:hover:bg-stone-700 text-xs font-semibold cursor-pointer"
                >
                  {isEn ? 'Cancel' : 'Cancelar'}
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white text-xs font-bold cursor-pointer shadow-3xs active:scale-95"
                >
                  {isEn ? 'Save habit' : 'Guardar hábito'}
                </button>
              </div>
            </form>
          )}

          {/* Modal / Formulario para editar rutina existente */}
          {editingItem && (
            <form onSubmit={handleSaveEdit} className="bg-stone-50 dark:bg-stone-800/60 p-3 sm:p-4 rounded-xl border border-stone-200 dark:border-stone-700 space-y-2.5 no-print animate-fade-in shadow-xs print:hidden">
              <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-700 pb-1.5">
                <span className="text-xs font-black text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5 text-emerald-600" />
                  {isEn ? 'Edit Routine Habit' : 'Editar Hábito de Rutina'}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 p-1 rounded-lg cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="text-2xs font-bold text-stone-600 dark:text-stone-300 block mb-1">
                    {isEn ? 'Category' : 'Categoría'}
                  </label>
                  <select
                    value={editingItem.type}
                    onChange={(e) => setEditingItem({ ...editingItem, type: e.target.value as any })}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 font-bold cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="food">{isEn ? '🥣 Meal' : '🥣 Comida'}</option>
                    <option value="walk">{isEn ? '🦮 Walk / Exercise' : '🦮 Paseo / Ejercicio'}</option>
                    <option value="water">{isEn ? '💧 Water / Hydration' : '💧 Agua / Hidratación'}</option>
                    <option value="care">{isEn ? '✨ Care / Treat' : '✨ Cuidado / Premio'}</option>
                  </select>
                </div>
                <div>
                  <label className="text-2xs font-bold text-stone-600 dark:text-stone-300 block mb-1">
                    {isEn ? 'Time' : 'Hora'}
                  </label>
                  <input
                    type="text"
                    value={editingItem.time}
                    onChange={(e) => setEditingItem({ ...editingItem, time: e.target.value })}
                    placeholder={isEn ? 'e.g. 08:00 AM' : 'ej. 08:00 AM'}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 font-bold focus:outline-hidden focus:ring-1 focus:ring-emerald-500 placeholder:text-stone-400"
                    required
                  />
                </div>
                <div>
                  <label className="text-2xs font-bold text-stone-600 dark:text-stone-300 block mb-1">
                    {isEn ? 'Activity or Meal *' : 'Actividad o Toma *'}
                  </label>
                  <input
                    type="text"
                    value={editingItem.activity}
                    onChange={(e) => setEditingItem({ ...editingItem, activity: e.target.value })}
                    placeholder={isEn ? `e.g. Breakfast (${mealPortionStr})` : `ej. Desayuno (${mealPortionStr})`}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 font-bold focus:outline-hidden focus:ring-1 focus:ring-emerald-500 placeholder:text-stone-400"
                    required
                  />
                  {editingItem.type === 'food' && (
                    <div className="mt-1">
                      <button
                        type="button"
                        onClick={() => {
                          let cur = editingItem.activity.trim();
                          if (/\((\d+(?:\.\d+)?)\s*(?:g|oz)\)/i.test(cur)) {
                            cur = cur.replace(/\((\d+(?:\.\d+)?)\s*(?:g|oz)\)/i, `(${mealPortionStr})`);
                          } else if (!cur.includes(mealPortionStr)) {
                            cur = cur
                              ? `${cur} (${mealPortionStr})`
                              : `${isEn ? 'Meal' : 'Comida'} (${mealPortionStr})`;
                          }
                          setEditingItem({ ...editingItem, activity: cur });
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-2xs font-bold cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3 text-emerald-600" />
                        <span>{isEn ? `Insert ${mealPortionStr}` : `Insertar ${mealPortionStr}`}</span>
                      </button>
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-2xs font-bold text-stone-600 dark:text-stone-300 block mb-1">
                    {isEn ? 'Short notes' : 'Notas breves'}
                  </label>
                  <input
                    type="text"
                    value={editingItem.notes}
                    onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
                    placeholder={isEn ? 'e.g. With warm water' : 'ej. Con agua tibia'}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 font-medium focus:outline-hidden focus:ring-1 focus:ring-emerald-500 placeholder:text-stone-400"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-2.5 py-1 rounded-xl text-stone-600 dark:text-stone-300 text-xs font-semibold cursor-pointer"
                >
                  {isEn ? 'Cancel' : 'Cancelar'}
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white text-xs font-bold cursor-pointer shadow-3xs active:scale-95 flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Save' : 'Guardar'}</span>
                </button>
              </div>
            </form>
          )}

          {/* La ración por toma supone un número de comidas: avisar si el horario tiene otro */}
          {!isDemo && scheduledMeals !== result.mealsPerDay && (
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/80 rounded-xl p-3 text-xs print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <p className="text-amber-900 dark:text-amber-200 leading-snug font-medium">
                {isEn
                  ? `This schedule has ${scheduledMeals} ${scheduledMeals === 1 ? 'meal' : 'meals'}, but ${petName}’s portion is split into ${result.mealsPerDay} meals of ${mealPortionStr}.`
                  : `Este horario tiene ${scheduledMeals} ${scheduledMeals === 1 ? 'comida' : 'comidas'}, pero la ración de ${petName} se divide en ${result.mealsPerDay} de ${mealPortionStr}.`}
                {scheduledMeals > result.mealsPerDay && (isEn ? ' Remove the extra ones.' : ' Quita las que sobran.')}
              </p>
              {missingMeals.length > 0 && (
                <button
                  type="button"
                  onClick={() => setRoutines(prev => sortByTime([...prev, ...missingMeals]))}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 font-bold text-xs active:scale-95 transition-all cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Add missing meals' : 'Agregar las que faltan'}</span>
                </button>
              )}
            </div>
          )}

          {/* Banner de alerta de gramaje desactualizado */}
          {hasOutdatedFoodGrams && (
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/80 rounded-xl p-3 text-xs shadow-3xs animate-fade-in print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start sm:items-center gap-2">
                <span className="text-sm shrink-0">⚠️</span>
                <p className="text-amber-900 dark:text-amber-200 leading-snug font-medium text-2xs sm:text-xs">
                  {isEn ? (
                    <>Meal portions are outdated (calculated: <strong className="font-extrabold text-amber-950 dark:text-amber-100">{mealPortionStr}</strong> per meal).</>
                  ) : (
                    <>Comidas con gramaje desactualizado (calculado: <strong className="font-extrabold text-amber-950 dark:text-amber-100">{mealPortionStr}</strong> por toma).</>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handleUpdateAllFoodGrams}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-2xs shadow-3xs active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <Sparkles className="w-3 h-3" />
                <span>{isEn ? `Update to ${mealPortionStr}` : `Actualizar a ${mealPortionStr}`}</span>
              </button>
            </div>
          )}

          {/* Lista cronológica editorial con medallones visuales */}
          <div id="routine-schedule-events-box" className="divide-y divide-stone-900/8 dark:divide-white/10">
            {routines.map((item, index) => {
              const typeMeta: Record<RoutineItem['type'], { icon: string; badgeBg: string; timeClass: string }> = {
                food: {
                  icon: '🥣',
                  badgeBg: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/70 dark:border-emerald-800/60',
                  timeClass: 'bg-emerald-50/90 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300',
                },
                walk: {
                  icon: '🦮',
                  badgeBg: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200/70 dark:border-amber-800/60',
                  timeClass: 'bg-amber-50/90 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300',
                },
                water: {
                  icon: '💧',
                  badgeBg: 'bg-sky-50 dark:bg-sky-950/60 border-sky-200/70 dark:border-sky-800/60',
                  timeClass: 'bg-sky-50/90 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300',
                },
                care: {
                  icon: '✨',
                  badgeBg: 'bg-violet-50 dark:bg-violet-950/60 border-violet-200/70 dark:border-violet-800/60',
                  timeClass: 'bg-violet-50/90 dark:bg-violet-950/60 text-violet-800 dark:text-violet-300',
                },
              };
              const meta = typeMeta[item.type] || typeMeta.care;

              const isEditingThis = editingItem?.id === item.id;

              return (
                <div
                  key={item.id}
                  id={index === 0 ? "first-routine-event-card" : undefined}
                  className={`flex items-center justify-between py-3.5 px-2.5 -mx-2.5 rounded-xl transition-colors print:border-b print:border-stone-300 print:bg-white print:text-black print:p-2 print:mx-0 ${
                    isEditingThis
                      ? 'bg-emerald-50/60 dark:bg-emerald-950/30'
                      : 'hover:bg-stone-100/70 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 pr-2">
                    <span
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg shrink-0 print:w-7 print:h-7 print:text-base print:border-none print:bg-transparent ${meta.badgeBg}`}
                      aria-hidden="true"
                    >
                      {meta.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-2xs font-tabular font-extrabold px-2 py-0.5 rounded-md shrink-0 print:bg-transparent print:px-0 print:text-black ${meta.timeClass}`}>
                          {item.time}
                        </span>
                        <span className="text-sm font-bold text-stone-900 dark:text-stone-100 break-words">
                          {item.activity}
                        </span>
                      </div>
                      {item.notes && (
                        <p className="text-xs text-stone-500 dark:text-stone-400 break-words mt-0.5">
                          {item.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 print:hidden">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(item)}
                      title={isEn ? 'Edit habit' : 'Editar hábito'}
                      className="w-8 h-8 rounded-lg text-stone-400 hover:text-amber-700 dark:text-stone-400 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {confirmDeleteId === item.id ? (
                      <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/80 p-0.5 rounded-lg border border-rose-200 dark:border-rose-800 animate-in fade-in">
                        <button
                          type="button"
                          onClick={() => {
                            handleDelete(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-2xs font-bold cursor-pointer"
                        >
                          {isEn ? 'Yes' : 'Sí'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-0.5 bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-200 rounded text-2xs font-bold cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(null);
                          setConfirmDeleteId(item.id);
                        }}
                        title={isEn ? 'Delete habit' : 'Eliminar hábito'}
                        className="w-8 h-8 rounded-lg text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Consejo al pie de la lista */}
          <div className="pt-3 border-t border-stone-900/8 dark:border-white/10 flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 print:border-stone-400 print:text-black">
            <Heart className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 print:text-black" />
            <span className="leading-snug">
              {isEn
                ? 'Dogs and cats feel much calmer and more secure when their meal and walk times stay consistent.'
                : 'Los perros y gatos se sienten mucho más seguros y tranquilos cuando sus horarios de paseo y comida son estables.'}
            </span>
          </div>

        </div>

        {/* Columna Derecha: Guía Clínica Editorial (sin cajas pastel apiladas) */}
        <aside className="xl:col-span-5 xl:border-l xl:border-stone-900/10 dark:xl:border-white/10 xl:pl-7 divide-y divide-stone-900/8 dark:divide-white/10 print:hidden">

          {/* Cabecera del rail clínico */}
          <div className="flex items-center justify-between pb-4">
            <h4 className="font-heading font-black text-xs uppercase tracking-[0.12em] text-stone-700 dark:text-stone-200 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              {isEn ? 'Clinical Guide & Pacing' : 'Guía Clínica & Pautas'}
            </h4>
            <span className="text-2xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
              FEDIAF / NRC
            </span>
          </div>

          {/* Bloque 1: Dosificación & Hidratación (números abiertos con medallones) */}
          <div className="py-5 space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/60 flex items-center justify-center text-base shrink-0" aria-hidden="true">
                  🥣
                </span>
                <div className="min-w-0">
                  <span className="text-2xs font-mono font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 block">
                    {isEn ? 'Per Meal' : 'Por Toma'}
                  </span>
                  <div className="text-lg font-black text-stone-900 dark:text-stone-100 font-tabular leading-tight mt-0.5">
                    {mealPortionVal} <span className="text-xs font-semibold text-stone-400">{pUnit}</span>
                  </div>
                  <span className="text-2xs text-emerald-700 dark:text-emerald-400 font-semibold block">
                    {isEn ? `${result.mealsPerDay} meals/day` : `${result.mealsPerDay} tomas/día`}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200/70 dark:border-sky-800/60 flex items-center justify-center text-base shrink-0" aria-hidden="true">
                  💧
                </span>
                <div className="min-w-0">
                  <span className="text-2xs font-mono font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 block">
                    {isEn ? 'Water Goal' : 'Agua Diaria'}
                  </span>
                  <div className="text-lg font-black text-stone-900 dark:text-stone-100 font-tabular leading-tight mt-0.5">
                    {waterRange.text} <span className="text-xs font-semibold text-stone-400">{waterRange.unit}</span>
                  </div>
                  <span className="text-2xs text-sky-700 dark:text-sky-400 font-semibold flex items-center gap-0.5">
                    <Droplets className="w-3 h-3 shrink-0" />
                    {isEn ? '~1 fl oz/lb' : '50-60 ml/kg'}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              {isEn
                ? `Splitting daily food into ${result.mealsPerDay} meals prevents glucose spikes and reduces gut fermentation in ${petName}.`
                : `Dividir el alimento en ${result.mealsPerDay} tomas previene picos de glucosa y reduce la fermentación intestinal en ${petName}.`}
            </p>
          </div>

          {/* Bloque 2: Regla de Oro — Reposo Digestivo */}
          <div className="py-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200/70 dark:border-amber-800/60 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </span>
              <span className="font-heading font-bold text-sm text-stone-900 dark:text-stone-100">
                {isEn ? 'Golden Rule: Digestive Rest' : 'Regla de Oro: Reposo Digestivo'}
              </span>
            </div>

            <ul className="space-y-2 text-xs text-stone-600 dark:text-stone-300 leading-relaxed pl-1">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                <span>
                  {isEn ? (
                    <><strong className="text-stone-800 dark:text-stone-100">Pre-meal pause:</strong> Rest 30 min before feeding.</>
                  ) : (
                    <><strong className="text-stone-800 dark:text-stone-100">Sin ejercicio previo:</strong> Reposar 30 min antes de comer.</>
                  )}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                <span>
                  {isEn ? (
                    <><strong className="text-stone-800 dark:text-stone-100">Post-meal rest:</strong> Avoid jumping or running for 60-90 min to prevent gastric bloat (GDV).</>
                  ) : (
                    <><strong className="text-stone-800 dark:text-stone-100">Reposo posterior:</strong> Evitar saltos o carreras 60-90 min tras comer para prevenir dilatación gástrica.</>
                  )}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                <span>
                  {isEn ? (
                    <><strong className="text-stone-800 dark:text-stone-100">Gastric emptying:</strong> Dry kibble takes 8 to 10 hours to digest completely.</>
                  ) : (
                    <><strong className="text-stone-800 dark:text-stone-100">Vaciado fisiológico:</strong> El pienso seco tarda entre 8 y 10 horas en digerirse.</>
                  )}
                </span>
              </li>
            </ul>
          </div>

          {/* Bloque 3: Protocolo de Higiene & Manto */}
          <div className="pt-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200/70 dark:border-teal-800/60 flex items-center justify-center text-base shrink-0" aria-hidden="true">
                  🛁
                </span>
                <span className="font-heading font-bold text-sm text-stone-900 dark:text-stone-100">
                  {isEn ? 'Hygiene & Coat Protocol' : 'Higiene & Manto'}
                </span>
              </div>
              <span className="text-2xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300">
                {profile.type === 'dog' ? (isEn ? 'Canine' : 'Canino') : (isEn ? 'Feline' : 'Felino')}
              </span>
            </div>

            <ul className="space-y-2 text-xs text-stone-600 dark:text-stone-300 leading-relaxed pl-1">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 shrink-0" />
                <span>
                  {isEn ? (
                    <><strong className="text-stone-800 dark:text-stone-100">Regular brushing:</strong> 2 to 3 times/week to aerate skin and remove loose fur.</>
                  ) : (
                    <><strong className="text-stone-800 dark:text-stone-100">Cepillado regular:</strong> 2 a 3 veces/semana para oxigenar su piel.</>
                  )}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 shrink-0" />
                <span>
                  {isEn ? (
                    <><strong className="text-stone-800 dark:text-stone-100">Bath frequency:</strong> Every 3 to 5 weeks with pH-balanced pet shampoo.</>
                  ) : (
                    <><strong className="text-stone-800 dark:text-stone-100">Frecuencia de baño:</strong> Cada 3 a 5 semanas con shampoo específico.</>
                  )}
                </span>
              </li>
            </ul>

            <p className="text-2xs text-teal-700 dark:text-teal-400 font-medium pt-0.5">
              {isEn
                ? '💡 Link grooming days in Vaccines & Alerts for automatic reminders.'
                : '💡 Vincula los días de aseo en Vacunas & Alertas para recibir recordatorios.'}
            </p>
          </div>

        </aside>

      </div>
    </div>
  );
};