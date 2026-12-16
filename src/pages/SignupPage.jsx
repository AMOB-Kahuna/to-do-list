import { useState } from 'react';
import { CheckSquare, Eye, EyeOff, Loader2, LockKeyhole, Mail } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';

const FIELD_BASE =
  'w-full min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20 dark:focus:ring-dark-primary/20 focus:outline-none disabled:opacity-50 transition-colors duration-state-change';
const FIELD_ERROR =
  'border-light-error dark:border-dark-error focus:border-light-error dark:focus:border-dark-error focus:ring-light-error/20 dark:focus:ring-dark-error/20';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignupPage() {
  const { signUp, mapAuthError } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ name: '', email: '', password: '' });
  const [existsError, setExistsError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate() {
    const next = {
      name: '',
      email: '',
      password: '',
    };

    if (!name.trim()) next.name = 'Enter your name.';
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.';
    if (password.length < 8) next.password = 'Password must be at least 8 characters.';

    setErrors(next);
    return Object.values(next).every((value) => value === '');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setExistsError('');
    setSuccessMessage('');

    if (!validate()) return;

    setIsSubmitting(true);
    const result = await signUp(name, email, password);
    setIsSubmitting(false);

    if (!result.ok) {
      setExistsError(result.error ?? mapAuthError({}));
      return;
    }

    setSuccessMessage('Account created! Setting up your workspace…');
    navigate('/', { replace: true });
  }

  return (
    <div className="min-h-[1024px] flex flex-col justify-between px-gutter-lg py-gutter-xl sm:px-gutter-xl">
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div className="inline-flex items-center gap-gutter-sm">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary">
            <CheckSquare className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">Linen</span>
        </div>
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Private personal workspace
        </span>
      </header>

      <main className="w-full max-w-md mx-auto my-section flex flex-col gap-gutter-lg">
        <section className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl sm:p-section shadow-sm">
          <div className="mb-gutter-xl">
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Create your account
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 text-balance">
              Keep your lists and tasks organized in one calm place.
            </p>
          </div>

          {existsError && (
            <div
              role="alert"
              className="mb-gutter-lg flex items-start justify-between gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border border-light-error/30 dark:border-dark-error/30"
            >
              <div className="flex items-start gap-gutter-sm">
                <LockKeyhole className="w-4 h-4 text-light-error dark:text-dark-error shrink-0 mt-0.5" aria-hidden="true" />
                <span className="font-body text-body-sm text-light-on-error-container dark:text-dark-on-error-container">
                  An account with this email already exists.
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/signin')}
                className="font-label text-label-md text-light-on-error-container dark:text-dark-on-error-container underline shrink-0"
              >
                Sign in
              </button>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mb-gutter-lg flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border border-light-secondary/30 dark:border-dark-secondary/30"
            >
              <CheckSquare className="w-5 h-5 text-light-secondary dark:text-dark-secondary shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm text-light-on-secondary-container dark:text-dark-on-secondary-container">
                {successMessage}
              </span>
            </div>
          )}

          <form noValidate className="flex flex-col gap-gutter-lg" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Display name</span>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                placeholder="Maya Lin"
                value={name}
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'signup-name-error' : undefined}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                }}
                className={`${FIELD_BASE} ${errors.name ? FIELD_ERROR : ''}`}
              />
              {errors.name && (
                <span
                  id="signup-name-error"
                  role="alert"
                  className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-light-error dark:text-dark-error"
                >
                  <span className="text-xs" aria-hidden="true">
                    error
                  </span>
                  <span>{errors.name}</span>
                </span>
              )}
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Email address</span>
              <div className="relative flex items-center">
                <Mail
                  className="w-[18px] h-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'signup-email-error' : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  className={`${FIELD_BASE} pl-10 pr-gutter-lg ${errors.email ? FIELD_ERROR : ''}`}
                />
              </div>
              {errors.email && (
                <span
                  id="signup-email-error"
                  role="alert"
                  className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-light-error dark:text-dark-error"
                >
                  <span className="text-xs" aria-hidden="true">
                    error
                  </span>
                  <span>{errors.email}</span>
                </span>
              )}
            </label>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="signup-password" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Password
              </label>
              <div className="relative flex items-center">
                <LockKeyhole
                  className="w-[18px] h-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={password}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'signup-pw-error' : undefined}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  className={`${FIELD_BASE} pl-10 pr-12 ${errors.password ? FIELD_ERROR : ''}`}
                />
                <button
                  id="toggle-signup-pw"
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high absolute right-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                >
                  {showPassword ? (
                    <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" />
                  ) : (
                    <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                  )}
                </button>
              </div>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Use at least 8 characters.
              </span>
              {errors.password && (
                <span
                  id="signup-pw-error"
                  role="alert"
                  className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-light-error dark:text-dark-error"
                >
                  <span className="text-xs" aria-hidden="true">
                    error
                  </span>
                  <span>{errors.password}</span>
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-gutter-sm w-full min-h-[44px] px-gutter-xl py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container dark:focus-visible:ring-dark-primary"
            >
              {isSubmitting && <Loader2 className="w-[18px] h-[18px] animate-spin" aria-hidden="true" />}
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="mt-gutter-xl text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Already have an account?{' '}
            <Link
              type="button"
              to='/signin'
              className="font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-sm"
            >
              Sign in
            </Link>
          </p>
        </section>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center">
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Private by default. Only you can see your lists.
        </p>
      </footer>
    </div>
  );
}

export default SignupPage;