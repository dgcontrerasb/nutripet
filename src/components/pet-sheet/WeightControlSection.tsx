import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { Plus, Trash2, Scale } from 'lucide-react';
import { ProFeatureLock } from '../ProFeatureLock';
import { useLanguage } from '../../context/LanguageContext';
import { displayWeightValue, formatWeight, lbToKg, weightUnit, gToOz } from '../../utils/units';

export interface WeightLogItem {
  id: string;
  petId: string;
  date: string;
  weightKg: number;
  notes?: string;
}

interface WeightControlSectionProps {
  petName: string;
  targetPetId: string;
  targetPetWeightKg: number;
  effectiveIdealWeight: number;
  sortedWeightLogs: WeightLogItem[];
  isDemo: boolean;
  isProOrTrial: boolean;
  onAddWeightLog: (log: { date: string; weightKg: number; notes?: string }) => Promise<void>;
  onDeleteWeightLog: (id: string) => void | Promise<void>;
  onOpenSubscriptionModal: () => void;
}

export const WeightControlSection: React.FC<WeightControlSectionProps> = ({
  petName,
  targetPetId,
  targetPetWeightKg,
  effectiveIdealWeight,
  sortedWeightLogs,
  isDemo,
  isProOrTrial,
  onAddWeightLog,
  onDeleteWeightLog,
  onOpenSubscriptionModal,
}) => {
  const { lang, isEn } = useLanguage();
  const unit = weightUnit(lang);
  const locale = isEn ? 'en-US' : 'es-ES';

  const [weeklyLossRate, setWeeklyLossRate] = useState<0.8 | 1.0 | 1.5>(1.0);
  const [showAddWeightForm, setShowAddWeightForm] = useState<boolean>(false);
  const [newWeight, setNewWeight] = useState<number>(displayWeightValue(targetPetWeightKg || 13.5, lang));
  const [newDate, setNewDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [newNotes, setNewNotes] = useState<string>('');

  useEffect(() => {
    if (targetPetWeightKg) {
      setNewWeight(displayWeightValue(targetPetWeightKg, lang));
    }
  }, [targetPetId, targetPetWeightKg, lang]);

  const handleAddWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      window.dispatchEvent(new Event('nutripet_open_add_pet'));
      return;
    }
    if (!newWeight || newWeight <= 0) return;

    const weightKgToSave = isEn ? lbToKg(Number(newWeight)) : Number(newWeight);
    await onAddWeightLog({
      date: newDate,
      weightKg: weightKgToSave,
      notes: newNotes.trim() || undefined,
    });

    setShowAddWeightForm(false);
    setNewNotes('');
  };

  const currentWeight = targetPetWeightKg || sortedWeightLogs[sortedWeightLogs.length - 1].weightKg;
  const displayCurrentWeight = displayWeightValue(currentWeight, lang);
  const displayIdealWeight = displayWeightValue(effectiveIdealWeight, lang);
  const diffFromIdeal = Number((currentWeight - effectiveIdealWeight).toFixed(1));
  const absDiffFromIdeal = Number(Math.abs(diffFromIdeal).toFixed(1));
  const displayDiffFromIdeal = Number((displayCurrentWeight - displayIdealWeight).toFixed(1));
  const displayAbsDiffFromIdeal = Number(Math.abs(displayDiffFromIdeal).toFixed(1));

  // Cálculo matemático 100% en cliente para Simulador FEDIAF
  const weeklyKgChange = Number((currentWeight * (weeklyLossRate / 100)).toFixed(2));
  const weeklyGramsChange = Math.round(weeklyKgChange * 1000);
  const estimatedWeeks = absDiffFromIdeal > 0 && weeklyKgChange > 0
    ? Math.max(1, Math.ceil(absDiffFromIdeal / weeklyKgChange))
    : 0;

  const formatDisplayDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr + 'T12:00:00');
      if (isNaN(d.getTime())) return dateStr;
      const day = d.getDate();
      const month = d.toLocaleDateString(locale, { month: 'short' });
      const year = d.getFullYear();
      const cleanMonth = month.replace('.', '');
      const capitalizedMonth = cleanMonth.charAt(0).toUpperCase() + cleanMonth.slice(1);
      return isEn ? `${capitalizedMonth} ${day}, ${year}` : `${day} ${capitalizedMonth} ${year}`;
    } catch {
      return dateStr;
    }
  };

  const logsWithTrend = sortedWeightLogs.map((log, index) => {
    if (index === 0) {
      return {
        ...log,
        diff: null,
      };
    }
    const prevLog = sortedWeightLogs[index - 1];
    const diff = Number((displayWeightValue(log.weightKg, lang) - displayWeightValue(prevLog.weightKg, lang)).toFixed(1));
    return {
      ...log,
      diff,
    };
  });

  const chartData = sortedWeightLogs.map(l => ({
    date: l.date,
    displayDate: new Date(l.date + 'T12:00:00').toLocaleDateString(locale, { day: 'numeric', month: 'short' }),
    peso: displayWeightValue(l.weightKg, lang),
    ideal: displayIdealWeight,
    notes: l.notes,
  }));

  const allWeights = sortedWeightLogs.map(l => displayWeightValue(l.weightKg, lang));
  if (displayIdealWeight) allWeights.push(displayIdealWeight);
  const minWeight = Math.max(0, Math.floor(Math.min(...allWeights) - (isEn ? 2 : 1)));
  const maxWeight = Math.ceil(Math.max(...allWeights) + (isEn ? 3 : 1.5));

  return (
    <div className="bg-white dark:bg-[#1a231d] border border-stone-200 dark:border-stone-800 rounded-3xl p-4 sm:p-5 shadow-xs space-y-4">

      {/* Cabecera Estilizada */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 dark:border-stone-800 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-[#143826]/10 dark:bg-[#143826]/30 text-[#143826] dark:text-emerald-400 shrink-0">
            <Scale className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-editorial text-base sm:text-lg font-medium text-stone-900 dark:text-stone-100 leading-tight">
              {isEn ? 'Weight Control & Healthy Goal' : 'Control de Peso & Meta Saludable'}
            </h3>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              {isEn
                ? `Biometric tracking and guidance for ${petName}`
                : `Evolución biométrica y acompañamiento para ${petName}`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => isDemo ? window.dispatchEvent(new Event('nutripet_open_add_pet')) : setShowAddWeightForm(!showAddWeightForm)}
          className="bg-[#143826] hover:bg-[#1a4a32] text-white px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>
            {isDemo
              ? (isEn ? '+ Register my pet' : '+ Registrar mi mascota')
              : (isEn ? 'Log Weight' : 'Registrar Peso')}
          </span>
        </button>
      </div>

      {/* Formulario Desplegable para Nuevo Pesaje */}
      {showAddWeightForm && (
        <form onSubmit={handleAddWeight} className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <h4 className="font-heading font-extrabold text-xs text-emerald-950 dark:text-emerald-200 uppercase tracking-wider">
              {isEn ? `New Weight Entry for ${petName}` : `Nuevo Registro de Peso para ${petName}`}
            </h4>
            <button
              type="button"
              onClick={() => setShowAddWeightForm(false)}
              className="text-stone-400 hover:text-stone-700 text-xs font-bold cursor-pointer"
            >
              {isEn ? 'Cancel' : 'Cancelar'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div>
              <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                {isEn ? 'Weight in lb *' : 'Peso en kg *'}
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={newWeight}
                onChange={e => setNewWeight(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-1.5 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl font-bold text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                {isEn ? 'Weigh-in date *' : 'Fecha de pesaje *'}
              </label>
              <input
                type="date"
                required
                value={newDate}
                onChange={e => setNewDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl font-medium text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                {isEn ? 'Notes' : 'Observación'}
              </label>
              <input
                type="text"
                placeholder={isEn ? 'e.g., Monthly checkup...' : 'Ej. Control mensual...'}
                value={newNotes}
                onChange={e => setNewNotes(e.target.value)}
                className="w-full px-3 py-1.5 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl font-medium text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-2xs cursor-pointer"
            >
              {isEn ? 'Save Weight' : 'Guardar Peso'}
            </button>
          </div>
        </form>
      )}

      {/* Barra de Progreso Amigable y Visual: [Peso Actual] -> [Falta] -> [Meta Ideal] */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50/50 via-stone-50/40 to-amber-50/20 dark:from-emerald-950/25 dark:via-stone-900/40 dark:to-amber-950/15 border border-emerald-500/20 dark:border-emerald-800/40 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black text-stone-900 dark:text-stone-100">
              {isEn ? 'Path to Ideal Weight:' : 'Camino al Peso Ideal:'}
            </span>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold">
              <span className="px-2 py-0.5 rounded-md bg-white dark:bg-stone-850 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200">
                {isEn ? 'Current:' : 'Actual:'} <strong>{formatWeight(currentWeight, lang)}</strong>
              </span>
              <span className="text-stone-400">➔</span>
              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800">
                {displayDiffFromIdeal === 0
                  ? (isEn ? 'Goal reached' : 'Meta alcanzada')
                  : displayDiffFromIdeal > 0
                    ? (isEn ? `-${displayAbsDiffFromIdeal} ${unit} to go` : `Faltan -${displayAbsDiffFromIdeal} ${unit}`)
                    : (isEn ? `+${displayAbsDiffFromIdeal} ${unit} to go` : `Faltan +${displayAbsDiffFromIdeal} ${unit}`)}
              </span>
              <span className="text-stone-400">➔</span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800">
                {isEn ? 'Goal:' : 'Meta:'} <strong>{formatWeight(effectiveIdealWeight, lang)}</strong>
              </span>
            </div>
          </div>

          {/* Selector de Ritmo Simple: Gradual | Recomendado | Activo */}
          <div className="inline-flex items-center gap-1 bg-white dark:bg-stone-850 p-0.5 rounded-xl border border-stone-200 dark:border-stone-700 shadow-3xs self-start sm:self-center">
            <button
              type="button"
              onClick={() => setWeeklyLossRate(0.8)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                weeklyLossRate === 0.8
                  ? 'bg-[#143826] text-white shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {isEn ? 'Gradual' : 'Gradual'}
            </button>
            <button
              type="button"
              onClick={() => setWeeklyLossRate(1.0)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                weeklyLossRate === 1.0
                  ? 'bg-[#143826] text-white shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {isEn ? 'Recommended' : 'Recomendado'}
            </button>
            <button
              type="button"
              onClick={() => setWeeklyLossRate(1.5)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                weeklyLossRate === 1.5
                  ? 'bg-[#143826] text-white shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {isEn ? 'Active' : 'Activo'}
            </button>
          </div>
        </div>

        {/* Mensaje de Proyección Guiada */}
        <div className="pt-2 border-t border-emerald-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
          <p className="font-bold text-emerald-950 dark:text-emerald-200 leading-snug">
            {estimatedWeeks > 0 ? (
              isEn ? (
                <>
                  ⏱️ At this pace ({weeklyLossRate}%), optimal condition will be reached in approximately{' '}
                  <span className="text-emerald-700 dark:text-emerald-300 font-black underline decoration-emerald-500/40">
                    {estimatedWeeks} {estimatedWeeks === 1 ? 'week' : 'weeks'}
                  </span>{' '}
                  (~{gToOz(weeklyGramsChange)} oz per week).
                </>
              ) : (
                <>
                  ⏱️ A este ritmo ({weeklyLossRate}%), alcanzará su condición óptima en aproximadamente{' '}
                  <span className="text-emerald-700 dark:text-emerald-300 font-black underline decoration-emerald-500/40">
                    {estimatedWeeks} {estimatedWeeks === 1 ? 'semana' : 'semanas'}
                  </span>{' '}
                  (~{weeklyGramsChange} g por semana).
                </>
              )
            ) : (
              <span>
                {isEn
                  ? `✨ ${petName} is within a healthy, optimal weight range (${formatWeight(effectiveIdealWeight, lang)}).`
                  : `✨ ${petName} se encuentra en su rango de peso óptimo y saludable (${formatWeight(effectiveIdealWeight, lang)}).`}
              </span>
            )}
          </p>

          <p className="text-[10px] text-stone-500 dark:text-stone-400 italic">
            {isEn ? '⚖️ FEDIAF guideline estimate.' : '⚖️ Estimación orientativa FEDIAF.'}
          </p>
        </div>
      </div>

      {/* Gráfica Sparkline Esbelta y Compacta (~140px) */}
      {!isProOrTrial ? (
        <ProFeatureLock
          compact
          featureName={isEn ? 'Advanced Weight Tracking & Curve' : 'Evolución y Curva de Peso Avanzada'}
          description={
            isEn
              ? `Monitor ${petName}'s progress with interactive charts and weight trends vs. ideal target.`
              : `Monitorea el progreso de ${petName} con gráficas interactivas y tendencias de peso vs. meta ideal.`
          }
          benefits={
            isEn
              ? [
                  'Interactive weight vs. ideal goal chart',
                  'FEDIAF weekly metabolic simulator',
                  'Compact clinical history by date',
                ]
              : [
                  'Gráfica interactiva de peso vs. meta ideal',
                  'Simulador metabólico semanal FEDIAF',
                  'Historial clínico compacto por fecha',
                ]
          }
          onOpenSubscriptionModal={onOpenSubscriptionModal}
        />
      ) : (
        <div className="h-36 sm:h-38 w-full pt-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 6, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="weightColorTechSparkline" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b97d" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b97d" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis
                dataKey="displayDate"
                tick={{ fontSize: 9.5, fill: '#6b7280' }}
                axisLine={{ stroke: '#e5e7eb' }}
                tickLine={false}
              />
              <YAxis
                domain={[minWeight, maxWeight]}
                tick={{ fontSize: 9.5, fill: '#6b7280' }}
                axisLine={{ stroke: '#e5e7eb' }}
                tickLine={false}
                unit={unit}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-stone-900 text-white p-2 rounded-xl shadow-lg border border-stone-700 text-xs space-y-0.5">
                        <span className="font-extrabold text-stone-200 block border-b border-stone-700 pb-0.5 text-[11px]">
                          📅 {data.date}
                        </span>
                        <div className="flex justify-between gap-3 pt-0.5">
                          <span className="text-stone-400">{isEn ? 'Weight:' : 'Peso:'}</span>
                          <span className="font-bold text-emerald-400">{data.peso} {unit}</span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="text-stone-400">{isEn ? 'Goal:' : 'Meta:'}</span>
                          <span className="font-medium text-amber-300">{data.ideal} {unit}</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <ReferenceLine
                y={displayIdealWeight}
                stroke="#f59e0b"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: isEn ? `Goal: ${displayIdealWeight}${unit}` : `Meta: ${displayIdealWeight}${unit}`,
                  position: 'insideTopRight',
                  fill: '#d97706',
                  fontSize: 9.5,
                  fontWeight: 700,
                }}
              />
              <Area
                type="monotone"
                dataKey="peso"
                stroke="#0c9964"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#weightColorTechSparkline)"
                activeDot={{ r: 4, fill: '#097a50', stroke: '#ffffff', strokeWidth: 1.5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Historial de Pesajes en Filas Editoriales Compactas */}
      <div className="pt-2.5 border-t border-stone-900/8 dark:border-white/10 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
            {isEn ? `Weigh-In History (${sortedWeightLogs.length})` : `Historial de Pesajes (${sortedWeightLogs.length})`}
          </span>
        </div>

        <ul className="divide-y divide-stone-900/6 dark:divide-white/8">
          {logsWithTrend
            .slice()
            .reverse()
            .map((log, idx) => (
              <li
                key={log.id || idx}
                title={log.notes ? (isEn ? `Note: ${log.notes}` : `Nota: ${log.notes}`) : undefined}
                className="py-2 flex items-center justify-between gap-2 text-xs"
              >
                {/* Fecha + nota opcional */}
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-mono text-stone-600 dark:text-stone-300 font-medium block leading-tight">
                    {formatDisplayDate(log.date)}
                  </span>
                  {log.notes && (
                    <span className="text-[10px] text-stone-400 dark:text-stone-500 truncate italic block leading-snug">
                      {log.notes}
                    </span>
                  )}
                </div>

                {/* Peso + Tendencia + Eliminar */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-black text-stone-900 dark:text-stone-100 font-tabular min-w-[3.75rem] text-right">
                    {displayWeightValue(log.weightKg, lang)}{' '}
                    <span className="text-[11px] font-bold text-stone-400">{unit}</span>
                  </span>

                  <div className="w-[4.5rem] flex justify-end">
                    {log.diff === null ? (
                      <span className="text-[10px] font-medium text-stone-400 bg-stone-100/80 dark:bg-stone-800/70 px-1.5 py-0.5 rounded-md font-tabular">
                        {isEn ? 'Initial' : 'Inicial'}
                      </span>
                    ) : log.diff < 0 ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300 px-1.5 py-0.5 rounded-md font-tabular">
                        ↓ {Math.abs(log.diff)} {unit}
                      </span>
                    ) : log.diff > 0 ? (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md font-tabular ${
                          log.weightKg > effectiveIdealWeight
                            ? 'text-amber-700 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'text-stone-700 bg-stone-100 dark:bg-stone-800 dark:text-stone-300'
                        }`}
                      >
                        ↑ +{log.diff} {unit}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-stone-500 bg-stone-100 dark:bg-stone-800 px-1.5 py-0.5 rounded-md font-tabular">
                        {isEn ? '= Stable' : '= Estable'}
                      </span>
                    )}
                  </div>

                  {log.id && log.id !== 'init' && log.id !== 'profile-current' ? (
                    <button
                      type="button"
                      onClick={() => onDeleteWeightLog(log.id)}
                      title={isEn ? 'Delete weigh-in' : 'Eliminar pesaje'}
                      aria-label={isEn ? 'Delete weigh-in' : 'Eliminar pesaje'}
                      className="p-1 rounded-md text-stone-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="w-5.5" aria-hidden="true" />
                  )}
                </div>
              </li>
            ))}
        </ul>
      </div>

    </div>
  );
};
