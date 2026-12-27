import type { ComponentType } from 'react';
import { BookOpen, Calculator, CalendarDays, Clock, FileText, HeartPulse, PawPrint, ScanSearch, ShoppingBag, Stethoscope, Syringe, Tag, Utensils } from 'lucide-react';
import type { AppTab } from '../types';

export type PlaceId = 'today' | 'food' | 'health' | 'pet';
type Icon = ComponentType<{ className?: string; strokeWidth?: number }>;

export interface Section {
  id: AppTab;
  /** [español, inglés]. Corto: en el celular caben cuatro en una fila. */
  label: [string, string];
  picture: string;
  icon: Icon;
  isPro?: boolean;
}

export interface Place {
  id: PlaceId;
  /** El cuarto lugar lleva el nombre de la mascota. */
  label: [string, string] | null;
  icon: Icon;
  sections: Section[];
}

/** Los cuatro lugares de la app. La primera sección es la que se abre al tocar el lugar. */
export const PLACES: Place[] = [
  {
    id: 'today',
    label: ['Hoy', 'Today'],
    icon: CalendarDays,
    sections: [{ id: 'home', label: ['Hoy', 'Today'], picture: 'plato_croquetas', icon: CalendarDays }]
  },
  {
    id: 'food',
    label: ['Comida', 'Food'],
    icon: Utensils,
    sections: [
      { id: 'calculator', label: ['Porciones', 'Portions'], picture: 'plato_croquetas', icon: Calculator },
      { id: 'foods', label: ['Semáforo', 'Can eat?'], picture: 'zanahoria', icon: ScanSearch },
      { id: 'recipes', label: ['Recetas', 'Recipes'], picture: 'receta_res', icon: Utensils, isPro: true },
      { id: 'advisor', label: ['Marcas', 'Brands'], picture: 'bolsa_super', icon: ShoppingBag, isPro: true }
    ]
  },
  {
    id: 'health',
    label: ['Salud', 'Health'],
    icon: HeartPulse,
    sections: [
      { id: 'reminders', label: ['Vacunas', 'Vaccines'], picture: 'vacuna', icon: Syringe, isPro: true },
      { id: 'medical', label: ['Expediente', 'Records'], picture: 'estetoscopio', icon: Stethoscope, isPro: true },
      { id: 'routine', label: ['Horarios', 'Schedule'], picture: 'correa', icon: Clock },
      { id: 'guides', label: ['Urgencias', 'First aid'], picture: 'venda', icon: BookOpen }
    ]
  },
  {
    id: 'pet',
    label: null,
    icon: PawPrint,
    sections: [
      { id: 'sheet', label: ['Ficha y QR', 'ID and QR'], picture: 'carnet', icon: FileText, isPro: true },
      { id: 'breeds', label: ['Razas', 'Breeds'], picture: 'perro', icon: Tag }
    ]
  }
];

export const placeOf = (tab: AppTab): Place => PLACES.find(p => p.sections.some(s => s.id === tab)) ?? PLACES[0];
