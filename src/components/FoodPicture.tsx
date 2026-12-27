import React, { useState } from 'react';
import type { PlannedMeal } from '../utils/mealPlan';

interface PictureProps {
  name: string;
  className?: string;
}

/** Imagen propia de /public/alimentos. Si no carga, deja el hueco sin mostrar un icono roto. */
const Picture: React.FC<PictureProps> = ({ name, className = '' }) => {
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <img
      src={`/alimentos/${name}.webp`}
      alt=""
      width={360}
      height={360}
      decoding="async"
      draggable={false}
      data-figure
      onError={() => setFailed(name)}
      className={`object-contain select-none ${failed === name ? 'invisible' : ''} ${className}`}
    />
  );
};

/** Imagen de un alimento del semáforo; el nombre del archivo es su id. */
export const FoodPicture: React.FC<{ foodId: string; className?: string }> = ({ foodId, className }) => (
  <Picture name={foodId} className={className} />
);

export const FoodPlate: React.FC<{ food: PlannedMeal['food']; empty?: boolean; className?: string }> = ({ food, empty, className }) => (
  <Picture name={empty ? 'plato_vacio' : food === 'kibble' ? 'plato_croquetas' : 'plato_natural'} className={className} />
);
