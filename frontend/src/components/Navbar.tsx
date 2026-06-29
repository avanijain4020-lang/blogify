import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Menu, X, Sun, Moon, LogOut, LayoutDashboard, PlusCircle, Search, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem('theme');
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [searchVal, setSearchVal] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/blogs?search=${encodeURIComponent(searchVal)}`);
      setSearchVal('');
      setIsOpen(false);
    }
  };

  const handleLogoutClick = () => {
    logout();
    navigate('/');
    setShowDropdown(false);
  };

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const getAvatarUrl = (img?: string) => {
    if (!img) return `https://api.dicebear.com/7.x/initials/svg?seed=${user?.username || 'user'}`;
    if (img.startsWith('http')) return img;
    // Serve from express backend static path
    const backendUrl = API_URL.replace('/api', '');
    return `${backendUrl}${img}`;
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo & Main Nav */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <span className="bg-gradient-to-r from-primary to-indigo-600 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent font-display">
                Blogify
              </span>
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link
                to="/"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location.pathname === '/' ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                Home
              </Link>
              <Link
                to="/blogs"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location.pathname === '/blogs' ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                Blogs
              </Link>
            </div>
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* Search Input */}
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Search posts..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="w-48 lg:w-64 rounded-full border border-input bg-secondary/50 py-1.5 pl-8 pr-4 text-xs outline-none transition-all focus:w-60 lg:focus:w-80 focus:border-primary focus:bg-background focus:ring-1 focus:ring-primary"
              />
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            </form>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="rounded-full p-2 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Auth Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 focus:outline-none"
                >
                  <img
                    src={getAvatarUrl(user.profileImage)}
                    alt={user.username}
                    className="h-8 w-8 rounded-full border border-border object-cover"
                  />
                </button>

                <AnimatePresence>
                  {showDropdown && (
                    <>
                      <div className="fixed inset-0 z-30" onClick={() => setShowDropdown(false)}></div>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-card p-2 shadow-lg z-40"
                      >
                        <div className="px-3 py-2 border-b border-border mb-1">
                          <p className="text-xs font-semibold text-foreground truncate">{user.username}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
                        </div>
                        <Link
                          to="/dashboard"
                          onClick={() => setShowDropdown(false)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Dashboard
                        </Link>
                        <Link
                          to="/create"
                          onClick={() => setShowDropdown(false)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                        >
                          <PlusCircle className="h-4 w-4" />
                          Create Post
                        </Link>
                        {user.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setShowDropdown(false)}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-secondary transition-colors font-medium"
                          >
                            <Shield className="h-4 w-4" />
                            Admin Panel
                          </Link>
                        )}
                        <button
                          onClick={handleLogoutClick}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                        >
                          <LogOut className="h-4 w-4" />
                          Log Out
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-all shadow-sm"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggler */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={toggleTheme}
              className="rounded-full p-2 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b border-border bg-card shadow-inner"
          >
            <div className="space-y-1 px-4 pb-4 pt-2">
              <form onSubmit={handleSearchSubmit} className="relative mb-3">
                <input
                  type="text"
                  placeholder="Search posts..."
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  className="w-full rounded-full border border-input bg-secondary/50 py-2 pl-9 pr-4 text-sm outline-none focus:border-primary focus:bg-background"
                />
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              </form>

              <Link
                to="/"
                onClick={() => setIsOpen(false)}
                className={`block rounded-lg px-3 py-2 text-base font-medium ${
                  location.pathname === '/' ? 'bg-secondary text-primary' : 'text-muted-foreground hover:bg-secondary/50'
                }`}
              >
                Home
              </Link>
              <Link
                to="/blogs"
                onClick={() => setIsOpen(false)}
                className={`block rounded-lg px-3 py-2 text-base font-medium ${
                  location.pathname === '/blogs' ? 'bg-secondary text-primary' : 'text-muted-foreground hover:bg-secondary/50'
                }`}
              >
                Blogs
              </Link>

              {user ? (
                <>
                  <div className="border-t border-border my-2 pt-2"></div>
                  <div className="px-3 py-2 mb-2">
                    <p className="text-sm font-semibold text-foreground">{user.username}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="block rounded-lg px-3 py-2 text-base font-medium text-muted-foreground hover:bg-secondary/50"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/create"
                    onClick={() => setIsOpen(false)}
                    className="block rounded-lg px-3 py-2 text-base font-medium text-muted-foreground hover:bg-secondary/50"
                  >
                    Create Post
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setIsOpen(false)}
                      className="block rounded-lg px-3 py-2 text-base font-medium text-indigo-600 dark:text-indigo-400 hover:bg-secondary/50 font-semibold"
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={handleLogoutClick}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-base font-medium text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="h-5 w-5" />
                    Log Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-border mt-3">
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center rounded-lg border border-input py-2 text-center text-sm font-medium hover:bg-secondary"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center rounded-lg bg-primary py-2 text-center text-sm font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
