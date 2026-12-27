import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { DETAILED_CARE_GUIDES } from '../data/tipsGuidesData';
import { HEALTH_AND_NUTRITION_GUIDES } from '../data';
import { DETAILED_CARE_GUIDES_EN, HEALTH_AND_NUTRITION_GUIDES_EN } from '../i18n/tipsGuidesEn';
import type { PetProfile, PetType } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { FoodPicture } from './FoodPicture';
import { PageSheet } from './PageSheet';
import { BTN_LINE, CARD_TAP, H2, INPUT, LIST, Segmented } from './salud/ui';

const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const PICTURE: Record<string, string> = {
  dental: 'cepillo_dientes',
  bathing: 'champu',
  coat: 'cepillo',
  fleas: 'pipeta',
  emergencies: 'venda',
  etiquetas: 'bolsa_super',
  transicion: 'cambio_50',
  ansiedad_comida: 'plato_vacio'
};

/** Nombre corto de cada tema; el título completo se ve al abrirlo. */
const SHORT: Record<string, [string, string]> = {
  dental: ['Dientes', 'Teeth'],
  bathing: ['Baño', 'Bath'],
  coat: ['Pelo', 'Coat'],
  fleas: ['Pulgas y garrapatas', 'Fleas and ticks'],
  etiquetas: ['Leer la etiqueta', 'Read the label'],
  transicion: ['Cambiar de comida', 'Switch food'],
  ansiedad_comida: ['Come muy rápido', 'Eats too fast']
};

const NEVER = 'text-[#c0281f]! dark:text-[#ffb4ac]!';
/** Los datos traen "1. " o "Paso 1: " delante; aquí el número lo pone la lista. */
const clean = (text: string) => text.replace(/^(?:\d+\.\s*|(?:Paso|Step)\s*\d+:\s*)/, '');

const Steps: React.FC<{ steps: Array<{ title: string; desc?: string }> }> = ({ steps }) => (
  <ol className={LIST}>
    {steps.map((step, i) => (
      <li key={i} className="flex gap-3 py-3">
        <span className="font-heading w-5 shrink-0 text-xl font-extrabold leading-snug text-stone-900 dark:text-stone-100">{i + 1}</span>
        <div className="min-w-0">
          <p className="text-base font-bold leading-snug text-stone-900 dark:text-stone-100">{clean(step.title)}</p>
          {step.desc && <p className="mt-0.5 text-base leading-snug text-stone-700 dark:text-stone-300">{step.desc}</p>}
        </div>
      </li>
    ))}
  </ol>
);

