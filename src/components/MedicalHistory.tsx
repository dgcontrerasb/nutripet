import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { displayWeightValue, formatWeight, lbToKg, weightUnit } from '../utils/units';
import { MedicalRecord, WeightLog } from '../types';
import { getSuggestedIdealWeight } from '../data';
import { DEMO_PET_PROFILE, DEMO_WEIGHT_LOGS, DEMO_MEDICAL_RECORDS, demoDate } from '../data/demoPet';
import { isGrowingPet } from '../utils/petAge';
import { FoodPicture } from './FoodPicture';
import { PageSheet } from './PageSheet';
import { getLocalDateString } from './reminders/reminderUtils';
import { WeightChart } from './salud/WeightChart';
import { askForPet, BTN, CARD, CARD_TAP, DeleteButton, Dialog, Field, H2, INPUT, LIST, Segmented } from './salud/ui';
import { useHistory } from './salud/useHistory';

type RecordType = MedicalRecord['type'];

const RECORD_TYPES: Array<{ id: RecordType; picture: string; one: [string, string]; many: [string, string] }> = [
  { id: 'consultation', picture: 'estetoscopio', one: ['Consulta', 'Vet visit'], many: ['Consultas', 'Visits'] },
  { id: 'exam', picture: 'examen', one: ['Examen', 'Lab exam'], many: ['Exámenes', 'Lab exams'] },
  { id: 'prescription', picture: 'pastillas', one: ['Fórmula médica', 'Prescription'], many: ['Fórmulas', 'Prescriptions'] },
  { id: 'treatment', picture: 'venda', one: ['Tratamiento', 'Treatment'], many: ['Tratamientos', 'Treatments'] },
  { id: 'xray', picture: 'radiografia', one: ['Radiografía o ecografía', 'X-ray or ultrasound'], many: ['Radiografías', 'X-rays'] },
  { id: 'surgery', picture: 'cirugia', one: ['Cirugía', 'Surgery'], many: ['Cirugías', 'Surgeries'] }
];
const typeOf = (id: RecordType) => RECORD_TYPES.find(t => t.id === id) ?? RECORD_TYPES[0];
const FIRST_WEIGHTS = 6;
const FIRST_RECORDS = 8;

