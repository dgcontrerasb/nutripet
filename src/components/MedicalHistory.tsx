import React, { useState, useEffect, useRef, useCallback } from 'react';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { displayWeightValue, formatWeight, lbToKg, weightUnit } from '../utils/units';
import {
  Plus,
  Trash2,
  FileText,
  Stethoscope,
  Scissors,
  Pill,
  Activity,
  Eye,
  Scale,
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { MedicalRecord, WeightLog } from '../types';
import { DEMO_PET_PROFILE, DEMO_WEIGHT_LOGS, DEMO_MEDICAL_RECORDS, demoDate } from '../data/demoPet';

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
  const [filterType, setFilterType] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showWeightModal, setShowWeightModal] = useState<boolean>(false);
  const [confirmDeleteRecordId, setConfirmDeleteRecordId] = useState<string | null>(null);
  const [confirmDeleteWeightId, setConfirmDeleteWeightId] = useState<string | null>(null);

  // Estados para scroll y flechas de navegación del carrusel de filtros
  const filterScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  const checkFilterScroll = useCallback(() => {
    const el = filterScrollRef.current;
    if (el) {
      const overflow = el.scrollWidth > el.clientWidth + 4;
      setHasOverflow(overflow);
      setCanScrollLeft(overflow && el.scrollLeft > 4);
      setCanScrollRight(overflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(checkFilterScroll, 60);
    window.addEventListener('resize', checkFilterScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkFilterScroll);
    };
  }, [checkFilterScroll, effectiveMedicalRecords.length]);

  const scrollFilters = (direction: 'left' | 'right') => {
    const el = filterScrollRef.current;
    if (el) {
      const scrollAmount = 240;
      el.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
      setTimeout(checkFilterScroll, 320);
    }
  };

  // Form states
  const [recordForm, setRecordForm] = useState<{
    date: string;
    type: MedicalRecord['type'];
    title: string;
    veterinarian: string;
    diagnosis: string;
    notes: string;
  }>({
    date: new Date().toISOString().split('T')[0],
    type: 'consultation',
    title: '',
    veterinarian: pet?.veterinarian || '',
    diagnosis: '',
    notes: ''
  });

  const [weightForm, setWeightForm] = useState<{
    date: string;
    weightKg: number;
    notes: string;
  }>({
    date: new Date().toISOString().split('T')[0],
    weightKg: pet?.weightKg || 0,
    notes: ''
  });

  // Sincronización inteligente al abrir el modal con el tipo activo
  const handleOpenAddModal = (customType?: MedicalRecord['type']) => {
    if (isDemo) {
      window.dispatchEvent(new Event('nutripet_open_add_pet'));
      return;
    }
    const targetType: MedicalRecord['type'] = customType || (filterType !== 'all' ? (filterType as MedicalRecord['type']) : 'consultation');
    setRecordForm({
      date: new Date().toISOString().split('T')[0],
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
      window.dispatchEvent(new Event('nutripet_open_add_pet'));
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
      date: new Date().toISOString().split('T')[0],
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
      window.dispatchEvent(new Event('nutripet_open_add_pet'));
      return;
    }
    if (!weightForm.weightKg || weightForm.weightKg <= 0) return;

    await addWeightLog({
      date: weightForm.date,
      weightKg: weightForm.weightKg,
      notes: weightForm.notes.trim() || undefined
    });

    setShowWeightModal(false);
  };

  const formatDisplayDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr + 'T12:00:00');
      if (isNaN(d.getTime())) return dateStr;
      const day = d.getDate();
      const month = d.toLocaleDateString(isEn ? 'en-US' : 'es-ES', { month: 'short' });
      const year = d.getFullYear();
      const cleanMonth = month.replace('.', '');
      const capitalizedMonth = cleanMonth.charAt(0).toUpperCase() + cleanMonth.slice(1);
      return isEn ? `${capitalizedMonth} ${day}, ${year}` : `${day} ${capitalizedMonth} ${year}`;
    } catch {
      return dateStr;
    }
  };

  const getTypeBadge = (type: MedicalRecord['type']) => {
    switch (type) {
      case 'consultation':
        return {
          label: isEn ? 'Vet Visit' : 'Consulta Médica',
          icon: <Stethoscope className="w-4 h-4" />,
          medallion: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400',
          tag: 'text-blue-700 dark:text-blue-300'
        };
      case 'surgery':
        return {
          label: isEn ? 'Surgery / Procedure' : 'Cirugía / Procedimiento',
          icon: <Scissors className="w-4 h-4" />,
          medallion: 'bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400',
          tag: 'text-purple-700 dark:text-purple-300'
        };
      case 'exam':
        return {
          label: isEn ? 'Lab Exam' : 'Examen de Laboratorio',
          icon: <Activity className="w-4 h-4" />,
          medallion: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
          tag: 'text-emerald-700 dark:text-emerald-300'
        };
      case 'xray':
        return {
          label: isEn ? 'X-Ray / Ultrasound' : 'Radiografía / Ecografía',
          icon: <Eye className="w-4 h-4" />,
          medallion: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
          tag: 'text-amber-700 dark:text-amber-300'
        };
      case 'prescription':
        return {
          label: isEn ? 'Prescription' : 'Fórmula Médica',
          icon: <Pill className="w-4 h-4" />,
          medallion: 'bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400',
          tag: 'text-teal-700 dark:text-teal-300'
        };
      case 'treatment':
        return {
          label: isEn ? 'Ongoing Treatment' : 'Tratamiento Continuo',
          icon: <CheckCircle2 className="w-4 h-4" />,
          medallion: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400',
          tag: 'text-rose-700 dark:text-rose-300'
        };
      default:
        return {
          label: isEn ? 'Record' : 'Registro',
          icon: <FileText className="w-4 h-4" />,
          medallion: 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400',
          tag: 'text-stone-600 dark:text-stone-400'
        };
    }
  };

  const getAddButtonContent = () => {
    switch (filterType) {
      case 'surgery':
        return { label: isEn ? 'New Surgery' : 'Nueva Cirugía', shortLabel: isEn ? 'Surgery' : 'Cirugía', icon: <Plus className="w-3.5 h-3.5" /> };
      case 'exam':
        return { label: isEn ? 'New Lab Exam' : 'Nuevo Examen', shortLabel: isEn ? 'Exam' : 'Examen', icon: <Plus className="w-3.5 h-3.5" /> };
      case 'xray':
        return { label: isEn ? 'New X-Ray / Echo' : 'Nueva Rayos X/Eco', shortLabel: isEn ? 'X-Ray' : 'Rayos X', icon: <Plus className="w-3.5 h-3.5" /> };
      case 'prescription':
        return { label: isEn ? 'New Prescription' : 'Nueva Fórmula', shortLabel: isEn ? 'Rx' : 'Fórmula', icon: <Plus className="w-3.5 h-3.5" /> };
      case 'treatment':
        return { label: isEn ? 'New Treatment' : 'Nuevo Tratamiento', shortLabel: isEn ? 'Treatment' : 'Tratam.', icon: <Plus className="w-3.5 h-3.5" /> };
      case 'consultation':
        return { label: isEn ? 'New Visit' : 'Nueva Consulta', shortLabel: isEn ? 'Visit' : 'Consulta', icon: <Plus className="w-3.5 h-3.5" /> };
      default:
        return { label: isEn ? 'New Entry' : 'Nueva Entrada', shortLabel: isEn ? 'New' : 'Nueva', icon: <Plus className="w-3.5 h-3.5" /> };
    }
  };

  const addButtonContent = getAddButtonContent();

  const filterCategories = isEn
    ? [
        { id: 'all', label: 'All' },
        { id: 'consultation', label: '🩺 Visits' },
        { id: 'surgery', label: '✂️ Surgeries' },
        { id: 'exam', label: '🧪 Lab Exams' },
        { id: 'xray', label: '📷 X-Ray / Echo' },
        { id: 'prescription', label: '💊 Prescriptions' },
        { id: 'treatment', label: '🩹 Treatments' },
      ]
    : [
        { id: 'all', label: 'Todos' },
        { id: 'consultation', label: '🩺 Consultas' },
        { id: 'surgery', label: '✂️ Cirugías' },
        { id: 'exam', label: '🧪 Exámenes' },
        { id: 'xray', label: '📷 Rayos X / Eco' },
        { id: 'prescription', label: '💊 Fórmulas' },
        { id: 'treatment', label: '🩹 Tratamientos' },
      ];

  const getCategoryCount = (catId: string) => {
    if (catId === 'all') return effectiveMedicalRecords.length;
    return effectiveMedicalRecords.filter(r => r.type === catId).length;
  };

  return (
    <div className="space-y-4">
      {/* Barra superior abierta: pestañas con subrayado + acción compacta */}
      <div id="medical-subtabs-cockpit" className="flex items-center justify-between gap-2 border-b border-stone-900/10 dark:border-white/10 animate-fade-in">
        <div className="flex items-center gap-4 sm:gap-6 min-w-0">
          <button
            type="button"
            onClick={() => setActiveSubTab('records')}
            className={`pb-2.5 -mb-px border-b-2 text-xs sm:text-[13px] transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeSubTab === 'records'
                ? 'border-[#143826] dark:border-emerald-400 text-[#143826] dark:text-emerald-300 font-bold'
                : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 font-medium'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? `Visits (${effectiveMedicalRecords.length})` : `Consultas (${effectiveMedicalRecords.length})`}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('weights')}
            className={`pb-2.5 -mb-px border-b-2 text-xs sm:text-[13px] transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeSubTab === 'weights'
                ? 'border-[#143826] dark:border-emerald-400 text-[#143826] dark:text-emerald-300 font-bold'
                : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 font-medium'
            }`}
          >
            <Scale className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? `Weights (${effectiveWeightLogs.length})` : `Pesos (${effectiveWeightLogs.length})`}</span>
          </button>
        </div>

        <div className="pb-1.5 shrink-0">
          {activeSubTab === 'records' ? (
            <button
              type="button"
              onClick={() => handleOpenAddModal()}
              className="px-3 py-1.5 rounded-full bg-[#143826] hover:bg-[#1b4d34] dark:bg-[#3f6e58] dark:hover:bg-[#4d856b] text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-95"
            >
              {addButtonContent.icon}
              <span className="sm:hidden">{isDemo ? (isEn ? 'Add pet' : 'Registrar') : addButtonContent.shortLabel}</span>
              <span className="hidden sm:inline">{isDemo ? (isEn ? 'Register my pet' : 'Registrar mi mascota') : addButtonContent.label}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => isDemo ? window.dispatchEvent(new Event('nutripet_open_add_pet')) : setShowWeightModal(true)}
              className="px-3 py-1.5 rounded-full bg-[#143826] hover:bg-[#1b4d34] dark:bg-[#3f6e58] dark:hover:bg-[#4d856b] text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="sm:hidden">{isDemo ? (isEn ? 'Add pet' : 'Registrar') : (isEn ? 'Weight' : 'Peso')}</span>
              <span className="hidden sm:inline">{isDemo ? (isEn ? 'Register my pet' : 'Registrar mi mascota') : (isEn ? 'Log Weight' : 'Registrar Peso')}</span>
            </button>
          )}
        </div>
      </div>

      <div id="medical-records-printable" className="space-y-4">

        {/* SUBPESTAÑA 1: CONSULTAS Y PROCEDIMIENTOS */}
        {activeSubTab === 'records' && (
          <div className="space-y-3">
            {/* Filtros por categoría con carrusel deslizable y flechas laterales */}
            <div className="flex items-center gap-1.5 w-full">
              {hasOverflow && (
                <button
                  type="button"
                  onClick={() => scrollFilters('left')}
                  disabled={!canScrollLeft}
                  aria-label={isEn ? 'Previous filters' : 'Ver filtros anteriores'}
                  className={`shrink-0 w-7 h-7 rounded-full border transition-all flex items-center justify-center ${
                    canScrollLeft
                      ? 'bg-white/95 dark:bg-stone-900/95 border-stone-200/90 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:border-[#143826] hover:text-[#143826] dark:hover:text-emerald-400 cursor-pointer active:scale-90'
                      : 'bg-white/40 dark:bg-stone-900/40 border-stone-200/40 dark:border-stone-800/40 text-stone-300 dark:text-stone-700 cursor-not-allowed opacity-30'
                  }`}
                  title={canScrollLeft ? (isEn ? 'Previous filters' : 'Ver filtros anteriores') : undefined}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              )}

              <div
                ref={filterScrollRef}
                onScroll={checkFilterScroll}
                className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5 flex-nowrap scroll-smooth"
              >
                {filterCategories.map(f => {
                  const count = getCategoryCount(f.id);
                  const isSelected = filterType === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilterType(f.id)}
                      className={`shrink-0 px-2.5 py-1 rounded-full text-[11.5px] font-semibold transition-all cursor-pointer border flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 dark:border-stone-100'
                          : 'bg-white/80 dark:bg-stone-900/60 text-stone-600 dark:text-stone-300 border-stone-200/80 dark:border-stone-800 hover:bg-white dark:hover:bg-stone-800'
                      }`}
                    >
                      <span>{f.label}</span>
                      <span
                        className={`text-[10px] font-mono font-bold leading-none ${
                          isSelected
                            ? 'text-white/75 dark:text-stone-900/70'
                            : 'text-stone-400 dark:text-stone-500'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {hasOverflow && (
                <button
                  type="button"
                  onClick={() => scrollFilters('right')}
                  disabled={!canScrollRight}
                  aria-label={isEn ? 'More filters' : 'Ver más filtros'}
                  className={`shrink-0 w-7 h-7 rounded-full border transition-all flex items-center justify-center ${
                    canScrollRight
                      ? 'bg-white/95 dark:bg-stone-900/95 border-emerald-500/60 dark:border-emerald-600/60 text-[#143826] dark:text-emerald-400 hover:bg-[#143826] hover:text-white dark:hover:bg-emerald-600 dark:hover:text-white cursor-pointer active:scale-90'
                      : 'bg-white/40 dark:bg-stone-900/40 border-stone-200/40 dark:border-stone-800/40 text-stone-300 dark:text-stone-700 cursor-not-allowed opacity-30'
                  }`}
                  title={canScrollRight ? (isEn ? 'More filters' : 'Ver más filtros') : undefined}
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {filteredRecords.length === 0 ? (
              <div className="border-t border-stone-900/10 dark:border-white/10 py-10 text-center space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-stone-900 dark:text-stone-100 text-sm">
                  {filterType === 'all'
                    ? (isEn ? 'No medical records yet' : 'Sin registros médicos aún')
                    : (isEn
                        ? `No records in ${filterCategories.find(c => c.id === filterType)?.label || 'this category'}`
                        : `Sin registros en ${filterCategories.find(c => c.id === filterType)?.label || 'esta categoría'}`)}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto">
                  {isEn
                    ? `Keep ${pet.name}’s vet visits, surgeries, diagnoses, and prescriptions organized in one place.`
                    : `Lleva el historial de consultas, cirugías, diagnósticos y fórmulas médicas de ${pet.name} en un solo lugar.`}
                </p>
                <button
                  type="button"
                  onClick={() => handleOpenAddModal()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#143826] hover:bg-[#1b4d34] dark:bg-[#3f6e58] dark:hover:bg-[#4d856b] text-white font-semibold text-xs cursor-pointer transition-all active:scale-95"
                >
                  {addButtonContent.icon}
                  <span>{isEn ? 'Add first record' : 'Agregar primer registro'}</span>
                </button>
              </div>
            ) : (
              /* Lista editorial abierta con divisores finos (sin cuadros gigantes ni scroll atrapado) */
              <div className="border-t border-b border-stone-900/10 dark:border-white/10 divide-y divide-stone-900/8 dark:divide-white/10 pb-6">
                {filteredRecords.map(record => {
                  const badge = getTypeBadge(record.type);
                  return (
                    <article key={record.id} className="py-3.5 sm:py-4 flex items-start gap-3 group">
                      {/* Medallón de categoría */}
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${badge.medallion}`}
                        title={badge.label}
                      >
                        {badge.icon}
                      </div>

                      {/* Contenido editorial compacto */}
                      <div className="flex-1 min-w-0 space-y-1.5">
                        {/* Línea 1: Título + fecha + eliminar */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-[10.5px] font-bold uppercase tracking-wider ${badge.tag}`}>
                                {badge.label}
                              </span>
                              <span className="text-[11px] font-mono text-stone-400 dark:text-stone-500">
                                · {formatDisplayDate(record.date)}
                              </span>
                            </div>
                            <h4 className="font-heading font-bold text-stone-900 dark:text-stone-100 text-[14.5px] leading-snug break-words mt-0.5">
                              {record.title}
                            </h4>
                          </div>

                          {!isDemo && (
                            <div className="shrink-0">
                              {confirmDeleteRecordId === record.id ? (
                                <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded-lg border border-rose-200 dark:border-rose-800">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      deleteMedicalRecord(record.id);
                                      setConfirmDeleteRecordId(null);
                                    }}
                                    className="px-1.5 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-[11px] font-bold cursor-pointer"
                                  >
                                    {isEn ? 'Delete' : 'Sí'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteRecordId(null)}
                                    className="px-1.5 py-0.5 text-stone-600 dark:text-stone-300 rounded text-[11px] font-semibold cursor-pointer"
                                  >
                                    No
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteRecordId(record.id)}
                                  className="text-stone-300 dark:text-stone-600 hover:text-rose-600 dark:hover:text-rose-400 p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                  title={isEn ? 'Delete this entry' : 'Eliminar esta entrada'}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Detalles clínicos compactos inline */}
                        {(record.veterinarian || record.diagnosis || record.notes) && (
                          <div className="space-y-1 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                            {record.veterinarian && (
                              <p className="truncate">
                                <span className="font-semibold text-stone-400 dark:text-stone-500">
                                  {isEn ? 'Vet: ' : 'Vet: '}
                                </span>
                                <span className="font-medium text-stone-800 dark:text-stone-200">
                                  {record.veterinarian}
                                </span>
                              </p>
                            )}
                            {record.diagnosis && (
                              <p className="break-words">
                                <span className="font-semibold text-amber-700 dark:text-amber-400">
                                  {isEn ? 'Diagnosis: ' : 'Diagnóstico: '}
                                </span>
                                <span>{record.diagnosis}</span>
                              </p>
                            )}
                            {record.notes && (
                              <p className="whitespace-pre-line break-words pl-2.5 border-l-2 border-teal-500/40 dark:border-teal-400/40 text-stone-600 dark:text-stone-300">
                                <span className="font-semibold text-teal-700 dark:text-teal-400">
                                  {isEn ? 'Treatment: ' : 'Tratamiento: '}
                                </span>
                                {record.notes}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SUBPESTAÑA 2: HISTÓRICO DE PESO (editorial abierto, sin tabla horizontal) */}
        {activeSubTab === 'weights' && (
          <div className="space-y-3 pb-8">
            <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-stone-900/10 dark:border-white/10">
              <div className="min-w-0">
                <h3 className="font-heading font-bold text-stone-900 dark:text-stone-100 text-base flex items-center gap-2 flex-wrap">
                  <span>{isEn ? `${pet.name}’s Weight History` : `Evolución del Peso de ${pet.name}`}</span>
                  {isDemo && (
                    <span className="text-[9.5px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
                      {isEn ? 'Demo preview' : 'Vista de ejemplo'}
                    </span>
                  )}
                </h3>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[10.5px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-500 hidden sm:inline">
                  {isEn ? 'Current' : 'Actual'}
                </span>
                <span className="text-sm font-black font-heading font-tabular text-[#143826] dark:text-emerald-400">
                  {formatWeight(pet.weightKg, lang)}
                </span>
              </div>
            </div>

            {effectiveWeightLogs.length === 0 ? (
              <div className="py-8 text-center text-xs text-stone-500 dark:text-stone-400">
                {isEn
                  ? 'No weigh-ins logged yet. Add the first one to start tracking progress.'
                  : 'No hay pesajes registrados. Agrega el primero para graficar la evolución.'}
              </div>
            ) : (
              <div className="divide-y divide-stone-900/8 dark:divide-white/10 border-b border-stone-900/10 dark:border-white/10">
                {effectiveWeightLogs.map((log, index) => {
                  const prevLog = index > 0 ? effectiveWeightLogs[index - 1] : null;
                  const currVal = displayWeightValue(log.weightKg, lang);
                  const prevVal = prevLog ? displayWeightValue(prevLog.weightKg, lang) : null;
                  const diff = prevVal !== null ? Number((currVal - prevVal).toFixed(2)) : 0;

                  return (
                    <div key={log.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-[11px] font-mono font-medium text-stone-500 dark:text-stone-400 block">
                          {formatDisplayDate(log.date)}
                        </span>
                        {log.notes && (
                          <p className="text-xs text-stone-600 dark:text-stone-300 truncate mt-0.5">
                            {log.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-sm font-black text-stone-900 dark:text-stone-100 font-heading font-tabular">
                          {formatWeight(log.weightKg, lang)}
                        </span>

                        {prevLog ? (
                          diff === 0 ? (
                            <span className="text-[10.5px] font-semibold text-stone-400 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-full">
                              {isEn ? '= Stable' : '= Estable'}
                            </span>
                          ) : diff > 0 ? (
                            <span className="text-[10.5px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full font-tabular">
                              ↑ +{diff.toFixed(1)} {wUnit}
                            </span>
                          ) : (
                            <span className="text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full font-tabular">
                              ↓ -{Math.abs(diff).toFixed(1)} {wUnit}
                            </span>
                          )
                        ) : (
                          <span className="text-[10.5px] font-medium text-stone-400 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-full">
                            {isEn ? 'Initial' : 'Inicial'}
                          </span>
                        )}

                        {!isDemo && (
                          confirmDeleteWeightId === log.id ? (
                            <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/50 px-1.5 py-0.5 rounded-lg border border-rose-200 dark:border-rose-800">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteWeightLog(log.id);
                                  setConfirmDeleteWeightId(null);
                                }}
                                className="px-1.5 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-[11px] font-bold cursor-pointer"
                              >
                                {isEn ? 'Yes' : 'Sí'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteWeightId(null)}
                                className="px-1.5 py-0.5 text-stone-600 dark:text-stone-300 rounded text-[11px] font-semibold cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteWeightId(log.id)}
                              className="text-stone-300 dark:text-stone-600 hover:text-rose-600 dark:hover:text-rose-400 transition-colors p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                              title={isEn ? 'Delete this weigh-in' : 'Eliminar este pesaje'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div> {/* Fin de #medical-records-printable */}

      {/* MODAL: AGREGAR REGISTRO MÉDICO */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
              <h3 className="font-heading font-extrabold text-lg text-stone-900 dark:text-stone-100">
                {isEn ? 'New Medical Record Entry' : 'Nueva Entrada en Expediente'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRecord} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">{isEn ? 'Date *' : 'Fecha *'}</label>
                  <input
                    type="date"
                    required
                    value={recordForm.date}
                    onChange={e => setRecordForm({ ...recordForm, date: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">{isEn ? 'Entry Type *' : 'Tipo de Entrada *'}</label>
                  <select
                    value={recordForm.type}
                    onChange={e => setRecordForm({ ...recordForm, type: e.target.value as MedicalRecord['type'] })}
                    className="w-full px-3 py-2 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    <option value="consultation">{isEn ? '🩺 General Visit' : '🩺 Consulta General'}</option>
                    <option value="surgery">{isEn ? '✂️ Surgery / Spay-Neuter' : '✂️ Cirugía / Castración'}</option>
                    <option value="exam">{isEn ? '🧪 Lab Exam / Test' : '🧪 Examen / Análisis'}</option>
                    <option value="xray">{isEn ? '📷 X-Ray / Ultrasound' : '📷 Radiografía / Eco'}</option>
                    <option value="prescription">{isEn ? '💊 Prescription / Medication' : '💊 Fórmula / Medicación'}</option>
                    <option value="treatment">{isEn ? '🩹 Treatment' : '🩹 Tratamiento'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">{isEn ? 'Title or Reason *' : 'Título o Motivo *'}</label>
                <input
                  type="text"
                  required
                  placeholder={isEn ? 'Briefly describe the reason for the visit or procedure' : 'Describe brevemente el motivo de la consulta o procedimiento'}
                  value={recordForm.title}
                  onChange={e => setRecordForm({ ...recordForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 rounded-xl font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">{isEn ? 'Veterinarian / Clinic' : 'Veterinario / Clínica'}</label>
                <input
                  type="text"
                  placeholder={isEn ? 'Enter your veterinarian or clinic name' : 'Coloque aquí el nombre de su veterinario o clínica médica'}
                  value={recordForm.veterinarian}
                  onChange={e => setRecordForm({ ...recordForm, veterinarian: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">{isEn ? 'Diagnosis or Findings' : 'Diagnóstico o Hallazgos'}</label>
                <input
                  type="text"
                  placeholder={isEn ? 'Results, clinical observations, or diagnosis' : 'Resultados, observaciones médicas o diagnóstico emitido'}
                  value={recordForm.diagnosis}
                  onChange={e => setRecordForm({ ...recordForm, diagnosis: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">{isEn ? 'Prescription / Treatment / Notes' : 'Fórmula Médica / Tratamiento / Notas'}</label>
                <textarea
                  rows={3}
                  placeholder={isEn ? 'List prescribed medications, dosage, duration, or special care' : 'Detalla medicamentos recetados, posología, duración o cuidados especiales'}
                  value={recordForm.notes}
                  onChange={e => setRecordForm({ ...recordForm, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 font-bold cursor-pointer"
                >
                  {isEn ? 'Cancel' : 'Cancelar'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer shadow-2xs"
                >
                  {isEn ? 'Save Record' : 'Guardar en Expediente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: AGREGAR PESAJE */}
      {showWeightModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
              <h3 className="font-heading font-extrabold text-base text-stone-900 dark:text-stone-100">
                {isEn ? `Log Weight for ${pet.name}` : `Registrar Pesaje de ${pet.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setShowWeightModal(false)}
                className="p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateWeight} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">{isEn ? 'Date' : 'Fecha'}</label>
                <input
                  type="date"
                  required
                  value={weightForm.date}
                  onChange={e => setWeightForm({ ...weightForm, date: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {isEn ? 'Weight in Pounds (lb) *' : 'Peso en Kilogramos (kg) *'}
                </label>
                <input
                  type="number"
                  step={isEn ? '0.1' : '0.05'}
                  required
                  value={weightForm.weightKg ? displayWeightValue(weightForm.weightKg, lang) : ''}
                  onChange={e => {
                    const num = parseFloat(e.target.value) || 0;
                    setWeightForm({ ...weightForm, weightKg: isEn ? lbToKg(num) : num });
                  }}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-xl text-base font-black font-heading text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {isEn ? 'Note or Condition (optional)' : 'Nota o Condición (opcional)'}
                </label>
                <input
                  type="text"
                  placeholder={isEn ? 'Details about the weigh-in or body condition' : 'Detalles sobre el momento o condición del pesaje'}
                  value={weightForm.notes}
                  onChange={e => setWeightForm({ ...weightForm, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setShowWeightModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 font-bold cursor-pointer"
                >
                  {isEn ? 'Cancel' : 'Cancelar'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer shadow-2xs"
                >
                  {isEn ? 'Save Weight' : 'Guardar Peso'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
