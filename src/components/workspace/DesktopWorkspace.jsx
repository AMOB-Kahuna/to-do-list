import { WorkspaceHeader } from './WorkspaceHeader'
import { ListsSidebar } from './ListsSidebar'
import { TaskSheet } from './TaskSheet'

const DesktopWorkspace = ({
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
  return (
    <div className="min-h-screen flex flex-col px-gutter-lg py-gutter-xl sm:px-gutter-xl max-w-6xl mx-auto gap-gutter-lg">
      <WorkspaceHeader userName={userName} />
      
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] flex-1 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden shadow-sm">
        <ListsSidebar
          lists={lists}
          activeListId={activeListId}
          onSelectList={onSelectList}
          onOpenCreateModal={onOpenCreateModal}
        />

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
    </div>
  )
}

export default DesktopWorkspace