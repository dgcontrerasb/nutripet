import React, { useEffect, useState } from 'react';
import { Loader2, Star } from 'lucide-react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { FoodPicture } from './FoodPicture';
import { BTN, Dialog, Field, INPUT } from './salud/ui';

const MAX_COMMENT_LENGTH = 500;

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose }) => {
  const { activePet } = usePets();
  const { isEn } = useLanguage();
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [category, setCategory] = useState<'general' | 'bug' | 'feature' | 'recipe'>('general');
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [alreadySubmitted, setAlreadySubmitted] = useState<boolean>(false);
  const [checkingExisting, setCheckingExisting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const user = auth.currentUser;
    if (!user) {
      setAlreadySubmitted(false);
      setCheckingExisting(false);
      return;
    }

    let cancelled = false;
    setCheckingExisting(true);
    setErrorMessage(null);
    getDoc(doc(db, 'feedbacks', user.uid))
      .then((snap) => {
        if (!cancelled) {
          setAlreadySubmitted(snap.exists());
        }
      })
      .catch(() => {
        // Si falla la consulta de verificación, las reglas de Firestore bloquean duplicados al enviar
      })
      .finally(() => {
        if (!cancelled) {
          setCheckingExisting(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) {
      setErrorMessage(
        isEn
          ? 'Sign in with your Google account to submit feedback.'
          : 'Inicia sesión con tu cuenta de Google para enviar tu opinión.'
      );
      return;
    }

    if (!comment.trim()) {
      setErrorMessage(
        isEn
          ? 'Please write a comment before sending.'
          : 'Por favor escribe un comentario antes de enviar.'
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const isMobile = window.innerWidth < 1024;
      const trimmedComment = comment.trim().slice(0, MAX_COMMENT_LENGTH);

      await setDoc(doc(db, 'feedbacks', user.uid), {
        rating,
        category,
        comment: trimmedComment,
        device: isMobile ? 'mobile' : 'pc',
        userId: user.uid,
        userEmail: user.email || 'Sin correo registrado',
        userName: user.displayName || (activePet ? `Tutor de ${activePet.name}` : 'Usuario NutriPet'),
        createdAt: serverTimestamp(),
        source: 'web_app'
      });

      setAlreadySubmitted(true);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setComment('');
        setRating(5);
        setCategory('general');
        onClose();
      }, 2000);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'permission-denied') {
        setAlreadySubmitted(true);
        setErrorMessage(
          isEn
            ? 'You have already submitted your rating for this account.'
            : 'Ya enviaste tu calificación con esta cuenta.'
        );
      } else {
        console.error('Error enviando feedback:', err);
        setErrorMessage(
          isEn
            ? 'There was an error sending your feedback. Please try again.'
            : 'Hubo un error al enviar tu opinión. Inténtalo de nuevo.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeButton = (
    <button type="button" onClick={onClose} className={`${BTN} w-full`}>{isEn ? 'Close' : 'Cerrar'}</button>
  );

  if (isSuccess || alreadySubmitted || checkingExisting) {
    return (
      <Dialog
        title={checkingExisting
          ? (isEn ? 'Your opinion' : 'Tu opinión')
          : isSuccess
            ? (isEn ? 'Thank you!' : '¡Gracias!')
            : (isEn ? 'You already gave your opinion' : 'Ya nos diste tu opinión')}
        onClose={onClose}
        isEn={isEn}
        footer={closeButton}
      >
        {checkingExisting ? (
          <p role="status" className="flex items-center gap-3 py-6 text-base text-stone-700 dark:text-stone-300">
            <Loader2 className="h-5 w-5 animate-spin" />
            {isEn ? 'One moment…' : 'Un momento…'}
          </p>
        ) : (
          <div className="relief flex items-center gap-4">
            <FoodPicture foodId={activePet?.type === 'cat' ? 'gato' : 'perro'} className="h-24 w-24 shrink-0" />
            <p role="status" className="text-base leading-snug text-stone-700 dark:text-stone-300">
              {isSuccess
                ? (isEn ? 'Your opinion helps us improve NutriPet.' : 'Tu opinión nos ayuda a mejorar NutriPet.')
                : (isEn ? 'Only one per account is allowed. Thank you for helping us improve.' : 'Solo se puede enviar una por cuenta. Gracias por ayudarnos a mejorar.')}
            </p>
          </div>
        )}
      </Dialog>
    );
  }

  const ratingText = isEn
    ? ['', 'I did not like it', 'Could be better', 'It is fine', 'Very good', 'I love it']
    : ['', 'No me gustó', 'Puede mejorar', 'Está bien', 'Muy buena', 'Me encanta'];
  const topics: Array<[typeof category, string]> = [
    ['general', isEn ? 'General opinion' : 'Opinión general'],
    ['feature', isEn ? 'An idea' : 'Una idea'],
    ['recipe', isEn ? 'Food amounts' : 'Las porciones'],
    ['bug', isEn ? 'Something fails' : 'Algo falla']
  ];

  return (
    <Dialog
      title={isEn ? 'What do you think of NutriPet?' : '¿Qué te parece NutriPet?'}
      onClose={onClose}
      isEn={isEn}
      onSubmit={handleSubmit}
      footer={
        <>
          {errorMessage && <p role="alert" className="text-sm font-bold text-[#c0281f] dark:text-[#ffb4ac]">{errorMessage}</p>}
          <button type="submit" disabled={isSubmitting} className={`${BTN} w-full min-h-14!`}>
            {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
            {isSubmitting ? (isEn ? 'Sending…' : 'Enviando…') : (isEn ? 'Send my opinion' : 'Enviar mi opinión')}
          </button>
        </>
      }
    >
      <div>
        <div role="group" aria-label={isEn ? 'Rating' : 'Calificación'} className="-ml-1.5 flex" onMouseLeave={() => setHoverRating(0)}>
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              type="button"
              aria-pressed={rating === star}
              aria-label={isEn ? `${star} of 5: ${ratingText[star]}` : `${star} de 5: ${ratingText[star]}`}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              className="flex h-14 w-14 items-center justify-center rounded-xl cursor-pointer"
            >
              <Star className={`h-10 w-10 ${(hoverRating || rating) >= star ? 'fill-[#f2b632] text-[#d9981a]' : 'text-stone-400 dark:text-stone-600'}`} strokeWidth={1.5} />
            </button>
          ))}
        </div>
        <p className="mt-1 text-base font-bold text-stone-900 dark:text-stone-100">{ratingText[hoverRating || rating]}</p>
      </div>

      <div role="group" aria-label={isEn ? 'What is it about?' : '¿De qué se trata?'}>
        <p className="mb-1.5 text-sm font-bold text-stone-800 dark:text-stone-200">{isEn ? 'What is it about?' : '¿De qué se trata?'}</p>
        <div className="grid grid-cols-2 gap-2">
          {topics.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={category === id}
              onClick={() => setCategory(id)}
              className={`min-h-12 rounded-xl border px-3 text-left text-sm font-bold text-stone-900 dark:text-stone-100 cursor-pointer ${
                category === id
                  ? 'border-stone-900 dark:border-stone-100 ring-1 ring-stone-900 dark:ring-stone-100'
                  : 'border-stone-300 dark:border-stone-600 hover:border-stone-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <Field label={isEn ? 'Tell us more' : 'Cuéntanos'} hint={`${comment.length} / ${MAX_COMMENT_LENGTH}`}>
        <textarea
          rows={4}
          maxLength={MAX_COMMENT_LENGTH}
          value={comment}
          onChange={e => setComment(e.target.value.slice(0, MAX_COMMENT_LENGTH))}
          placeholder={isEn ? 'What do you like? What would you change?' : '¿Qué te gusta? ¿Qué cambiarías?'}
          className={`${INPUT} py-3 leading-relaxed`}
        />
      </Field>
    </Dialog>
  );
};
