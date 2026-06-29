import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, PanelRightOpen, PanelRightClose, LogOut,
  GraduationCap, ScrollText, NotebookPen, Monitor, PenLine, FileCheck, Laptop, ClipboardList, Trash2
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { logout, deleteAccount } from '../../slices/authSlice';
import toast from 'react-hot-toast';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const { ThemeToggle, darkMode } = useTheme();
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/');
    setProfileOpen(false);
  };

  const handleDeleteAccount = async () => {
    const result = await dispatch(deleteAccount());
    if (deleteAccount.fulfilled.match(result)) {
      toast.success('Account deleted successfully');
      navigate('/');
      setDeleteModalOpen(false);
    } else {
      toast.error(result.payload || 'Failed to delete account');
    }
  };

  const navLinks = [
    { to: '/', label: 'Home', icon: Monitor, color: 'text-lime-500' },
    ...(isAuthenticated && user?.role === 'teacher'
      ? [{ to: '/teacher/tests', label: 'My Tests', icon: ScrollText, color: 'text-rose-500' }, { to: '/teacher/result', label: 'Results', icon: GraduationCap, color: 'text-sky-500' }, { to: '/teacher/create-test', label: 'Create', icon: ClipboardList, color: 'text-emerald-500' }]
      : [{ to: '/exams', label: 'Exam', icon: ScrollText, color: 'text-rose-500' }]
    ),
    ...(isAuthenticated && user?.role === 'student' ? [{ to: '/student/dashboard', label: 'Dashboard', icon: GraduationCap, color: 'text-sky-500' }] : [])
  ];

  const isActive = (path) => location.pathname === path;

  const getAvatarColor = (name) => {
    const letter = name?.charAt(0)?.toUpperCase() || '';
    const colors = {
      A: 'bg-rose-500', B: 'bg-blue-500', C: 'bg-emerald-500', D: 'bg-violet-500',
      E: 'bg-amber-500', F: 'bg-pink-500', G: 'bg-cyan-500', H: 'bg-indigo-500',
      I: 'bg-teal-500', J: 'bg-orange-500', K: 'bg-fuchsia-500', L: 'bg-lime-500',
      M: 'bg-red-500', N: 'bg-sky-500', O: 'bg-purple-500', P: 'bg-pink-500',
      Q: 'bg-emerald-500', R: 'bg-rose-500', S: 'bg-violet-500', T: 'bg-amber-500',
      U: 'bg-cyan-500', V: 'bg-indigo-500', W: 'bg-teal-500', X: 'bg-orange-500',
      Y: 'bg-fuchsia-500', Z: 'bg-lime-500'
    };
    return colors[letter] || 'bg-gray-500';
  };

  return (
    <nav className="sticky top-0 z-50 bg-card backdrop-blur-2xl border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 group flex-1">
            <motion.div
              whileHover={{ rotate: -4, scale: 1.04 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
              className="w-9 h-9 bg-muted rounded-xl flex items-center justify-center shadow-lg"
            >
              <svg width="20" height="20" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7 9h18v2.5H7zM7 14h18v2.5H7zM7 19h12v2.5H7z" fill={darkMode ? '#f5f5f4' : '#1c1917'}/>
                <path d="M23 17l4 4-4 4" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </motion.div>
            <span className="text-xl font-bold tracking-tight text-foreground">
              <span className="text-black dark:text-white">E</span>xam<span className="text-black dark:text-white">ify</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-0.5 justify-center">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive(link.to)
                    ? 'bg-muted text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                <link.icon className={`w-4 h-4 ${link.color}`} />
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3 flex-1 justify-end">
            <div className="relative mr-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={searchParams.get('search') || ''}
                onChange={(e) => setSearchParams(e.target.value ? { search: e.target.value } : {})}
                className="w-56 pl-9 pr-3 py-1.5 bg-muted text-foreground text-sm rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-foreground/10 transition-all"
                placeholder="Search exams..."
              />
            </div>

            <ThemeToggle />

            {isAuthenticated ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center"
                >
                  <div className={`w-9 h-9 ${getAvatarColor(user?.name)} rounded-full flex items-center justify-center shadow-sm`}>
                    <span className="text-sm font-semibold text-white">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-2xl shadow-premium-xl py-1 z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3.5 border-b border-border">
                        <p className="text-sm font-semibold text-foreground">{user?.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{user?.email}</p>
                        <span className="inline-block mt-1.5 text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {user?.role}
                        </span>
                      </div>
                      <Link
                        to={user?.role === 'teacher' ? '/teacher/result' : '/student/dashboard'}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-muted-foreground hover:bg-muted transition-colors"
                        onClick={() => setProfileOpen(false)}
                      >
                        <GraduationCap className="w-4 h-4 text-muted-foreground" />
                        {user?.role === 'teacher' ? 'Results' : 'Dashboard'}
                      </Link>
                      <div className="border-t border-border mt-1 pt-1">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <LogOut className="w-4 h-4 text-foreground" />
                          Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/register" className="btn-premium text-sm !px-4 !py-2">Get Started</Link>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2.5 rounded-xl hover:bg-muted transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <PanelRightClose className="w-5 h-5 text-foreground" />
            ) : (
              <PanelRightOpen className="w-5 h-5 text-foreground" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-border bg-card backdrop-blur-xl"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  <link.icon className={`w-4 h-4 ${link.color}`} />
                  {link.label}
                </Link>
              ))}

              <div className="pt-3 mt-3 border-t border-border space-y-3">
                <div className="flex items-center justify-between px-4">
                  <span className="text-sm text-muted-foreground">Theme</span>
                  <ThemeToggle />
                </div>
                {isAuthenticated ? (
                  <button
                    onClick={() => { handleLogout(); setMobileOpen(false); }}
                    className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-foreground" />
                    Sign out
                  </button>
                ) : (
                  <div className="px-4">
                    <Link to="/register" className="block text-center btn-primary text-sm" onClick={() => setMobileOpen(false)}>Get Started</Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
