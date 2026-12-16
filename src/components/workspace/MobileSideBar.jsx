import { CheckSquare, ClosedCaption, LogOut, X } from 'lucide-react';
import React from 'react'
import { ListsSidebar } from './ListsSidebar';

const MobileSideBar = ({ userName, onSignOut, lists, activeListId, onSelectList, onOpenCreateModal, setIsSidebarOpen}) => {
  const initial = userName.trim().charAt(0).toUpperCase() || 'U';

  return (
    <>
      <div className='absolute z-10 w-screen h-screen top-0 left-0 bg-light-on-surface-variant/40' onClick={setIsSidebarOpen}></div>
      <header className="absolute z-20 top-0 right-0 bottom-0 left-0 flex flex-col justify-between gap-gutter-lg bg-light-surface-container-low w-[70%] px-gutter-lg py-gutter-xl">
        <div className="inline-flex items-center justify-between gap-gutter-sm">
          <div className='flex gap-gutter-sm items-center'>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-light-primary text-light-on-primary">
              <CheckSquare className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-title-lg text-light-on-surface">Your lists</span>
          </div>
          <button
            onClick={setIsSidebarOpen}
          >
            <X className='w-5 h-5 hover:cursor-pointer' />
          </button>
        </div>

        <ListsSidebar
          lists={lists}
          activeListId={activeListId}
          onSelectList={onSelectList}
          onOpenCreateModal={onOpenCreateModal}
        />

        <div className="flex items-center justify-between gap-gutter-md">
          <div className="md:hidden flex items-center gap-gutter-sm px-gutter-md py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
              {initial}
            </span>
            <span className="font-body text-body-sm text-light-on-surface">{userName}</span>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-md rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      </header>
    </>
  )
}

export default MobileSideBar