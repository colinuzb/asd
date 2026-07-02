import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, User, LogOut, Menu, X, Plus, Shield } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import { useLogo } from '../lib/useLogo';

export default function Navbar() {
  const { user, profile, signOut } = useAuthStore();
  const { unreadCount, fetchNotifications } = useNotificationStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const logoUrl = useLogo();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (user) fetchNotifications(user.id);
  }, [user]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const navLinks = [
    { label: 'Design', to: '/design' },
    { label: 'Game', to: '/game' },
    { label: 'News', to: '/news' },
  ];

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-black/80 backdrop-blur-xl border-b border-white/5'
          : 'bg-transparent'
      }`}
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            {logoUrl ? (
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-cyan-500/30">
                <img src={logoUrl} alt="ColinUzb" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="w-8 h-8" />
            )}
            <span className="text-white font-bold text-lg tracking-tight group-hover:text-cyan-400 transition-colors">
              Colin<span className="text-cyan-400">Uzb</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  location.pathname === link.to
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {/* Post button */}
                <Link
                  to="/post/create"
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-black text-sm font-semibold rounded-lg transition-all duration-200"
                >
                  <Plus size={14} />
                  Post
                </Link>

                {/* Notifications */}
                <Link
                  to="/notifications"
                  className="relative p-2 rounded-lg text-white/70 hover:text-cyan-400 hover:bg-white/5 transition-all"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-cyan-400 rounded-full" />
                  )}
                </Link>

                {/* Admin */}
                {(profile?.is_admin || profile?.is_owner) && (
                  <Link
                    to="/admin"
                    className="p-2 rounded-lg text-white/70 hover:text-cyan-400 hover:bg-white/5 transition-all"
                  >
                    <Shield size={18} />
                  </Link>
                )}

                {/* Profile */}
                <Link
                  to={`/profile/${profile?.username}`}
                  className="flex items-center gap-2 p-1 rounded-lg hover:bg-white/5 transition-all"
                >
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.username}
                      className="w-7 h-7 rounded-full object-cover border border-cyan-500/30"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-cyan-500/20 flex items-center justify-center border border-cyan-500/30">
                      <User size={14} className="text-cyan-400" />
                    </div>
                  )}
                </Link>

                {/* Sign Out */}
                <button
                  onClick={handleSignOut}
                  className="hidden sm:block p-2 rounded-lg text-white/50 hover:text-white/80 hover:bg-white/5 transition-all"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-1.5 text-sm text-white/70 hover:text-white transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-black text-sm font-semibold rounded-lg transition-all"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg text-white/70 hover:text-white transition-all"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-black/90 backdrop-blur-xl border-b border-white/5"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="block px-4 py-2.5 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-all"
                >
                  {link.label}
                </Link>
              ))}
              {!user && (
                <>
                  <Link to="/login" className="block px-4 py-2.5 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-all">
                    Login
                  </Link>
                  <Link to="/register" className="block px-4 py-2.5 bg-cyan-500 text-black font-semibold rounded-lg text-center">
                    Register
                  </Link>
                </>
              )}
              {user && (
                <>
                  <Link to="/post/create" className="block px-4 py-2.5 bg-cyan-500 text-black font-semibold rounded-lg text-center">
                    + Post qo'shish
                  </Link>
                  {profile?.is_owner && (
                    <Link to="/admin" className="block px-4 py-2.5 rounded-lg text-cyan-400 hover:bg-white/5">
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={handleSignOut}
                    className="w-full text-left px-4 py-2.5 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-all"
                  >
                    Chiqish
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
