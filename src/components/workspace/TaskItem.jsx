import { useState } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';

/**
 * Individual task row supporting completion toggle, inline text editing, and deletion.
 *
 * @param {object} props
 * @param {{id: number, text: string, done: boolean}} props.task
 * @param {(taskId: number, done: boolean) => void} props.onToggle
 * @param {(taskId: number, nextText: string) => void} props.onEdit
 * @param {(taskId: number) => void} props.onDelete
 */
export function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(task.text);

  function startEditing() {
    setDraftText(task.text);
    setIsEditing(true);
  }

  function cancelEditing() {
    setDraftText(task.text);
    setIsEditing(false);
  }

  function saveEditing(e) {
    e.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed) {
      cancelEditing();
      return;
    }
    if (trimmed !== task.text) {
      onEdit(task.id, trimmed);
    }
    setIsEditing(false);
  }

  return (
    <li
      className={
        task.done
          ? 'flex items-center justify-between gap-gutter-md min-h-[52px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant/60'
          : 'flex items-center justify-between gap-gutter-md min-h-[52px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-outline transition-colors duration-state-change'
      }
    >
      {isEditing ? (
        <form onSubmit={saveEditing} className="flex items-center gap-gutter-sm flex-1">
          <input
            type="text"
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') cancelEditing();
            }}
            autoFocus
            aria-label="Edit task text"
            className="flex-1 min-w-0 min-h-[36px] px-gutter-md py-1 rounded-md bg-light-surface-container-lowest border border-light-primary text-light-on-surface font-body text-body-md focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Save task"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
          >
            <Check className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={cancelEditing}
            aria-label="Cancel editing"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high transition-colors duration-state-change"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </form>
      ) : (
        <>
          <label className="flex items-center gap-gutter-md flex-1 cursor-pointer">
            <input
              type="checkbox"
              checked={task.done}
              onChange={(e) => onToggle(task.id, e.target.checked)}
              className="w-5 h-5 rounded-sm border-2 border-light-outline text-light-secondary focus:ring-2 focus:ring-light-primary"
            />
            <span
              className={
                task.done
                  ? 'font-body text-body-md text-light-on-surface-variant line-through'
                  : 'font-body text-body-md text-light-on-surface'
              }
            >
              {task.text}
            </span>
          </label>

          <div className="flex items-center gap-gutter-xs">
            <button
              type="button"
              onClick={startEditing}
              aria-label={`Edit ${task.text}`}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high transition-colors duration-state-change"
            >
              <Pencil className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              aria-label={`Delete ${task.text}`}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors duration-state-change"
            >
              <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </li>
  );
}
