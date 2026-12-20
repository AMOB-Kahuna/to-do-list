import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckSquare, Eye, EyeOff, Loader2, LockKeyhole, Mail, SquareTerminal, Globe } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const FIELD_BASE =
  'w-full min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20 dark:focus:ring-dark-primary/20 focus:outline-none disabled:opacity-50 transition-colors duration-state-change';
const FIELD_ERROR =
  'border-light-error dark:border-dark-error focus:border-light-error dark:focus:border-dark-error focus:ring-light-error/20 dark:focus:ring-dark-error/20';

const OAUTH_BUTTON =
  'inline-flex items-center justify-center gap-gutter-lg min-h-[44px] px-gutter-md rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary';

export function SigninPage() {
  const { signIn, signInWithGoogle, mapAuthError } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  function validate() {
    const next = { email: '', password: '' };

    if (!email.trim()) next.email = 'Enter your email or username.';
    if (!password.trim()) next.password = 'Enter your password.';

    setErrors(next);
    return Object.values(next).every((value) => value === '');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage('');

    if (!validate()) return;

    setIsSubmitting(true);
    const result = await signIn(email, password);
    setIsSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.error ?? mapAuthError({}));
      return;
    }

    setSuccessMessage('Signed in. Opening your workspace…');
    navigate('/', { replace: true });
  }

  async function handleGoogleSignIn() {
    setErrorMessage('');
    setIsGoogleSubmitting(true);

    const result = await signInWithGoogle();
    setIsGoogleSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.error ?? mapAuthError({}));
    }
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
        <div role="alert" className="flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant">
          <LockKeyhole className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
          <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
            You’re signed out. Sign in to view your personal lists and tasks.
          </span>
        </div>

        <section className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl sm:p-section shadow-sm">
          <div className="mb-gutter-xl">
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Welcome back
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Sign in to pick up where you left off.
            </p>
          </div>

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

          {errorMessage && (
            <div
              role="alert"
              className="mb-gutter-lg flex items-start gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border border-light-error/30 dark:border-dark-error/30"
            >
              <LockKeyhole className="w-5 h-5 text-light-error dark:text-dark-error shrink-0 mt-0.5" aria-hidden="true" />
              <span className="font-body text-body-sm text-light-on-error-container dark:text-dark-on-error-container">
                {errorMessage}
              </span>
            </div>
          )}

          <form noValidate className="flex flex-col gap-gutter-lg" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Email or username
              </span>
              <div className="relative flex items-center">
                <Mail
                  className="w-[18px] h-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  placeholder="maya@linen.app"
                  value={email}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'login-email-error' : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  className={`${FIELD_BASE} pl-10 pr-gutter-lg ${errors.email ? FIELD_ERROR : ''}`}
                />
              </div>
              {errors.email && (
                <span
                  id="login-email-error"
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
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Password
                </label>
                <a
                  href="#reset-password"
                  className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-sm"
                >
                  Forgot password?
                </a>
              </div>
              <div className="relative flex items-center">
                <LockKeyhole
                  className="w-[18px] h-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-password-error' : undefined}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  className={`${FIELD_BASE} pl-10 pr-12 ${errors.password ? FIELD_ERROR : ''}`}
                />
                <button
                  id="toggle-login-pw"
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
              {errors.password && (
                <span
                  id="login-password-error"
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

            <label className="inline-flex items-center gap-gutter-sm min-h-[36px] cursor-pointer">
              <input
                type="checkbox"
                checked={keepSignedIn}
                onChange={(e) => setKeepSignedIn(e.target.checked)}
                className="w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline text-light-primary dark:text-dark-primary focus:ring-light-primary dark:focus:ring-dark-primary"
              />
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Keep me signed in across refreshes
              </span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-gutter-sm w-full min-h-[44px] px-gutter-xl py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container dark:focus-visible:ring-dark-primary"
            >
              {isSubmitting && <Loader2 className="w-[18px] h-[18px] animate-spin" aria-hidden="true" />}
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="my-gutter-xl flex items-center gap-gutter-md">
            <div className="h-px flex-1 bg-light-outline-variant dark:bg-dark-outline-variant" />
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              or continue with (optional)
            </span>
            <div className="h-px flex-1 bg-light-outline-variant dark:bg-dark-outline-variant" />
          </div>

          <div className="grid">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting || isGoogleSubmitting}
              className={`${OAUTH_BUTTON} disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {isGoogleSubmitting ? (
                <Loader2 className="w-[18px] h-[18px] animate-spin" aria-hidden="true" />
              ) : (
                <Globe className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
              <span>{isGoogleSubmitting ? 'Redirecting…' : 'Google'}</span>
            </button>
          </div>

          <p className="mt-gutter-xl text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            New to Linen?{' '}
            <Link
              type="button"
              to='/signup'
              className="font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-sm"
            >
              Create an account
            </Link>
          </p>
        </section>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center">
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Your lists and tasks are private to your account.
        </p>
      </footer>
    </div>
  );
}

export default SigninPage;