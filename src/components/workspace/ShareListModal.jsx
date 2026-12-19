import { useEffect, useRef, useState } from 'react';
import { Users, X } from 'lucide-react';
import { fetchListMembers, shareListByEmail } from '../../services/listService';

function displayName(member) {
  return member.username || member.email?.split('@')[0] || 'Member';
}

function initials(name) {
  return name
    .split(' ')
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function ShareListModal({ listId, onClose }) {
  const dialogRef = useRef(null);
  const [email, setEmail] = useState('');
  const [members, setMembers] = useState([]);
  const [message, setMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    let active = true;

    async function loadMembers() {
      try {
        const data = await fetchListMembers(listId);
        if (active) setMembers(data);
      } catch (error) {
        console.error(error);
        if (active) setMessage({ type: 'error', text: 'Could not load members.' });
      }
    }

    loadMembers();

    return () => {
      active = false;
    };
  }, [listId]);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || isSubmitting) return;

    setIsSubmitting(true);
    setMessage(null);

    try {
      await shareListByEmail(listId, trimmed);
      setEmail('');

      try {
        const updated = await fetchListMembers(listId);
        setMembers(updated);
      } catch (refreshError) {
        console.error(refreshError);
      }

      setMessage({ type: 'success', text: 'List shared successfully.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message ?? 'Could not share the list.' });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-auto w-full max-w-md rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-xl text-light-on-surface dark:text-dark-on-surface backdrop:bg-light-on-surface/40 dark:backdrop:bg-black/60"
    >
      <header className="flex items-start justify-between gap-gutter-md mb-gutter-lg">
        <div className="flex items-center gap-gutter-md">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container">
            <Users className="w-5 h-5" aria-hidden="true" />
          </span>
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Share list
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-lg">
        Invite someone by email. They&apos;ll be able to edit tasks in this list.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            Email
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20 dark:focus:ring-dark-primary/20 focus:outline-none disabled:opacity-50"
          />
        </label>

        {message && (
          <p
            role={message.type === 'error' ? 'alert' : 'status'}
            className={`font-body text-body-sm ${
              message.type === 'error'
                ? 'text-light-error dark:text-dark-error'
                : 'text-light-secondary dark:text-dark-secondary'
            }`}
          >
            {message.text}
          </p>
        )}

        <footer className="flex items-center justify-end gap-gutter-sm">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-full bg-light-surface-container-high text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-highest dark:bg-dark-surface-container-high dark:text-dark-on-surface dark:hover:bg-dark-surface-bright"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center min-h-[44px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60 dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container"
          >
            {isSubmitting ? 'Sharing…' : 'Share'}
          </button>
        </footer>
      </form>

      <section className="mt-gutter-lg">
        <h3 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider mb-gutter-sm">
          Members
        </h3>
        {members.length === 0 ? (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No members yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-gutter-xs max-h-48 overflow-auto rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm">
            {members.map((member) => {
              const name = displayName(member);
              return (
                <li
                  key={member.userId}
                  className="flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span className="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {initials(name)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                        {name}
                      </p>
                      <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {member.email ?? 'No email'}
                      </p>
                    </div>
                  </div>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                    {member.role === 'owner'
                      ? 'Owner'
                      : member.role === 'editor'
                        ? 'Editor'
                        : 'Viewer'}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </dialog>
  );
}