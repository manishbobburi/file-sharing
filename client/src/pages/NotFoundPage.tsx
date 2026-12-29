import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/router/routes';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-medium tracking-tight">404</h1>
      <p className="text-muted-foreground text-sm">
        The page you are looking for does not exist.
      </p>
      <Link to={ROUTES.DASHBOARD} className={buttonVariants({ variant: 'outline' })}>
        Go to Dashboard
      </Link>
    </div>
  );
}
