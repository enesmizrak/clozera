import { Link } from '@tanstack/react-router'
import { buttonVariants } from '@/components/ui/button'
import { useSessionUser } from '@/data/session'

export function Wordmark({ to }: { to: '/' | '/dashboard' }) {
  return (
    <Link
      to={to}
      aria-label={to === '/' ? 'Clozera home' : 'Clozera dashboard'}
      className="shrink-0 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
    >
      <img
        src="/brand/clozera-wordmark.png"
        alt="Clozera"
        width={480}
        height={160}
        className="block h-10 w-30 object-contain"
      />
    </Link>
  )
}

/** Header for public pages: sign-in links, or a way back into the app. */
export function PublicHeader() {
  const user = useSessionUser()
  return (
    <header className="border-b bg-card/80">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-5 py-4"
      >
        <Wordmark to="/" />
        <div className="flex items-center gap-2">
          {user ? (
            <Link to="/dashboard" className={buttonVariants()}>
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className={buttonVariants({ variant: 'ghost' })}>
                Log in
              </Link>
              <Link to="/sign-up" className={buttonVariants()}>
                Start practicing
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
