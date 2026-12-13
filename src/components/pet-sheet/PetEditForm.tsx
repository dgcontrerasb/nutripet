import React, { useState, useEffect } from 'react';
import { Camera, Save, X, Loader2 } from 'lucide-react';
import { PetProfile, PetType, ActivityLevel, Gender } from '../../types';
import { POPULAR_BREEDS } from '../../data';
import { useLanguage } from '../../context/LanguageContext';
import { displayWeightValue, lbToKg } from '../../utils/units';
import { getLocalizedBreedName } from '../../i18n/breedsEn';

interface PetEditFormProps {
  formData: PetProfile;
  setFormData: React.Dispatch<React.SetStateAction<PetProfile | null>>;
  activePet: PetProfile | null;
  autoAge: string | null;
  isSavingPet: boolean;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onCancel: () => void;
}

export const PetEditForm: React.FC<PetEditFormProps> = ({
  formData,
  setFormData,
  activePet,
  autoAge,
  isSavingPet,
  onSubmit,
  onCancel,
}) => {
  const { lang, isEn } = useLanguage();

  // Input de texto para peso en el formulario de edición (evita saltos de redondeo al escribir en lb)
  const [editWeightInput, setEditWeightInput] = useState<string>(
    formData.weightKg ? String(displayWeightValue(formData.weightKg, lang)) : ''
  );

  useEffect(() => {
    setEditWeightInput(formData.weightKg ? String(displayWeightValue(formData.weightKg, lang)) : '');
  }, [lang]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert(
        isEn
          ? 'Please select a valid image file (JPG, PNG, WebP).'
          : 'Por favor selecciona un archivo de imagen válido (JPG, PNG, WebP).'
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert(
        isEn
          ? 'The photo is too large. Please select an image under 10MB.'
          : 'La foto es demasiado pesada. Selecciona una imagen menor a 10MB.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 256;
        const MAX_HEIGHT = 256;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.5);
          setFormData(prev => prev ? { ...prev, photoUrl: compressedBase64 } : null);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white dark:bg-[#1a231d] border border-stone-200/80 dark:border-stone-800 rounded-3xl p-5 sm:p-7 shadow-md">
      <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-stone-800">
        <h3 className="font-editorial text-xl font-medium text-stone-900 dark:text-stone-100">
          {isEn ? `Edit ${formData.name}'s Clinical Profile` : `Editar Ficha Clínica de ${formData.name}`}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 font-bold text-xs flex items-center gap-1 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" /> {isEn ? 'Cancel' : 'Cancelar'}
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-6 pt-5 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Foto y Nombre */}
          <div className="space-y-4 p-4 bg-stone-50 dark:bg-stone-900/40 rounded-2xl border border-stone-200 dark:border-stone-800">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
              {isEn ? 'Photo & Name' : 'Foto y Nombre'}
            </span>
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-xl bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 overflow-hidden flex items-center justify-center shrink-0">
                {formData.photoUrl ? (
                  <img src={formData.photoUrl} alt={isEn ? 'Photo' : 'Foto'} className="w-full h-full object-cover" />
                ) : (
                  <span>{formData.type === 'dog' ? '🐶' : '🐱'}</span>
                )}
              </div>
              <div className="flex-1">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 hover:bg-stone-100 text-xs font-bold text-stone-700 dark:text-stone-200 cursor-pointer shadow-2xs">
                  <Camera className="w-3.5 h-3.5" /> {isEn ? 'Upload Photo' : 'Subir Foto'}
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {formData.photoUrl && (
                  <button
                    type="button"
                    onClick={() => setFormData(prev => prev ? { ...prev, photoUrl: undefined } : null)}
                    className="block text-[10px] text-red-600 dark:text-red-400 hover:underline mt-1"
                  >
                    {isEn ? 'Remove photo' : 'Eliminar foto'}
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                {isEn ? 'Pet Name *' : 'Nombre de la Mascota *'}
              </label>
              <input
                type="text"
                required
                placeholder={isEn ? "Enter your pet's name" : 'Escribe el nombre de tu mascota'}
                value={formData.name ?? ''}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                onBlur={e => {
                  if (!e.target.value.trim()) {
                    setFormData(prev => prev ? { ...prev, name: activePet?.name || (isEn ? 'My Pet' : 'Mi Mascota') } : null);
                  }
                }}
                className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs font-bold text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {isEn ? 'Species' : 'Especie'}
                </label>
                <select
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value as PetType })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs font-medium text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="dog">{isEn ? 'Dog 🐶' : 'Perro 🐶'}</option>
                  <option value="cat">{isEn ? 'Cat 🐱' : 'Gato 🐱'}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {isEn ? 'Sex' : 'Sexo'}
                </label>
                <select
                  value={formData.gender || 'male'}
                  onChange={e => setFormData({ ...formData, gender: e.target.value as Gender })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs font-medium text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="male">{isEn ? 'Male ♂️' : 'Macho ♂️'}</option>
                  <option value="female">{isEn ? 'Female ♀️' : 'Hembra ♀️'}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Raza, Fecha y Microchip */}
          <div className="space-y-4 p-4 bg-stone-50 dark:bg-stone-900/40 rounded-2xl border border-stone-200 dark:border-stone-800">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
              {isEn ? 'Breed, Birth Date & Microchip' : 'Raza, Nacimiento y Microchip'}
            </span>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                {isEn ? 'Breed' : 'Raza'}
              </label>
              <select
                value={formData.breedId}
                onChange={e => setFormData({ ...formData, breedId: e.target.value })}
                className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs font-medium text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="">{isEn ? '-- Other / Mixed Breed --' : '-- Otra / Mestizo Criollo --'}</option>
                {POPULAR_BREEDS.filter(b => b.type === formData.type).map(b => (
                  <option key={b.id} value={b.id}>
                    {getLocalizedBreedName(b.id, POPULAR_BREEDS, lang, formData.type)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1 flex items-center justify-between">
                <span>{isEn ? 'Birth Date' : 'Fecha de Nacimiento'}</span>
                {autoAge && <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-extrabold">{autoAge}</span>}
              </label>
              <input
                type="date"
                value={formData.birthDate || ''}
                onChange={e => setFormData({ ...formData, birthDate: e.target.value })}
                className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs font-medium text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                {isEn ? 'Microchip Number (optional)' : 'Número de Microchip (opcional)'}
              </label>
              <input
                type="text"
                placeholder={isEn ? 'Enter microchip number here' : 'Coloque aquí el número de microchip'}
                value={formData.microchip || ''}
                onChange={e => setFormData({ ...formData, microchip: e.target.value })}
                className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs font-mono text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Peso, Esterilización y Actividad */}
          <div className="space-y-4 p-4 bg-stone-50 dark:bg-stone-900/40 rounded-2xl border border-stone-200 dark:border-stone-800">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
              {isEn ? 'Weight & Condition' : 'Peso y Condición'}
            </span>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                {isEn ? 'Current Weight (lb) *' : 'Peso Actual (kg) *'}
              </label>
              <input
                type="number"
                step="0.1"
                required
                placeholder={isEn ? 'Weight in lb' : 'Peso en kg'}
                value={editWeightInput}
                onChange={e => {
                  const raw = e.target.value;
                  setEditWeightInput(raw);
                  const num = parseFloat(raw) || 0;
                  setFormData({ ...formData, weightKg: isEn ? lbToKg(num) : num });
                }}
                className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs font-bold text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                {isEn ? 'Activity Level' : 'Nivel de Actividad'}
              </label>
              <select
                value={formData.activity}
                onChange={e => setFormData({ ...formData, activity: e.target.value as ActivityLevel })}
                className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs font-medium text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="low">{isEn ? 'Low (Short walks / Indoor)' : 'Baja (Paseos cortos / Interior)'}</option>
                <option value="moderate">{isEn ? 'Moderate (1 hour daily)' : 'Moderada (1 hora diaria)'}</option>
                <option value="high">{isEn ? 'High (Very active / Sports)' : 'Alta (Muy activo / Deporte)'}</option>
                <option value="working">{isEn ? 'Working / Agility' : 'Trabajo / Agility'}</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="edit-neutered"
                checked={formData.neutered}
                onChange={e => setFormData({ ...formData, neutered: e.target.checked })}
                className="w-4 h-4 text-emerald-600 rounded border-stone-300 focus:ring-emerald-500"
              />
              <label htmlFor="edit-neutered" className="text-xs font-bold text-stone-800 dark:text-stone-200 cursor-pointer">
                {isEn ? 'Spayed / Neutered Pet' : 'Mascota Esterilizada / Castrada'}
              </label>
            </div>
          </div>

          {/* Veterinario y Contacto */}
          <div className="space-y-4 p-4 bg-stone-50 dark:bg-stone-900/40 rounded-2xl border border-stone-200 dark:border-stone-800">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
              {isEn ? 'Trusted Veterinarian' : 'Veterinario de Confianza'}
            </span>
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                {isEn ? 'Doctor / Clinic Name' : 'Nombre del Médico / Clínica'}
              </label>
              <input
                type="text"
                placeholder={isEn ? 'Veterinarian or clinic name' : 'Nombre del veterinario o clínica'}
                value={formData.veterinarian || ''}
                onChange={e => setFormData({ ...formData, veterinarian: e.target.value })}
                className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                {isEn ? 'Contact / Emergency Phone' : 'Teléfono de Contacto / Urgencias'}
              </label>
              <input
                type="text"
                placeholder={isEn ? 'Emergency phone number' : 'Teléfono de emergencias'}
                value={formData.veterinarianPhone || ''}
                onChange={e => setFormData({ ...formData, veterinarianPhone: e.target.value })}
                className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Datos del Propietario / Tutor y Contacto de Emergencia */}
          <div className="space-y-4 p-4 bg-stone-50 dark:bg-stone-900/40 rounded-2xl border border-stone-200 dark:border-stone-800 md:col-span-2 lg:col-span-3">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
              {isEn ? 'Owner & Emergency Contact Details' : 'Datos del Dueño / Tutor y Emergencias'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {isEn ? 'Owner Name *' : 'Nombre del Dueño / Tutor *'}
                </label>
                <input
                  type="text"
                  placeholder={isEn ? 'e.g., Jane Smith' : 'Ej: Juan Pérez'}
                  value={formData.ownerName || ''}
                  onChange={e => setFormData({ ...formData, ownerName: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {isEn ? 'Owner Phone' : 'Teléfono del Dueño'}
                </label>
                <input
                  type="text"
                  placeholder={isEn ? 'e.g., +1 555 123 4567' : 'Ej: +57 300 123 4567'}
                  value={formData.ownerPhone || ''}
                  onChange={e => setFormData({ ...formData, ownerPhone: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {isEn ? 'Emergency / Backup Contact' : 'Contacto de Emergencia / Respaldo'}
                </label>
                <input
                  type="text"
                  placeholder={isEn ? 'e.g., Family member / Neighbor' : 'Ej: Familiar / Vecino'}
                  value={formData.emergencyContact || ''}
                  onChange={e => setFormData({ ...formData, emergencyContact: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-medium"
                />
              </div>
            </div>
          </div>

          {/* Alergias y Enfermedades */}
          <div className="space-y-4 p-4 bg-stone-50 dark:bg-stone-900/40 rounded-2xl border border-stone-200 dark:border-stone-800 md:col-span-3">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
              {isEn ? 'Allergies, Diagnoses & Notes History' : 'Historial de Alergias, Diagnósticos y Notas'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {isEn ? 'Known Allergies' : 'Alergias Conocidas'}
                </label>
                <input
                  type="text"
                  placeholder={isEn ? 'Allergenic foods or substances' : 'Alimentos o elementos alérgenos'}
                  value={formData.allergies || ''}
                  onChange={e => setFormData({ ...formData, allergies: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {isEn ? 'Known Conditions' : 'Enfermedades Conocidas'}
                </label>
                <input
                  type="text"
                  placeholder={isEn ? 'Pre-existing medical conditions' : 'Condiciones médicas previas'}
                  value={formData.knownDiseases || ''}
                  onChange={e => setFormData({ ...formData, knownDiseases: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                {isEn ? 'Notes & Special Behavior' : 'Notas y Comportamiento Especial'}
              </label>
              <textarea
                rows={2}
                placeholder={isEn ? 'Details on habits or special care' : 'Detalles sobre hábitos o cuidados especiales'}
                value={formData.notes || ''}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200 dark:border-stone-800">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 font-bold text-xs cursor-pointer"
          >
            {isEn ? 'Cancel' : 'Cancelar'}
          </button>
          <button
            type="submit"
            disabled={isSavingPet}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md cursor-pointer flex items-center gap-1.5 disabled:opacity-75"
          >
            {isSavingPet ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> {isEn ? 'Saving...' : 'Guardando...'}
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" /> {isEn ? 'Save Clinical Profile' : 'Guardar Ficha Técnica'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
