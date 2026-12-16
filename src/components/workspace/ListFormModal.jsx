import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

/**
 * Modal dialog for creating a new task list or renaming an existing one.
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {'create' | 'rename'} props.mode
 * @param {string} props.initialName
 * @param {() => void} props.onClose
 * @param {(name: string) => void} props.onSubmit
 */
export function ListFormModal({ isOpen, mode, initialName, onClose, onSubmit }) {
  const dialogRef = useRef(null);
  const [name, setName] = useState(initialName);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-auto w-full max-w-md rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-xl text-light-on-surface dark:text-dark-on-surface backdrop:bg-light-on-surface/40 dark:backdrop:bg-black/60"
    >
      <header className="flex items-start justify-between gap-gutter-md mb-gutter-lg">
        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
          {mode === 'rename' ? 'Rename list' : 'Create a new list'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">List name</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Weekend Groceries"
            className="w-full min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20 dark:focus:ring-dark-primary/20 focus:outline-none"
          />
        </label>

        <footer className="flex items-center justify-end gap-gutter-sm">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-full bg-light-surface-container-high text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-highest dark:bg-dark-surface-container-high dark:text-dark-on-surface dark:hover:bg-dark-surface-bright"
          >
            <span>Cancel</span>
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center min-h-[44px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container"
          >
            <span>{mode === 'rename' ? 'Save name' : 'Create list'}</span>
          </button>
        </footer>
      </form>
    </dialog>
  );
}
