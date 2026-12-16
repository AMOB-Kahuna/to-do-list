import { List, LogOut } from 'lucide-react';

/**
 * Sticky mobile bottom bar with the list switcher and sign-out actions.
 *
 * @param {object} props
 * @param {number} props.listCount
 * @param {() => void} props.onOpenDrawer
 * @param {() => void} props.onSignOut
 */
export function MobileBottomBar({ listCount, onOpenDrawer, onSignOut }) {
  return (
    <footer className="px-gutter-lg py-gutter-md bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
      <button
        type="button"
        onClick={onOpenDrawer}
        className="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg rounded-full bg-light-surface-container-high text-light-on-surface dark:bg-dark-surface-container-high dark:text-dark-on-surface font-label text-label-md"
      >
        <List className="w-[18px] h-[18px]" aria-hidden="true" />
        <span className="font-label text-label-md">Switch list ({listCount})</span>
      </button>
      <button
        type="button"
        onClick={onSignOut}
        className="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-label text-label-md"
      >
        <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
        <span className="font-label text-label-md">Sign out</span>
      </button>
    </footer>
  );
}