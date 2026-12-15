import { useState } from 'react';
import { CheckCircle2, Inbox, Pencil, Plus, Trash2, X } from 'lucide-react';
import { TaskItem } from './TaskItem';

/**
 * Main task sheet displaying the active list header, quick-add form, feedback toast,
 * task list, and empty / all-done states.
 *
 * @param {object} props
 * @param {{id: string, name: string, tasks: Array<{id: number, text: string, done: boolean}>} | null} props.activeList
 * @param {string | null} props.toastMessage
 * @param {() => void} props.onDismissToast
 * @param {(text: string) => void} props.onAddTask
 * @param {(taskId: number, done: boolean) => void} props.onToggleTask
 * @param {(taskId: number, nextText: string) => void} props.onEditTask
 * @param {(taskId: number) => void} props.onDeleteTask
 * @param {() => void} props.onOpenRenameModal
 * @param {() => void} props.onOpenDeleteModal
 */
export function TaskSheet({
  activeList,
  toastMessage,
  onDismissToast,
  onAddTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onOpenRenameModal,
  onOpenDeleteModal,
}) {
  const [newTaskText, setNewTaskText] = useState('');

  const tasks = activeList ? activeList.tasks : [];
  const openCount = tasks.filter((task) => !task.done).length;
  const allDone = tasks.length > 0 && openCount === 0;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed || !activeList) return;
    onAddTask(trimmed);
    setNewTaskText('');
  }

  return (
    <main className="p-gutter-xl sm:p-section flex flex-col gap-gutter-xl">
      {/* List Header */}
      <div className="flex flex-wrap items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-lg">
        <div>
          <div className="flex items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {activeList ? activeList.name : 'No list selected'}
            </h1>
            <span className="inline-flex items-center shrink-0 px-gutter-md py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums">
              {openCount} open
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            Click a task to mark it done, or edit its text inline.
          </p>
        </div>

        {activeList && (
          <div className="flex items-center gap-gutter-xs">
            <button
              type="button"
              onClick={onOpenRenameModal}
              className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-md rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <Pencil className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Rename</span>
            </button>
            <button
              type="button"
              onClick={onOpenDeleteModal}
              className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-md rounded-full text-light-error hover:bg-light-error-container/50 font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error"
            >
              <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Delete list</span>
            </button>
          </div>
        )}
      </div>

      {/* Quick-Add Task Form */}
      <form onSubmit={handleSubmit} className="flex items-center gap-gutter-sm">
        <label htmlFor="new-task-input" className="sr-only">
          Add a new task
        </label>
        <input
          id="new-task-input"
          type="text"
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          disabled={!activeList}
          placeholder="Add a task to this list…"
          className="flex-1 min-w-0 min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!activeList}
          className="inline-flex items-center justify-center gap-gutter-xs shrink-0 min-h-[44px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-50"
        >
          <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Add task</span>
        </button>
      </form>

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-sm rounded-md bg-light-secondary-container text-light-on-secondary-container border border-light-secondary/30"
        >
          <div className="flex items-center gap-gutter-sm">
            <CheckCircle2 className="w-[18px] h-[18px] text-light-secondary shrink-0" aria-hidden="true" />
            <span className="font-body text-body-sm text-light-on-secondary-container">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={onDismissToast}
            aria-label="Dismiss"
            className="text-light-on-secondary-container hover:opacity-75"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Task Items List */}
      {tasks.length > 0 ? (
        <ul className="flex flex-col gap-gutter-sm">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={onToggleTask}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))}
        </ul>
      ) : (
        <div className="my-auto py-section px-gutter-xl rounded-lg bg-light-surface-container-low border border-dashed border-light-outline-variant text-center flex flex-col items-center gap-gutter-sm">
          <Inbox className="w-9 h-9 text-light-on-surface-variant" aria-hidden="true" />
          <h3 className="font-title text-title-md text-light-on-surface">This list is empty</h3>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Add your first task above to get started.
          </p>
        </div>
      )}

      {/* All Tasks Completed Banner */}
      {allDone && (
        <div className="py-gutter-lg px-gutter-xl rounded-lg bg-light-secondary-container/60 border border-light-secondary/30 flex items-center gap-gutter-md">
          <CheckCircle2 className="w-7 h-7 text-light-secondary shrink-0" aria-hidden="true" />
          <div>
            <h3 className="font-title text-title-md text-light-on-secondary-container">Everything is done</h3>
            <p className="font-body text-body-sm text-light-on-secondary-container">
              All tasks in this list are complete. Reopen one anytime or add something new.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