export const TipsAndGuidesModule: React.FC<{ profile: PetProfile }> = ({ profile }) => {
  const { isEn } = useLanguage();
  const L = isEn ? 1 : 0;
  const care = isEn ? DETAILED_CARE_GUIDES_EN : DETAILED_CARE_GUIDES;
  const food = isEn ? HEALTH_AND_NUTRITION_GUIDES_EN : HEALTH_AND_NUTRITION_GUIDES;
  const emergency = care.find(g => g.category === 'emergencies');

  const [species, setSpecies] = useState<PetType>(profile.type);
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => setSpecies(profile.type), [profile.id, profile.type]);

  const topics = useMemo(() => {
    const q = normalize(query.trim());
    return [
      ...care.filter(g => g.category !== 'emergencies').map(g => ({ id: g.id, key: g.category as string, title: g.title, text: JSON.stringify(g) })),
      ...food.map(g => ({ id: g.id, key: g.id, title: g.title, text: JSON.stringify(g) }))
    ].filter(t => !q || normalize(t.text).includes(q));
  }, [care, food, query]);

  const go = (id: string | null) => {
    setOpenId(id);
    window.scrollTo({ top: 0 });
  };

  const speciesPicker = (
    <Segmented<PetType>
      value={species}
      onChange={setSpecies}
      label={isEn ? 'Species' : 'Especie'}
      options={[['dog', isEn ? 'Dog' : 'Perro'], ['cat', isEn ? 'Cat' : 'Gato']]}
    />
  );
  const back = (
    <button type="button" onClick={() => go(null)} className={`${BTN_LINE} mb-5`}>
      <ArrowLeft className="h-4 w-4" />
      {isEn ? 'All topics' : 'Todos los temas'}
    </button>
  );

  const careGuide = care.find(g => g.id === openId && g.category !== 'emergencies');
  const foodGuide = food.find(g => g.id === openId);

  if (careGuide) {
    const info = species === 'dog' ? careGuide.dogSpecific : careGuide.catSpecific;
    return (
      <PageSheet title={careGuide.title} subtitle={info.frequency} action={<FoodPicture foodId={PICTURE[careGuide.category]} className="h-20 w-20 lg:h-28 lg:w-28" />}>
        {back}
        {speciesPicker}
        <div className="mt-6 grid gap-x-12 gap-y-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="min-w-0 space-y-7">
            <section>
              <h2 className={H2}>{isEn ? 'How to do it' : 'Cómo se hace'}</h2>
              <Steps steps={info.steps} />
            </section>
            <section>
              <h2 className={`${H2} ${NEVER}`}>{isEn ? 'Never' : 'Nunca'}</h2>
              <ul className={`mt-1 ${LIST}`}>
                {info.donts.map(d => <li key={d} className="py-2.5 text-base leading-snug text-stone-800 dark:text-stone-200">{d}</li>)}
              </ul>
            </section>
          </div>
          <div className="min-w-0 space-y-7">
            <section>
              <h2 className={H2}>{isEn ? 'What you need' : 'Qué necesitas'}</h2>
              <ul className={`mt-1 ${LIST}`}>
                {info.products.map(p => <li key={p} className="py-2.5 text-base leading-snug text-stone-800 dark:text-stone-200">{p}</li>)}
              </ul>
            </section>
            <section>
              <h2 className={H2}>{isEn ? 'Good to know' : 'Bueno saberlo'}</h2>
              <ul className={`mt-1 ${LIST}`}>
                {careGuide.keyTakeaways.map(k => (
                  <li key={k.title} className="py-2.5 text-base leading-snug text-stone-700 dark:text-stone-300">
                    <strong className="block text-stone-900 dark:text-stone-100">{k.title}</strong>
                    {k.desc}
                  </li>
                ))}
              </ul>
              {careGuide.warningNote && <p className="mt-3 text-base font-semibold leading-snug text-stone-900 dark:text-stone-100">{careGuide.warningNote}</p>}
            </section>
          </div>
        </div>
      </PageSheet>
    );
  }

  if (foodGuide) {
    return (
      <PageSheet title={foodGuide.title} subtitle={foodGuide.subtitle} action={<FoodPicture foodId={PICTURE[foodGuide.id] ?? 'plato_croquetas'} className="h-20 w-20 lg:h-28 lg:w-28" />}>
        {back}
        <div className="max-w-3xl">
          <Steps steps={foodGuide.keyPoints} />
          {foodGuide.warningNote && <p className="mt-3 text-base font-semibold leading-snug text-stone-900 dark:text-stone-100">{foodGuide.warningNote}</p>}
        </div>
      </PageSheet>
    );
  }

  const urgent = emergency && (species === 'dog' ? emergency.dogSpecific : emergency.catSpecific);

  return (
    <PageSheet
      title={isEn ? 'First aid' : 'Urgencias'}
      subtitle={isEn ? 'What to do on the way to the vet' : 'Qué hacer mientras llegas al veterinario'}
      action={<FoodPicture foodId="venda" className="h-20 w-20 lg:h-28 lg:w-28" />}
    >
      {emergency && urgent && (
        <>
          {speciesPicker}
          <div className="mt-6 grid gap-x-12 gap-y-7 lg:grid-cols-2">
            <section className="min-w-0">
              <h2 className={H2}>{isEn ? 'Do this first' : 'Haz esto primero'}</h2>
              <Steps steps={(emergency.emergencyStepByStep ?? []).map(title => ({ title }))} />
            </section>
            <section className="min-w-0">
              <h2 className={`${H2} ${NEVER}`}>{isEn ? 'Never' : 'Nunca'}</h2>
              <ul className={`mt-1 ${LIST}`}>
                {urgent.donts.map(d => <li key={d} className="py-2.5 text-base leading-snug text-stone-800 dark:text-stone-200">{d}</li>)}
              </ul>
            </section>
            <section className="min-w-0 lg:col-span-2">
              <h2 className={H2}>{isEn ? 'Signs and what to do' : 'Señales y qué hacer'}</h2>
              <Steps steps={urgent.steps} />
              {emergency.warningNote && <p className="mt-3 text-base font-semibold leading-snug text-stone-900 dark:text-stone-100">{emergency.warningNote}</p>}
            </section>
          </div>
        </>
      )}

      <section className="mt-9">
        <h2 className={H2}>{isEn ? 'Everyday care' : 'Cuidados de todos los días'}</h2>
        <div className="relative mt-3 lg:max-w-lg">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            aria-label={isEn ? 'Search topic' : 'Buscar tema'}
            placeholder={isEn ? 'Search: tartar, bath, fleas' : 'Buscar: sarro, baño, pulgas'}
            className={`${INPUT} pl-10!`}
          />
        </div>
        {topics.length === 0 ? (
          <p className="mt-4 text-base text-stone-700 dark:text-stone-300">{isEn ? 'Nothing found with that word.' : 'No hay nada con esa palabra.'}</p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {topics.map(t => (
              <li key={t.id}>
                <button type="button" onClick={() => go(t.id)} title={t.title} className={`${CARD_TAP} flex h-full w-full flex-col items-center gap-1.5 px-2 py-3 text-center`}>
                  <FoodPicture foodId={PICTURE[t.key] ?? 'plato_croquetas'} className="h-16 w-16" />
                  <span className="text-sm font-bold leading-tight text-stone-900 dark:text-stone-100">{SHORT[t.key]?.[L] ?? t.title}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageSheet>
  );
};
