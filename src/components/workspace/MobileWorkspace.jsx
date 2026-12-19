import { useState } from 'react'
// import { WorkspaceHeader } from './WorkspaceHeader'
import { TaskSheet } from './TaskSheet'
import MobileSideBar from './MobileSideBar'
import { ThemeToggle } from '../ui/ThemeToggle'
import { List, LogOut } from 'lucide-react'
import { signOutUser } from '../../services/authService'

const MobileWorkspace = ({
  userName,
  lists,
  activeListId,
  onSelectList,
  onOpenCreateModal,
  activeList,
  toastMessage,
  onDismissToast,
  onAddTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onOpenRenameModal,
  onOpenDeleteModal,
}) => {

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <>
      {
        isSidebarOpen &&
        <MobileSideBar
          userName={userName}
          lists={lists}
          activeListId={activeListId}
          onSelectList={onSelectList}
          onOpenCreateModal={onOpenCreateModal}
          setIsSidebarOpen={() => {setIsSidebarOpen(prev => !prev)}}
        />
      }

      <div className="flex flex-col justify-between min-h-dvh bg-light-surface dark:bg-dark-surface">
        <div>
          <TaskSheet
            activeList={activeList}
            toastMessage={toastMessage}
            onDismissToast={onDismissToast}
            onAddTask={onAddTask}
            onToggleTask={onToggleTask}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
            onOpenRenameModal={onOpenRenameModal}
            onOpenDeleteModal={onOpenDeleteModal}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md px-gutter-xl py-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-gutter-xs shrink-0 min-h-10 px-gutter-xl rounded-full bg-light-surface-dim dark:bg-dark-surface-dim text-light-on-background dark:text-dark-on-background font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary disabled:opacity-50"
            onClick={() => {setIsSidebarOpen(prev => !prev)}}
          >
            <List className="w-4 h-4" aria-hidden="true" />
            <span>Switch list ({lists.length})</span>
          </button>

          <div className="flex items-center gap-gutter-sm">
            <ThemeToggle compact />

            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center gap-gutter-xs min-h-10 px-gutter-md rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default MobileWorkspace