export const MedicalHistory: React.FC = () => {
  const { activePet, medicalRecords, weightLogs, addMedicalRecord, deleteMedicalRecord, addWeightLog, deleteWeightLog } = usePets();
  const { lang, isEn } = useLanguage();
  const pet = activePet || DEMO_PET_PROFILE;
  const isDemo = !activePet;
  const wUnit = weightUnit(lang);

  const demoMedicalRecordsEn: MedicalRecord[] = [
    {
      id: 'demo-m1',
      petId: pet.id,
      date: demoDate(-26),
      type: 'consultation',
      title: 'Preventive Checkup & Vaccine Booster',
      veterinarian: 'Dr. Camila Morales (VetCare Clinic)',
      diagnosis: 'Excellent overall condition. Annual DHPPi+L booster administered with no reactions.',
      notes: 'Weight at 30.4 lb (healthy reduction). Continue daily nutrition plan of 6.3 oz/day.'
    },
    {
      id: 'demo-m2',
      petId: pet.id,
      date: demoDate(-61),
      type: 'treatment',
      title: 'Preventive Ear Care Check',
      veterinarian: 'Dr. Camila Morales (VetCare Clinic)',
      diagnosis: 'Mild erythema in right ear canal with no purulent discharge.',
      notes: 'Cleaned with drying otic solution. Recommendation: dry ears thoroughly after every bath.'
    },
    {
      id: 'demo-m3',
      petId: pet.id,
      date: demoDate(-113),
      type: 'exam',
      title: 'Annual Blood Chemistry & Fecal Panel',
      veterinarian: 'VetCare Clinical Lab',
      diagnosis: 'Fecal exam negative for parasites. Normal glucose and kidney function.',
      notes: 'Lipids slightly at upper limit due to prior overweight status.'
    }
  ];

  const demoWeightLogsEn: WeightLog[] = [
    { id: 'demo-w1', petId: pet.id, date: demoDate(-92), weightKg: 14.8, notes: 'Initial weigh-in. Overweight (+6.2 lb over ideal goal).' },
    { id: 'demo-w2', petId: pet.id, date: demoDate(-66), weightKg: 14.2, notes: 'Ration adjusted to 6.3 oz/day. Steady healthy reduction.' },
    { id: 'demo-w3', petId: pet.id, date: demoDate(-39), weightKg: 13.8, notes: 'Good digestive response and higher vitality on walks.' },
    { id: 'demo-w4', petId: pet.id, date: demoDate(-9), weightKg: 13.5, notes: 'Current weigh-in. Just 3.3 lb from optimal weight goal.' }
  ];

  const effectiveMedicalRecords = isDemo ? (isEn ? demoMedicalRecordsEn : DEMO_MEDICAL_RECORDS) : medicalRecords;
  const effectiveWeightLogs = isDemo ? (isEn ? demoWeightLogsEn : DEMO_WEIGHT_LOGS) : weightLogs;

  const [activeSubTab, setActiveSubTab] = useState<'records' | 'weights'>('records');
  const [filterType, setFilterType] = useState<'all' | RecordType>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const L = isEn ? 1 : 0;
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showWeightModal, setShowWeightModal] = useState<boolean>(false);
  // Form states
  const [recordForm, setRecordForm] = useState<{
    date: string;
    type: MedicalRecord['type'];
    title: string;
    veterinarian: string;
    diagnosis: string;
    notes: string;
  }>({
    date: getLocalDateString(),
    type: 'consultation',
    title: '',
    veterinarian: pet?.veterinarian || '',
    diagnosis: '',
    notes: ''
  });

  /** El peso se guarda como texto mientras se escribe, para aceptar "13," a medias. */
  const [weightForm, setWeightForm] = useState({ date: '', weight: '', notes: '' });

  const handleOpenWeight = () => {
    if (isDemo) {
      askForPet();
      return;
    }
    setWeightForm({ date: getLocalDateString(), weight: '', notes: '' });
    setShowWeightModal(true);
  };

  // Sincronización inteligente al abrir el modal con el tipo activo
  const handleOpenAddModal = (customType?: MedicalRecord['type']) => {
    if (isDemo) {
      askForPet();
      return;
    }
    const targetType: MedicalRecord['type'] = customType || (filterType !== 'all' ? filterType : 'consultation');
    setRecordForm({
      date: getLocalDateString(),
      type: targetType,
      title: '',
      veterinarian: pet?.veterinarian || '',
      diagnosis: '',
      notes: ''
    });
    setShowAddModal(true);
  };

  const filteredRecords = effectiveMedicalRecords.filter(r => {
    if (filterType === 'all') return true;
    return r.type === filterType;
  });

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      askForPet();
      return;
    }
    if (!recordForm.title.trim()) return;

    await addMedicalRecord({
      date: recordForm.date,
      type: recordForm.type,
      title: recordForm.title.trim(),
      veterinarian: recordForm.veterinarian.trim() || undefined,
      diagnosis: recordForm.diagnosis.trim() || undefined,
      notes: recordForm.notes.trim() || undefined
    });

    setShowAddModal(false);
    setRecordForm({
      date: getLocalDateString(),
      type: 'consultation',
      title: '',
      veterinarian: pet?.veterinarian || '',
      diagnosis: '',
      notes: ''
    });
  };

  const handleCreateWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      askForPet();
      return;
    }
    const value = parseFloat(weightForm.weight.replace(',', '.'));
    if (!(value > 0)) return;

    await addWeightLog({
      date: weightForm.date,
      weightKg: isEn ? lbToKg(value) : value,
      notes: weightForm.notes.trim() || undefined
    });

    setShowWeightModal(false);
  };

  const formatDisplayDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return dateStr;
    return new Date(y, m - 1, d).toLocaleDateString(isEn ? 'en-US' : 'es-ES', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const records = [...filteredRecords].sort((a, b) => b.date.localeCompare(a.date));
  const usedTypes = RECORD_TYPES.filter(t => effectiveMedicalRecords.some(r => r.type === t.id));
  const chips: Array<['all' | RecordType, string, number]> = [
    ['all', isEn ? 'All' : 'Todos', effectiveMedicalRecords.length],
    ...usedTypes.map((t): [RecordType, string, number] => [t.id, t.many[L], effectiveMedicalRecords.filter(r => r.type === t.id).length])
  ];

  const weights = [...effectiveWeightLogs].sort((a, b) => a.date.localeCompare(b.date));
  const targetKg = isGrowingPet(pet) ? null : pet.idealWeightKg || getSuggestedIdealWeight(pet) || null;
  const recentFirst = weights.map((log, i) => ({ log, prev: weights[i - 1] })).reverse();
  const weightHistory = useHistory({ items: recentFirst, dateOf: ({ log }) => log.date, first: FIRST_WEIGHTS, isEn });
  const recordHistory = useHistory({ items: records, dateOf: record => record.date, first: FIRST_RECORDS, isEn });
  const addLabel = isDemo ? (isEn ? 'Add my pet' : 'Registrar mi mascota') : null;

  return (
    <>
      <PageSheet
        raised
        title={isEn ? `${pet.name}’s records` : `Expediente de ${pet.name}`}
        subtitle={isDemo ? (isEn ? 'Example with a sample pet' : 'Ejemplo con una mascota de muestra') : (isEn ? 'Vet visits, exams and weight in one place' : 'Consultas, exámenes y peso en un solo lugar')}
        band={
          <Segmented
            id="medical-subtabs-cockpit"
            value={activeSubTab}
            onChange={setActiveSubTab}
            label={isEn ? 'Sections' : 'Secciones'}
            options={[['records', isEn ? 'Vet visits' : 'Consultas'], ['weights', isEn ? 'Weight' : 'Peso']]}
          />
        }
      >
        {activeSubTab === 'records' && (
          <div className="mx-auto max-w-4xl space-y-5">
            {effectiveMedicalRecords.length > 0 && (
              <button type="button" onClick={() => handleOpenAddModal()} className={`${BTN} min-h-14! w-full`}>
                {addLabel ?? (isEn ? 'Add a record' : 'Agregar registro')}
              </button>
            )}
            {usedTypes.length > 1 && (
              <div className="flex flex-wrap gap-2" role="group" aria-label={isEn ? 'Filter' : 'Filtrar'}>
                {chips.map(([id, label, count]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={filterType === id}
                    onClick={() => setFilterType(id)}
                    className={`min-h-11 rounded-full border px-4 text-sm font-bold cursor-pointer ${
                      filterType === id
                        ? 'border-stone-900 dark:border-stone-100 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                        : 'border-stone-300 dark:border-stone-600 text-stone-800 dark:text-stone-200'
                    }`}
                  >
                    {label} {count}
                  </button>
                ))}
              </div>
            )}

            {records.length === 0 ? (
              filterType === 'all' ? (
                <div>
                  <h2 className={H2}>{isEn ? 'What do you want to save?' : '¿Qué quieres guardar?'}</h2>
                  <p className="mt-1 text-base leading-relaxed text-stone-600 dark:text-stone-400">
                    {isEn
                      ? `Keep ${pet.name}’s vet visits, surgeries, diagnoses, and prescriptions organized in one place.`
                      : `Lleva el historial de consultas, cirugías, diagnósticos y fórmulas médicas de ${pet.name} en un solo lugar.`}
                  </p>
                  <div className="mt-5 grid grid-cols-3 gap-2.5 lg:grid-cols-6">
                    {RECORD_TYPES.map(t => (
                      <button key={t.id} type="button" onClick={() => handleOpenAddModal(t.id)} className={`${CARD_TAP} flex min-w-0 flex-col items-center px-1 pt-3 pb-3.5 text-center`}>
                        <FoodPicture foodId={t.picture} className="h-[4.5rem] w-[4.5rem] sm:h-24 sm:w-24" />
                        <span className="mt-1 text-sm font-bold leading-tight text-stone-900 dark:text-stone-100">{t.one[L]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-base text-stone-600 dark:text-stone-400">{isEn ? 'Nothing saved here.' : 'No hay nada guardado aquí.'}</p>
              )
            ) : (
              <>
                {recordHistory.yearFilter}
              <ul className="space-y-3">
                {recordHistory.shown.map(record => {
                  const type = typeOf(record.type);
                  const open = openId === record.id;
                  const more = Boolean(record.veterinarian || record.diagnosis || record.notes || !isDemo);
                  return (
                    <li key={record.id} className={`${CARD} p-3 sm:p-4`}>
                      <button
                        type="button"
                        onClick={() => setOpenId(open ? null : record.id)}
                        aria-expanded={open}
                        disabled={!more}
                        className="flex w-full items-center gap-3 text-left cursor-pointer sm:gap-5"
                      >
                        <FoodPicture foodId={type.picture} className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm text-stone-600 dark:text-stone-400">{type.one[L]} · <span className="whitespace-nowrap">{formatDisplayDate(record.date)}</span></span>
                          <span className="block font-heading text-lg font-extrabold leading-snug text-stone-900 dark:text-stone-100 break-words">{record.title}</span>
                          {!open && record.diagnosis && <span className="mt-0.5 line-clamp-2 text-sm leading-snug text-stone-600 dark:text-stone-400 break-words">{record.diagnosis}</span>}
                        </span>
                        {more && <ChevronDown className={`h-5 w-5 shrink-0 text-stone-500 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />}
                      </button>
                      {open && (
                        <div className="mt-2 space-y-3 text-base leading-relaxed text-stone-700 dark:text-stone-300 break-words sm:pl-[6.25rem]">
                          {([
                            [isEn ? 'Veterinarian' : 'Veterinario', record.veterinarian],
                            [isEn ? 'Diagnosis' : 'Diagnóstico', record.diagnosis],
                            [isEn ? 'Treatment and notes' : 'Tratamiento y notas', record.notes]
                          ] as const).map(([label, value]) => value && (
                            <p key={label} className="whitespace-pre-line"><strong className="block text-sm text-stone-900 dark:text-stone-100">{label}</strong>{value}</p>
                          ))}
                          {!isDemo && <DeleteButton isEn={isEn} onDelete={() => { deleteMedicalRecord(record.id); setOpenId(null); }} />}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
                {recordHistory.more}
              </>
            )}
          </div>
        )}

        {activeSubTab === 'weights' && (
          <div className="grid gap-9 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-14">
            <div className={`${CARD} space-y-5 self-start p-4 sm:p-6`}>
              <div className="flex items-center gap-4">
                <FoodPicture foodId="balanza" className="h-[5.5rem] w-[5.5rem] shrink-0 sm:h-28 sm:w-28" />
                <div className="min-w-0">
                  <p className="text-sm text-stone-600 dark:text-stone-400">{isEn ? 'Weighs today' : 'Pesa hoy'}</p>
                  <p className="font-heading text-4xl font-extrabold leading-none text-stone-900 dark:text-stone-100">{formatWeight(pet.weightKg, lang)}</p>
                  <p className="mt-2 text-sm text-stone-700 dark:text-stone-300">
                    {targetKg !== null ? `${isEn ? 'Goal' : 'Meta'}: ${formatWeight(targetKg, lang)}` : (isEn ? 'Still growing' : 'Está creciendo')}
                  </p>
                </div>
              </div>
              {weights.length > 1 ? (
                <WeightChart logs={weights} targetKg={targetKg} toDisplay={kg => displayWeightValue(kg, lang)} unit={wUnit} isEn={isEn} formatDate={formatDisplayDate} />
              ) : (
                <p className="text-base leading-relaxed text-stone-600 dark:text-stone-400">
                  {weights.length === 1
                    ? (isEn ? 'With one more weigh-in you will see the line here.' : 'Con un pesaje más verás aquí la línea.')
                    : (isEn ? 'Save two weigh-ins and you will see how the weight changes.' : 'Guarda dos pesajes y verás aquí cómo cambia su peso.')}
                </p>
              )}
              <button type="button" onClick={handleOpenWeight} className={`${BTN} min-h-14! w-full`}>{addLabel ?? (isEn ? 'Log weight' : 'Anotar peso')}</button>
            </div>

            {recentFirst.length > 0 && (
              <section>
                <div className="flex items-center justify-between gap-3">
                  <h2 className={H2}>{isEn ? 'Weigh-ins' : 'Pesajes'}</h2>
                  {weightHistory.yearFilter}
                </div>
                <ul className={`mt-3 px-4 py-1 ${CARD} ${LIST}`}>
                  {weightHistory.shown.map(({ log, prev }) => {
                    const diff = prev ? Number((displayWeightValue(log.weightKg, lang) - displayWeightValue(prev.weightKg, lang)).toFixed(2)) : null;
                    return (
                      <li key={log.id}>
                        <button
                          type="button"
                          onClick={() => setOpenId(openId === log.id ? null : log.id)}
                          aria-expanded={openId === log.id}
                          disabled={isDemo}
                          className="flex min-h-14 w-full items-center gap-3 py-2 text-left cursor-pointer disabled:cursor-default"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block text-base text-stone-800 dark:text-stone-200">{formatDisplayDate(log.date)}</span>
                            {log.notes && <span className="block text-sm leading-snug text-stone-600 dark:text-stone-400 break-words">{log.notes}</span>}
                          </span>
                          <span className="shrink-0 text-right">
                            <strong className="block font-heading text-lg font-extrabold leading-tight text-stone-900 dark:text-stone-100">{formatWeight(log.weightKg, lang)}</strong>
                            <span className="block text-sm text-stone-600 dark:text-stone-400">
                              {diff === null ? (isEn ? 'first' : 'primero') : diff === 0 ? (isEn ? 'no change' : 'sin cambio') : `${diff > 0 ? '+' : '−'}${Math.abs(diff)} ${wUnit}`}
                            </span>
                          </span>
                          {!isDemo && <ChevronDown className={`h-5 w-5 shrink-0 text-stone-500 transition-transform ${openId === log.id ? 'rotate-180' : ''}`} aria-hidden="true" />}
                        </button>
                        {openId === log.id && !isDemo && <div className="pb-2 text-right"><DeleteButton isEn={isEn} onDelete={() => deleteWeightLog(log.id)} /></div>}
                      </li>
                    );
                  })}
                </ul>
                {weightHistory.more}
              </section>
            )}
          </div>
        )}
      </PageSheet>

      {showAddModal && (
        <Dialog
          title={isEn ? 'Add a record' : 'Agregar registro'}
          subtitle={isEn ? `For ${pet.name}` : `Para ${pet.name}`}
          onClose={() => setShowAddModal(false)}
          isEn={isEn}
          onSubmit={handleCreateRecord}
          footer={<button type="submit" className={BTN}>{isEn ? 'Save' : 'Guardar'}</button>}
        >
          <Field label={isEn ? 'What is it?' : '¿Qué es?'}>
            <select value={recordForm.type} onChange={e => setRecordForm({ ...recordForm, type: e.target.value as RecordType })} className={INPUT}>
              {RECORD_TYPES.map(t => <option key={t.id} value={t.id}>{t.one[L]}</option>)}
            </select>
          </Field>
          <Field label={isEn ? 'Reason' : 'Motivo'}>
            <input
              type="text"
              required
              value={recordForm.title}
              onChange={e => setRecordForm({ ...recordForm, title: e.target.value })}
              placeholder={isEn ? 'e.g. Yearly checkup' : 'Ej. Control anual'}
              className={INPUT}
            />
          </Field>
          <Field label={isEn ? 'Date' : 'Fecha'}>
            <input type="date" required value={recordForm.date} onChange={e => setRecordForm({ ...recordForm, date: e.target.value })} className={INPUT} />
          </Field>
          <Field label={isEn ? 'Vet or clinic (optional)' : 'Veterinario o clínica (opcional)'}>
            <input type="text" value={recordForm.veterinarian} onChange={e => setRecordForm({ ...recordForm, veterinarian: e.target.value })} className={INPUT} />
          </Field>
          <Field label={isEn ? 'Diagnosis or result (optional)' : 'Diagnóstico o resultado (opcional)'}>
            <input type="text" value={recordForm.diagnosis} onChange={e => setRecordForm({ ...recordForm, diagnosis: e.target.value })} className={INPUT} />
          </Field>
          <Field label={isEn ? 'Treatment and notes (optional)' : 'Tratamiento y notas (opcional)'}>
            <textarea
              rows={3}
              value={recordForm.notes}
              onChange={e => setRecordForm({ ...recordForm, notes: e.target.value })}
              placeholder={isEn ? 'Medicines, dose, how long, special care' : 'Medicamentos, dosis, cuántos días, cuidados'}
              className={`${INPUT} py-3 leading-relaxed`}
            />
          </Field>
        </Dialog>
      )}

      {showWeightModal && (
        <Dialog
          title={isEn ? `How much does ${pet.name} weigh?` : `¿Cuánto pesa ${pet.name}?`}
          onClose={() => setShowWeightModal(false)}
          isEn={isEn}
          onSubmit={handleCreateWeight}
          footer={<button type="submit" className={BTN}>{isEn ? 'Save' : 'Guardar'}</button>}
        >
          <Field label={isEn ? 'Weight in pounds (lb)' : 'Peso en kilos (kg)'}>
            <input
              type="text"
              inputMode="decimal"
              required
              pattern="[0-9]{1,3}([.,][0-9]{1,2})?"
              title={isEn ? 'A number, e.g. 28.5' : 'Un número, por ejemplo 12,5'}
              value={weightForm.weight}
              onChange={e => setWeightForm({ ...weightForm, weight: e.target.value })}
              placeholder={String(displayWeightValue(pet.weightKg, lang))}
              className={`${INPUT} text-2xl! font-extrabold`}
            />
          </Field>
          <Field label={isEn ? 'Date' : 'Fecha'}>
            <input type="date" required max={getLocalDateString()} value={weightForm.date} onChange={e => setWeightForm({ ...weightForm, date: e.target.value })} className={INPUT} />
          </Field>
          <Field label={isEn ? 'Note (optional)' : 'Nota (opcional)'}>
            <input
              type="text"
              value={weightForm.notes}
              onChange={e => setWeightForm({ ...weightForm, notes: e.target.value })}
              placeholder={isEn ? 'e.g. At the vet' : 'Ej. En la veterinaria'}
              className={INPUT}
            />
          </Field>
        </Dialog>
      )}
    </>
  );
};
