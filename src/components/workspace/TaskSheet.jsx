import { useState } from 'react';
import { CheckCircle2, EllipsisVertical, Inbox, Pencil, Plus, Share2, Trash2, Users, X } from 'lucide-react';
import { TaskItem } from './TaskItem';
import { ShareListModal } from './ShareListModal';

/**
 * Main task sheet displaying the active list header, quick-add form, feedback toast,
 * task list, and empty / all-done states.
 *
 * @param {object} props
 * @param {{id: string, name: string, isOwner: boolean, tasks: Array<{id: string, text: string, done: boolean}>} | null} props.activeList
 * @param {string | null} props.toastMessage
 * @param {() => void} props.onDismissToast
 * @param {(text: string) => Promise<boolean>} props.onAddTask
 * @param {(taskId: string, done: boolean) => void} props.onToggleTask
 * @param {(taskId: string, nextText: string) => void} props.onEditTask
 * @param {(taskId: string) => void} props.onDeleteTask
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
  const [isActiveListOptionOpen, setIsActiveListOptionOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const tasks = activeList ? activeList.tasks : [];
  const openCount = tasks.filter((task) => !task.done).length;
  const allDone = tasks.length > 0 && openCount === 0;

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed || !activeList) return;
    const succeeded = await onAddTask(trimmed);
    if (succeeded) setNewTaskText('');
  }

  return (
    <>
      <main className="md:p-section flex flex-col gap-gutter-xl">
      {/* List Header */}
      <div className="flex items-center md:items-start md:flex-wrap justify-between gap-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant py-gutter-xl px-gutter-xl md:px-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
          <div className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface dark:text-dark-on-surface break-words">
                {activeList ? activeList.name : 'No list selected'}
              </h1>
              <span className="inline-flex items-center shrink-0 px-gutter-md py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md tabular-nums dark:bg-dark-secondary-container dark:text-dark-on-secondary-container">
                {openCount} open
              </span>
              {activeList && !activeList.isOwner && (
                <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm">
                  <Users className="w-4 h-4" aria-hidden="true" />
                  Shared
                </span>
              )}
            </div>
            <p className="not-md:hidden font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Click a task to mark it done, or edit its text inline.
            </p>
          </div>

        {activeList?.isOwner && (
          <button
            className='md:hidden hover:cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high rounded-full p-1.5'
            onClick={() => {setIsActiveListOptionOpen(prev => !prev)}}
          >
            <EllipsisVertical className='w-5 h-5' />
          </button>
        )}

        {activeList?.isOwner && (
          <div className={`flex ${!isActiveListOptionOpen ? "md:items-center md:gap-gutter-xs not-md:hidden" : "absolute top-0 right-0 bottom-0 flex-col mt-18 p-gutter-lg bg-light-surface-container dark:bg-dark-surface-container h-fit shadow-xs shadow-light-on-primary-container rounded-2xl gap-gutter-md mr-gutter-lg"}`}>
            <button
              type="button"
              onClick={onOpenRenameModal}
              className="inline-flex items-center gap-gutter-xs min-h-10 px-gutter-md rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              <Pencil className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Rename</span>
            </button>
            <button
              type="button"
              onClick={() => setIsShareModalOpen(true)}
              className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-md rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              <Share2 className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Share</span>
            </button>
            <button
              type="button"
              onClick={onOpenDeleteModal}
              className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-md rounded-full text-light-error dark:text-dark-error hover:bg-light-error-container/50 dark:hover:bg-dark-error-container/50 font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error dark:focus-visible:ring-dark-error"
            >
              <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Delete list</span>
            </button>
          </div>
        )}
      </div>

      {/* Quick-Add Task Form */}
      <form onSubmit={handleSubmit} className="flex items-center gap-gutter-sm px-gutter-lg md:px-0">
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
          className="flex-1 min-w-0 min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20 dark:focus:ring-dark-primary/20 focus:outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!activeList}
          className="inline-flex items-center justify-center gap-gutter-xs shrink-0 min-h-[44px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-50 dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container dark:focus-visible:ring-dark-primary"
        >
          <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Add task</span>
        </button>
      </form>

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-sm rounded-md bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border border-light-secondary/30 dark:border-dark-secondary/30"
        >
          <div className="flex items-center gap-gutter-sm">
            <CheckCircle2 className="w-[18px] h-[18px] text-light-secondary dark:text-dark-secondary shrink-0" aria-hidden="true" />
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
        <ul className="flex flex-col gap-gutter-sm px-gutter-lg md:px-0">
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
        <div className="my-auto py-section px-gutter-xl rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-dashed border-light-outline-variant dark:border-dark-outline-variant text-center flex flex-col items-center gap-gutter-sm">
          <Inbox className="w-9 h-9 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
          <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">This list is empty</h3>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            Add your first task above to get started.
          </p>
        </div>
      )}

      {/* All Tasks Completed Banner */}
      {allDone && (
        <div className="py-gutter-lg px-gutter-xl rounded-lg bg-light-secondary-container/60 dark:bg-dark-secondary-container/60 border border-light-secondary/30 dark:border-dark-secondary/30 flex items-center gap-gutter-md">
          <CheckCircle2 className="w-7 h-7 text-light-secondary dark:text-dark-secondary shrink-0" aria-hidden="true" />
          <div>
            <h3 className="font-title text-title-md text-light-on-secondary-container dark:text-dark-on-secondary-container">Everything is done</h3>
            <p className="font-body text-body-sm text-light-on-secondary-container dark:text-dark-on-secondary-container">
              All tasks in this list are complete. Reopen one anytime or add something new.
            </p>
          </div>
        </div>
      )}
    </main>
    {isShareModalOpen && activeList && (
      <ShareListModal
        listId={activeList.id}
        onClose={() => setIsShareModalOpen(false)}
      />
    )}
  </>
  );
}
