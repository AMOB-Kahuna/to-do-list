import React, { useState } from 'react'
// import { WorkspaceHeader } from './WorkspaceHeader'
import { ListsSidebar } from './ListsSidebar'
import { TaskSheet } from './TaskSheet'
import MobileSideBar from './MobileSideBar'
import { List, LogOut } from 'lucide-react'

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
  onSignOut,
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

      <div className="flex flex-col justify-between min-h-dvh bg-white">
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

        <div className="flex items-center justify-between gap-gutter-md px-gutter-xl py-gutter-lg border-t border-light-outline-variant bg-light-surface-container-low">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-gutter-xs shrink-0 min-h-10 px-gutter-xl rounded-full bg-light-surface-dim text-light-on-background font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-50"
            onClick={() => {setIsSidebarOpen(prev => !prev)}}
          >
            <List className="w-4 h-4" aria-hidden="true" />
            <span>Switch list ({lists.length})</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-gutter-xs min-h-10 px-gutter-md rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </>
  )
}

export default MobileWorkspace