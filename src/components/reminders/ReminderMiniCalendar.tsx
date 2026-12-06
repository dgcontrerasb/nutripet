import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Reminder } from '../../types';
import { getLocalDateString, getReminderThemeBadge } from './reminderUtils';

interface ReminderMiniCalendarProps {
  remindersByDate: Record<string, Reminder[]>;
  todayStr: string;
  isEn: boolean;
  formatDisplayDate: (dateStr: string) => string;
  onOpenAddModalWithDate: (dateStr: string) => void;
  onSendWhatsApp: (rem: Reminder) => void;
}

export const ReminderMiniCalendar: React.FC<ReminderMiniCalendarProps> = ({
  remindersByDate,
  todayStr,
  isEn,
  formatDisplayDate,
  onOpenAddModalWithDate,
  onSendWhatsApp
}) => {
  const [miniCalDate, setMiniCalDate] = useState<Date>(new Date());
  const [selectedMiniDateStr, setSelectedMiniDateStr] = useState<string>(() => getLocalDateString());

  const calYear = miniCalDate.getFullYear();
  const calMonth = miniCalDate.getMonth();
  const monthNames = isEn
    ? [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ]
    : [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
      ];
  const daysOfWeekShort = isEn
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const daysInCalMonth = new Date(calYear, calMonth + 1, 0).getDate();
  let firstDayOfCalMonth = new Date(calYear, calMonth, 1).getDay();
  firstDayOfCalMonth = firstDayOfCalMonth === 0 ? 6 : firstDayOfCalMonth - 1;
  const selectedMiniDateEvents = remindersByDate[selectedMiniDateStr] || [];

  return (
    <div className="hidden lg:block lg:col-span-5 space-y-4">
      <div className="bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 rounded-2xl p-4 shadow-2xs space-y-3.5">
        <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-2.5">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-wider text-stone-400 uppercase block">
              {isEn ? 'MONTHLY RADAR' : 'RADAR MENSUAL'}
            </span>
            <h4 className="font-heading font-extrabold text-sm text-stone-900 dark:text-stone-100">
              {monthNames[calMonth]} {calYear}
            </h4>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setMiniCalDate(new Date(now.getFullYear(), now.getMonth(), 1));
                setSelectedMiniDateStr(todayStr);
              }}
              className="px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-700 dark:text-stone-300 font-bold text-[11px] transition-colors cursor-pointer"
            >
              {isEn ? 'Today' : 'Hoy'}
            </button>
            <button
              type="button"
              onClick={() => setMiniCalDate(new Date(calYear, calMonth - 1, 1))}
              className="p-1.5 rounded-lg bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 text-stone-600 dark:text-stone-300 border border-stone-200/80 dark:border-stone-700 cursor-pointer"
              aria-label={isEn ? 'Previous month' : 'Mes anterior'}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setMiniCalDate(new Date(calYear, calMonth + 1, 1))}
              className="p-1.5 rounded-lg bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 text-stone-600 dark:text-stone-300 border border-stone-200/80 dark:border-stone-700 cursor-pointer"
              aria-label={isEn ? 'Next month' : 'Mes siguiente'}
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Cuadrícula de Bajo Perfil (36-40px por celda) */}
        <div className="space-y-1">
          <div className="grid grid-cols-7 gap-1 text-center">
            {daysOfWeekShort.map(d => (
              <div key={d} className="py-1 text-[10px] font-mono font-bold text-stone-400 uppercase">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayOfCalMonth }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="h-9 sm:h-10 rounded-xl bg-stone-50/50 dark:bg-stone-800/20 border border-dashed border-stone-100 dark:border-stone-800/40"
              />
            ))}

            {Array.from({ length: daysInCalMonth }).map((_, i) => {
              const dayNum = i + 1;
              const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedMiniDateStr;
              const dayEvents = remindersByDate[dateStr] || [];

              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setSelectedMiniDateStr(dateStr)}
                  className={`h-9 sm:h-10 rounded-xl border transition-all cursor-pointer flex flex-col items-center justify-center relative ${
                    isSelected
                      ? 'bg-[#143826] text-white border-[#143826] shadow-2xs font-extrabold'
                      : isToday
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border-emerald-400 font-extrabold'
                      : dayEvents.length > 0
                      ? 'bg-stone-50 dark:bg-stone-800/70 text-stone-900 dark:text-stone-100 border-stone-200 dark:border-stone-700 font-bold hover:border-emerald-400'
                      : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-100 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-800/50 font-medium'
                  }`}
                >
                  <span className="text-xs leading-none">{dayNum}</span>

                  {dayEvents.length > 0 && (
                    <div className="flex items-center gap-0.5 mt-1">
                      {dayEvents.slice(0, 3).map((ev, idx) => {
                        const b = getReminderThemeBadge(ev, isEn);
                        return (
                          <span
                            key={idx}
                            className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-amber-300' : b.dot}`}
                          />
                        );
                      })}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Resumen del día seleccionado en el Mini-Calendario */}
        <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200/80 dark:border-stone-800 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono font-bold text-stone-500 dark:text-stone-400 uppercase">
              {isEn
                ? `📅 Day: ${formatDisplayDate(selectedMiniDateStr)} (${selectedMiniDateEvents.length} event${selectedMiniDateEvents.length === 1 ? '' : 's'})`
                : `📅 Día: ${formatDisplayDate(selectedMiniDateStr)} (${selectedMiniDateEvents.length} evento${selectedMiniDateEvents.length === 1 ? '' : 's'})`}
            </span>
            <button
              type="button"
              onClick={() => onOpenAddModalWithDate(selectedMiniDateStr)}
              className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> {isEn ? 'Schedule here' : 'Agendar aquí'}
            </button>
          </div>

          {selectedMiniDateEvents.length > 0 && (
            <div className="space-y-1.5">
              {selectedMiniDateEvents.map(ev => (
                <div key={`mini-${ev.id}`} className="flex items-center justify-between gap-2 text-xs bg-white dark:bg-stone-900 px-2.5 py-1.5 rounded-lg border border-stone-200/80 dark:border-stone-700">
                  <span className={`font-bold truncate ${ev.completed ? 'line-through text-stone-400' : 'text-stone-800 dark:text-stone-200'}`}>
                    {ev.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSendWhatsApp(ev)}
                    className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline shrink-0 cursor-pointer"
                  >
                    WhatsApp
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
