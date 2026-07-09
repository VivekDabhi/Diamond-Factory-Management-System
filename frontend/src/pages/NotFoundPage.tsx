import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4">
      <h1 className="text-4xl font-semibold text-[hsl(var(--foreground))]">404</h1>
      <p className="text-[hsl(var(--muted-foreground))]">Page not found</p>
      <Link
        to="/"
        className="text-sm text-[hsl(var(--primary))] underline-offset-4 hover:underline"
      >
        Go home
      </Link>
    </div>
  )
}
