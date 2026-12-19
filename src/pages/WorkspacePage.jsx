import { useEffect, useState } from 'react';
import { DeleteListModal } from '../components/workspace/DeleteListModal';
import { ListFormModal } from '../components/workspace/ListFormModal';
import DesktopWorkspace from '../components/workspace/DesktopWorkspace';
import MobileWorkspace from '../components/workspace/MobileWorkspace';
import { useAuth } from '../hooks/useAuth';
import {
  addTask,
  createList,
  deleteList,
  deleteTask,
  fetchLists,
  renameList,
  toggleTask,
  updateTask,
} from '../services/listService';
import { signOutUser } from '../services/authService';

const TOAST_DURATION_MS = 3000;

export function WorkspacePage() {
  const { user } = useAuth();

  const [lists, setLists] = useState([]);
  const [activeListId, setActiveListId] = useState(null);
  const [listError, setListError] = useState(null);
  const [loadedKey, setLoadedKey] = useState(null);
  const [toast, setToast] = useState(null);
  const toastMessage = toast?.message ?? null;
  const [listModal, setListModal] = useState({ isOpen: false, mode: 'create' });
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const activeList = lists.find((list) => list.id === activeListId) ?? null;
  const userName =
    user?.user_metadata?.username || user?.email?.split('@')[0] || 'Guest';
  const dataKey = user?.id ? `${user.id}:${reloadKey}` : null;
  const isLoadingLists = Boolean(dataKey) && loadedKey !== dataKey;

  useEffect(() => {
    if (!user?.id) return;

    const key = `${user.id}:${reloadKey}`;
    let active = true;

    fetchLists(user.id)
      .then((nextLists) => {
        if (!active) return;
        setLists(nextLists);
        setActiveListId((current) =>
          current && nextLists.some((list) => list.id === current)
            ? current
            : nextLists[0]?.id ?? null
        );
        setListError(null);
        setLoadedKey(key);
      })
      .catch((error) => {
        if (!active) return;
        console.error(error);
        setListError('Could not load your lists.');
        setLoadedKey(key);
      });

    return () => {
      active = false;
    };
  }, [user?.id, reloadKey]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  function showToast(message) {
    setToast({ message });
  }

  function updateListTasks(listId, updater) {
    setLists((prev) =>
      prev.map((list) =>
        list.id === listId ? { ...list, tasks: updater(list.tasks) } : list
      )
    );
  }

  async function handleAddTask(text) {
    if (!activeList || !user?.id) return false;

    try {
      const newTask = await addTask(user.id, activeList.id, text);
      updateListTasks(activeList.id, (tasks) => [newTask, ...tasks]);
      showToast('Task added.');
      return true;
    } catch (error) {
      console.error(error);
      showToast('Could not add the task.');
      return false;
    }
  }

  async function handleToggleTask(taskId, done) {
    const list = activeList;
    if (!list || !user?.id) return;

    const task = list.tasks.find((item) => item.id === taskId);
    if (!task) return;

    updateListTasks(list.id, (tasks) =>
      tasks.map((item) => (item.id === taskId ? { ...item, done } : item))
    );

    try {
      const saved = await toggleTask(taskId, done);
      updateListTasks(list.id, (tasks) =>
        tasks.map((item) => (item.id === taskId ? saved : item))
      );
      showToast(done ? 'Task marked done.' : 'Task reopened.');
    } catch (error) {
      console.error(error);
      updateListTasks(list.id, (tasks) =>
        tasks.map((item) => (item.id === taskId ? task : item))
      );
      showToast('Could not update the task.');
    }
  }

  async function handleEditTask(taskId, nextText) {
    const list = activeList;
    if (!list || !user?.id) return;
    if (!list.tasks.some((item) => item.id === taskId)) return;

    try {
      const saved = await updateTask(taskId, nextText);
      updateListTasks(list.id, (tasks) =>
        tasks.map((item) => (item.id === taskId ? saved : item))
      );
      showToast('Task updated.');
    } catch (error) {
      console.error(error);
      showToast('Could not update the task.');
    }
  }

  async function handleDeleteTask(taskId) {
    const list = activeList;
    if (!list || !user?.id) return;
    if (!list.tasks.some((item) => item.id === taskId)) return;

    try {
      await deleteTask(taskId);
      updateListTasks(list.id, (tasks) =>
        tasks.filter((item) => item.id !== taskId)
      );
      showToast('Task deleted.');
    } catch (error) {
      console.error(error);
      showToast('Could not delete the task.');
    }
  }

  async function handleListModalSubmit(name) {
    if (!user?.id) return;

    try {
      if (listModal.mode === 'rename' && activeList) {
        const updated = await renameList(activeList.id, name);
        setLists((prev) =>
          prev.map((list) =>
            list.id === activeList.id ? { ...list, name: updated.name } : list
          )
        );
        showToast('List renamed.');
      } else {
        const newList = await createList(user.id, name);
        setLists((prev) => [...prev, newList]);
        setActiveListId(newList.id);
        showToast('List created.');
      }

      setListModal({ isOpen: false, mode: 'create' });
    } catch (error) {
      console.error(error);
      showToast('Could not save the list.');
    }
  }

  async function handleConfirmDeleteList() {
    if (!activeList || !user?.id) return;

    try {
      await deleteList(activeList.id);
      const remaining = lists.filter((list) => list.id !== activeList.id);
      setLists(remaining);
      setActiveListId(remaining[0]?.id ?? null);
      setIsDeleteModalOpen(false);
      showToast('List deleted.');
    } catch (error) {
      console.error(error);
      showToast('Could not delete the list.');
    }
  }

  if (isLoadingLists) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface px-gutter-lg dark:bg-dark-surface">
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading your lists…
        </p>
      </div>
    );
  }

  if (listError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-gutter-md bg-light-surface px-gutter-lg dark:bg-dark-surface">
        <p className="font-body text-body-md text-light-error dark:text-dark-error">
          {listError}
        </p>
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className="inline-flex items-center justify-center min-h-[44px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className='hidden md:block'>
        <DesktopWorkspace
          userName={userName}
          lists={lists}
          activeListId={activeList?.id ?? null}
          onSelectList={setActiveListId}
          onOpenCreateModal={() => setListModal({ isOpen: true, mode: 'create' })}
          activeList={activeList}
          toastMessage={toastMessage}
          onDismissToast={() => setToast(null)}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
          onOpenRenameModal={() => setListModal({ isOpen: true, mode: 'rename' })}
          onOpenDeleteModal={() => setIsDeleteModalOpen(true)}
          onSignOut={signOutUser}
        />
      </div>

      <div className='md:hidden'>
        <MobileWorkspace
          userName={userName}
          lists={lists}
          activeListId={activeList?.id ?? null}
          onSelectList={setActiveListId}
          onOpenCreateModal={() => setListModal({ isOpen: true, mode: 'create' })}
          activeList={activeList}
          toastMessage={toastMessage}
          onDismissToast={() => setToast(null)}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
          onOpenRenameModal={() => setListModal({ isOpen: true, mode: 'rename' })}
          onOpenDeleteModal={() => setIsDeleteModalOpen(true)}
          onSignOut={signOutUser}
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