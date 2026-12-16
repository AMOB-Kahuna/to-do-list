import { useEffect, useRef } from 'react';
import { Trash2 } from 'lucide-react';

/**
 * Confirmation alert dialog before permanently deleting a task list.
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {string} props.listName
 * @param {number} props.taskCount
 * @param {() => void} props.onClose
 * @param {() => void} props.onConfirm
 */
export function DeleteListModal({ isOpen, listName, taskCount, onClose, onConfirm }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      onClose={onClose}
      className="m-auto w-full max-w-md rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-xl text-light-on-surface dark:text-dark-on-surface backdrop:bg-light-on-surface/40 dark:backdrop:bg-black/60"
    >
      <header className="flex items-center gap-gutter-md mb-gutter-md">
        <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container">
          <Trash2 className="w-5 h-5" aria-hidden="true" />
        </span>
        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Delete &ldquo;{listName}&rdquo;?
        </h2>
      </header>

      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xl">
        This permanently removes &ldquo;{listName}&rdquo; and its {taskCount} tasks.
      </p>

      <footer className="flex items-center justify-end gap-gutter-sm">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-full bg-light-surface-container-high text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-highest dark:bg-dark-surface-container-high dark:text-dark-on-surface dark:hover:bg-dark-surface-bright"
        >
          <span>Keep list</span>
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex items-center justify-center min-h-[44px] px-gutter-xl rounded-full bg-light-error text-light-on-error font-label text-label-lg hover:opacity-90 dark:bg-dark-error dark:text-dark-on-error"
        >
          <span>Delete list</span>
        </button>
      </footer>
    </dialog>
  );
}
