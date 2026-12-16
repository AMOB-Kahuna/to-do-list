export function mapAuthError(error) {
  const message = error?.message ?? '';

  if (/already (registered|exists)/i.test(message)) {
    return 'An account with this email already exists.';
  }
  if (/invalid (login|credential)/i.test(message)) {
    return 'Incorrect email or password. Try again or reset your password.';
  }
  if (/email not confirmed|confirm your email/i.test(message)) {
    return 'Please confirm your email before signing in.';
  }
  if (/rate limit/i.test(message)) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (message) return message;

  return 'Something went wrong. Please try again.';
}
