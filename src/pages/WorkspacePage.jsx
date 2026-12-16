import { useState } from 'react';
import { DeleteListModal } from '../components/workspace/DeleteListModal';
import { ListFormModal } from '../components/workspace/ListFormModal';
import { ListsSidebar } from '../components/workspace/ListsSidebar';
import { TaskSheet } from '../components/workspace/TaskSheet';
import { WorkspaceHeader } from '../components/workspace/WorkspaceHeader';
import DesktopWorkspace from '../components/workspace/DesktopWorkspace';
import MobileWorkspace from '../components/workspace/MobileWorkspace';

const INITIAL_LISTS = [
  {
    id: 'move',
    name: 'Apartment Move',
    tasks: [
      { id: 1, text: 'Confirm elevator booking with building manager', done: false },
      { id: 2, text: 'Label kitchen and fragile boxes', done: false },
      { id: 3, text: 'Transfer internet service to new address', done: false },
      { id: 4, text: 'Pick up packing tape and bubble wrap', done: true },
    ],
  },
  {
    id: 'morning',
    name: 'Morning Routine',
    tasks: [
      { id: 5, text: 'Water balcony herbs', done: true },
      { id: 6, text: 'Review calendar for the day', done: true },
    ],
  },
  {
    id: 'reading',
    name: 'Weekend Reading',
    tasks: [
      { id: 7, text: 'Finish chapter 4 of The Design of Everyday Things', done: false },
      { id: 8, text: 'Reserve library copy of Designing Data-Intensive Apps', done: false },
    ],
  },
  {
    id: 'studio',
    name: 'Studio Supplies',
    tasks: [],
  },
];

/**
 * Desktop workspace page for managing task lists and tasks using the Linen design system.
 */
export function WorkspacePage() {
  const [lists, setLists] = useState(INITIAL_LISTS);
  const [activeListId, setActiveListId] = useState('move');
  const [toastMessage, setToastMessage] = useState(null);
  const [listModal, setListModal] = useState({ isOpen: false, mode: 'create' });
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const activeList = lists.find((list) => list.id === activeListId) ?? lists[0] ?? null;

  function updateActiveListTasks(updater) {
    if (!activeList) return;
    setLists((prev) =>
      prev.map((list) =>
        list.id === activeList.id ? { ...list, tasks: updater(list.tasks) } : list
      )
    );
  }

  function handleAddTask(text) {
    updateActiveListTasks((tasks) => [{ id: Date.now(), text, done: false }, ...tasks]);
    setToastMessage('Task added.');
  }

  function handleToggleTask(taskId, done) {
    updateActiveListTasks((tasks) =>
      tasks.map((task) => (task.id === taskId ? { ...task, done } : task))
    );
    setToastMessage(done ? 'Task marked done.' : 'Task reopened.');
  }

  function handleEditTask(taskId, nextText) {
    updateActiveListTasks((tasks) =>
      tasks.map((task) => (task.id === taskId ? { ...task, text: nextText } : task))
    );
    setToastMessage('Task updated.');
  }

  function handleDeleteTask(taskId) {
    updateActiveListTasks((tasks) => tasks.filter((task) => task.id !== taskId));
    setToastMessage('Task deleted.');
  }

  function handleListModalSubmit(name) {
    if (listModal.mode === 'rename' && activeList) {
      setLists((prev) =>
        prev.map((list) => (list.id === activeList.id ? { ...list, name } : list))
      );
      setToastMessage('List renamed.');
    } else {
      const id = `list-${Date.now()}`;
      setLists((prev) => [...prev, { id, name, tasks: [] }]);
      setActiveListId(id);
      setToastMessage('List created.');
    }
    setListModal({ isOpen: false, mode: 'create' });
  }

  function handleConfirmDeleteList() {
    if (!activeList) return;
    const remaining = lists.filter((list) => list.id !== activeList.id);
    setLists(remaining);
    setActiveListId(remaining[0]?.id ?? null);
    setIsDeleteModalOpen(false);
    setToastMessage('List deleted.');
  }

  return (
    <div>
      <div className='hidden md:block'>
        <DesktopWorkspace
          userName="Maya Lin"
          lists={lists}
          activeListId={activeList?.id ?? null}
          onSelectList={setActiveListId}
          onOpenCreateModal={() => setListModal({ isOpen: true, mode: 'create' })}
          activeList={activeList}
          toastMessage={toastMessage}
          onDismissToast={() => setToastMessage(null)}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
          onOpenRenameModal={() => setListModal({ isOpen: true, mode: 'rename' })}
          onOpenDeleteModal={() => setIsDeleteModalOpen(true)}
        />
      </div>

      <div className='md:hidden'>
        <MobileWorkspace
          userName="Maya Lin"
          lists={lists}
          activeListId={activeList?.id ?? null}
          onSelectList={setActiveListId}
          onOpenCreateModal={() => setListModal({ isOpen: true, mode: 'create' })}
          activeList={activeList}
          toastMessage={toastMessage}
          onDismissToast={() => setToastMessage(null)}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
          onOpenRenameModal={() => setListModal({ isOpen: true, mode: 'rename' })}
          onOpenDeleteModal={() => setIsDeleteModalOpen(true)}
        />
      </div>

      <ListFormModal
        key={listModal.isOpen ? `${listModal.mode}-${activeList?.id ?? 'none'}` : 'closed'}
        isOpen={listModal.isOpen}
        mode={listModal.mode}
        initialName={listModal.mode === 'rename' && activeList ? activeList.name : ''}
        onClose={() => setListModal((prev) => ({ ...prev, isOpen: false }))}
        onSubmit={handleListModalSubmit}
      />

      <DeleteListModal
        isOpen={isDeleteModalOpen}
        listName={activeList?.name ?? ''}
        taskCount={activeList?.tasks.length ?? 0}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDeleteList}
      />
    </div>
  );
}
