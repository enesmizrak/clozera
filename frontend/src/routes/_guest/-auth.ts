/** Where Better Auth sends people after they open an email verification link. */
export const EMAIL_VERIFIED_PATH = '/email-verified'

/** The verification link target, carrying a safe post-login destination when there is one. */
export function verificationCallbackURL(redirect: string | null): string {
  return redirect ? `${EMAIL_VERIFIED_PATH}?redirect=${encodeURIComponent(redirect)}` : EMAIL_VERIFIED_PATH
}
