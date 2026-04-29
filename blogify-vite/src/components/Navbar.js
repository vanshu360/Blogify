import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sun, Moon, Menu, X, PenLine, LogOut, User, Home, BookOpen } from 'lucide-react';
import { getFileUrl } from '@/services/api';
import { useState } from 'react';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const avatarUrl = user?.profilePicture ? getFileUrl(user.profilePicture) : null;

  return (
    <header className="glass-nav sticky top-0 z-50 border-b bg-background/80 dark:bg-background/80" data-testid="navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group" data-testid="navbar-logo">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-md shadow-primary/25">
              <BookOpen className="h-4 w-4 text-primary-foreground" strokeWidth={2} />
            </div>
            <span className="text-xl font-bold tracking-tight gradient-text" style={{ fontFamily: "'Playfair Display', serif" }}>
              Blogify
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link to="/" data-testid="nav-home">
              <Button variant="ghost" size="sm" className="text-sm font-medium">Home</Button>
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/posts" data-testid="nav-posts">
                  <Button variant="ghost" size="sm" className="text-sm font-medium">Posts</Button>
                </Link>
                <Link to="/add-post" data-testid="nav-add-post">
                  <Button variant="ghost" size="sm" className="text-sm font-medium gap-1">
                    <PenLine className="h-3.5 w-3.5" strokeWidth={1.5} />Write
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" data-testid="nav-login">
                  <Button variant="ghost" size="sm" className="text-sm font-medium">Login</Button>
                </Link>
                <Link to="/register" data-testid="nav-register">
                  <Button size="sm" className="text-sm font-medium rounded-full px-5 shadow-md shadow-primary/20">Get Started</Button>
                </Link>
              </>
            )}

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              data-testid="theme-toggle"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" strokeWidth={1.5} />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" strokeWidth={1.5} />
            </Button>

            {/* User Menu */}
            {isAuthenticated && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full" data-testid="user-menu-trigger">
                    <Avatar className="h-8 w-8">
                      {avatarUrl ? (
                        <AvatarImage src={avatarUrl} alt={user?.username} />
                      ) : null}
                      <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                        {getInitials(user?.username)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{user?.username}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/user-profile')} data-testid="menu-profile">
                    <User className="mr-2 h-4 w-4" strokeWidth={1.5} />Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/update-profile')} data-testid="menu-settings">
                    <PenLine className="mr-2 h-4 w-4" strokeWidth={1.5} />Edit Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive" data-testid="menu-logout">
                    <LogOut className="mr-2 h-4 w-4" strokeWidth={1.5} />Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} data-testid="theme-toggle-mobile">
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" strokeWidth={1.5} />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" strokeWidth={1.5} />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)} data-testid="mobile-menu-button">
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden border-t py-4 space-y-2 animate-fade-up" data-testid="mobile-menu">
            <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors">
              <Home className="h-4 w-4" strokeWidth={1.5} />Home
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/posts" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors">
                  <BookOpen className="h-4 w-4" strokeWidth={1.5} />Posts
                </Link>
                <Link to="/add-post" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors">
                  <PenLine className="h-4 w-4" strokeWidth={1.5} />Write
                </Link>
                <Link to="/user-profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors">
                  <User className="h-4 w-4" strokeWidth={1.5} />Profile
                </Link>
                <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors text-destructive w-full text-left">
                  <LogOut className="h-4 w-4" strokeWidth={1.5} />Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors">Login</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors">Register</Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
