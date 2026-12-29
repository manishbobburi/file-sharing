import { CloudUpload, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ROUTES } from '@/router/routes';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <header className="border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          to={ROUTES.DASHBOARD}
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <CloudUpload className="size-5" />
          <span>FileShare</span>
        </Link>

        <div className="flex items-center gap-2">
          {user && (
            <span className="hidden pr-1 text-sm text-muted-foreground sm:inline">
              {user.name} ({user.email})
            </span>
          )}
          <ThemeToggle />
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="mr-1.5 size-4" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
