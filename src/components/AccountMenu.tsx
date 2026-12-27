import React from 'react';
import type { User } from 'firebase/auth';
import { ChevronRight, Compass, Crown, Loader2, LogOut, ShieldCheck, Star, Trash2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LIST, Segmented } from './salud/ui';

interface AccountMenuProps {
  user: User | null;
  /** Lo que se lee junto a "Mi plan": Activo, 12 días o Gratis. */
  planStatus: string;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  onOpenPlan?: () => void;
  onOpenFeedback: () => void;
  onOpenAdmin?: () => void;
  onSignOut: () => void;
  onDeleteAccount: () => void;
  isDeletingAccount: boolean;
  onClose: () => void;
}

export const UserAvatar: React.FC<{ user: User; className: string }> = ({ user, className }) => (
  <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e6dfd2] dark:bg-stone-700 font-bold text-stone-900 dark:text-stone-100 ${className}`}>
    {user.photoURL
      ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
      : (user.displayName || user.email || 'N').charAt(0).toUpperCase()}
  </span>
);

const ROW =
  'flex min-h-12 w-full items-center gap-3 text-left text-base font-bold text-stone-900 dark:text-stone-100 cursor-pointer hover:underline underline-offset-4 disabled:opacity-50';

/** Cuenta y preferencias: se abre desde la foto del usuario o la rueda. */
export const AccountMenu: React.FC<AccountMenuProps> = ({
  user, planStatus, darkMode, onToggleDarkMode, onOpenPlan, onOpenFeedback, onOpenAdmin, onSignOut, onDeleteAccount, isDeletingAccount, onClose
}) => {
  const { lang, setLanguage, isEn } = useLanguage();
  const run = (action: () => void) => () => {
    onClose();
    action();
  };

  const rows: Array<[string, React.ComponentType<{ className?: string }>, string, () => void, string?]> = [
    ...(user && onOpenPlan ? [['plan', Crown, isEn ? 'My plan' : 'Mi plan', onOpenPlan, planStatus] as [string, typeof Crown, string, () => void, string]] : []),
    ['tour', Compass, isEn ? 'See how it works' : 'Ver cómo funciona', () => window.dispatchEvent(new Event('nutripet_start_tour'))],
    ['feedback', Star, isEn ? 'Give your opinion' : 'Dar tu opinión', onOpenFeedback],
    ...(onOpenAdmin ? [['admin', ShieldCheck, isEn ? 'Admin panel' : 'Panel de administrador', onOpenAdmin] as [string, typeof Crown, string, () => void]] : [])
  ];

  return (
    <div className="absolute right-0 top-full z-50 mt-2 max-h-[calc(100dvh-6rem)] w-[21rem] max-w-[calc(100vw-1.5rem)] overflow-y-auto overscroll-contain rounded-3xl border border-[#d8cdb9] dark:border-white/12 bg-[#ffffff] dark:bg-[#161e19] p-5 shadow-[0_18px_40px_rgba(68,48,20,0.22)] animate-fade-in">
      {user && (
        <div className="mb-4 flex items-center gap-3">
          <UserAvatar user={user} className="h-12 w-12 text-lg" />
          <div className="min-w-0">
            {user.displayName && <p className="font-heading text-lg font-extrabold leading-tight text-stone-900 dark:text-stone-100 break-words">{user.displayName}</p>}
            {user.email && <p className="text-sm text-stone-600 dark:text-stone-400 [overflow-wrap:anywhere]">{user.email}</p>}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Segmented<'es' | 'en'>
          value={lang}
          onChange={setLanguage}
          label={isEn ? 'Language' : 'Idioma'}
          options={[['es', 'Español'], ['en', 'English']]}
        />
        {onToggleDarkMode && (
          <Segmented<'light' | 'dark'>
            value={darkMode ? 'dark' : 'light'}
            onChange={mode => (mode === 'dark') !== Boolean(darkMode) && onToggleDarkMode()}
            label={isEn ? 'Appearance' : 'Apariencia'}
            options={[['light', isEn ? 'Light' : 'Claro'], ['dark', isEn ? 'Dark' : 'Oscuro']]}
          />
        )}
      </div>

      <ul className={`mt-3 ${LIST}`}>
        {rows.map(([id, Icon, label, action, detail]) => (
          <li key={id}>
            <button type="button" onClick={run(action)} className={ROW}>
              <Icon className="h-5 w-5 shrink-0" />
              <span className="min-w-0 flex-1">{label}</span>
              {detail && <span className="text-sm font-semibold text-stone-600 dark:text-stone-400">{detail}</span>}
              <ChevronRight className="h-4 w-4 shrink-0 text-stone-500" />
            </button>
          </li>
        ))}
        {user && (
          <li>
            <button type="button" onClick={run(onSignOut)} className={ROW}>
              <LogOut className="h-5 w-5 shrink-0" />
              {isEn ? 'Sign out' : 'Cerrar sesión'}
            </button>
          </li>
        )}
        {user && (
          <li>
            <button type="button" onClick={run(onDeleteAccount)} disabled={isDeletingAccount} className={`${ROW} text-sm! text-[#c0281f]! dark:text-[#ffb4ac]!`}>
              {isDeletingAccount ? <Loader2 className="h-5 w-5 shrink-0 animate-spin" /> : <Trash2 className="h-5 w-5 shrink-0" />}
              {isEn ? 'Delete account and data' : 'Eliminar cuenta y datos'}
            </button>
          </li>
        )}
      </ul>
    </div>
  );
};
