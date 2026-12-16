import { CheckSquare, LogOut } from 'lucide-react';
import { ThemeToggle } from '../ui/ThemeToggle';

/**
 * Top account bar displaying the Linen brand mark, active user badge, and sign-out action.
 *
 * @param {object} props
 * @param {string} props.userName - Display name of the signed-in user.
 * @param {() => void} [props.onSignOut] - Optional callback triggered when signing out.
 */
export function WorkspaceHeader({ userName = 'Maya Lin', onSignOut }) {
  const initial = userName.trim().charAt(0).toUpperCase() || 'U';

  return (
    <header className="flex items-center justify-between gap-gutter-md">
      <div className="inline-flex items-center gap-gutter-sm">
        <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary">
          <CheckSquare className="w-5 h-5" aria-hidden="true" />
        </span>
        <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">Linen</span>
      </div>

      <div className="flex items-center gap-gutter-md">
        <div className="hidden sm:flex items-center gap-gutter-sm px-gutter-md py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant dark:bg-dark-surface-container-low dark:border-dark-outline-variant">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm dark:bg-dark-primary dark:text-dark-on-primary">
            {initial}
          </span>
          <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">{userName}</span>
        </div>

        <ThemeToggle />

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-md rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container-high dark:hover:text-dark-on-surface dark:focus-visible:ring-dark-primary"
        >
          <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </header>
  );
}
