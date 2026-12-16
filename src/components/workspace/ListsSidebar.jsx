import { ListPlus, Plus } from 'lucide-react';

/**
 * Left navigation rail displaying all task lists, open task counts, and list creation triggers.
 *
 * @param {object} props
 * @param {Array<{id: string, name: string, tasks: Array<{id: number, text: string, done: boolean}>}>} props.lists
 * @param {string | null} props.activeListId
 * @param {(id: string) => void} props.onSelectList
 * @param {() => void} props.onOpenCreateModal
 */
export function ListsSidebar({ lists, activeListId, onSelectList, onOpenCreateModal, isSideBarOpen }) {
  return (
    <aside className={!isSideBarOpen ? "bg-light-surface-container-low dark:bg-dark-surface-container border-b md:border-b-0 md:border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-lg h-full" : "h-screen"}>
      <div className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider dark:text-dark-on-surface-variant">
            Your lists
          </h2>
          <button
            type="button"
            onClick={onOpenCreateModal}
            aria-label="Create a new list"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-high text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-highest transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:bg-dark-surface-container-high dark:text-dark-on-surface dark:border-dark-outline-variant dark:hover:bg-dark-surface-bright dark:focus-visible:ring-dark-primary"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        {lists.length > 0 ? (
          <nav aria-label="Task lists" className="flex flex-col gap-gutter-xs">
            {lists.map((list) => {
              const openCount = list.tasks.filter((task) => !task.done).length;
              const isActive = list.id === activeListId;

              return (
                <button
                  key={list.id}
                  type="button"
                  onClick={() => onSelectList(list.id)}
                  className={
                    isActive
? 'w-full flex items-center justify-between gap-gutter-sm min-h-[44px] px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg text-left transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary'
                      : 'w-full flex items-center justify-between gap-gutter-sm min-h-[44px] px-gutter-md py-gutter-sm rounded-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-body text-body-md text-left transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary'
                    }
                  >
                    <span className="truncate">{list.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-label-sm tabular-nums ${
                        isActive
                          ? 'bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container'
                          : 'bg-light-surface-container-highest text-light-on-surface-variant dark:bg-dark-surface-container-highest dark:text-dark-on-surface-variant'
                      }`}
                    >
                    {openCount}
                  </span>
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="rounded-md bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg text-center flex flex-col items-center gap-gutter-sm">
            <ListPlus className="w-7 h-7 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No lists yet. Create one to start organizing tasks.
            </p>
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="inline-flex items-center justify-center gap-gutter-xs min-h-[40px] px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container"
            >
              <span>Create a list</span>
            </button>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenCreateModal}
        className="inline-flex items-center justify-center gap-gutter-xs w-full min-h-[44px] px-gutter-lg rounded-full bg-light-surface-container-high text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-highest transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:bg-dark-surface-container-high dark:text-dark-on-surface dark:border-dark-outline-variant dark:hover:bg-dark-surface-bright dark:focus-visible:ring-dark-primary"
      >
        <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
        <span>New list</span>
      </button>
    </aside>
  );
}
