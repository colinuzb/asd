import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', full_name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.username.length < 3) { setError("Username kamida 3 ta belgidan iborat bo'lishi kerak."); return; }
    if (form.password.length < 6) { setError("Parol kamida 6 ta belgidan iborat bo'lishi kerak."); return; }

    setLoading(true);

    // Check username uniqueness
    const { data: existing } = await supabase.from('profiles').select('id').eq('username', form.username).maybeSingle();
    if (existing) { setError("Bu username allaqachon band. Boshqa tanlang."); setLoading(false); return; }

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { username: form.username, full_name: form.full_name },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      setError(error.message);
    } else {
      navigate('/login', { state: { message: 'Hisob muvaffaqiyatli yaratildi! Emailingizni tasdiqlang va kiring.' } });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4 pt-16 pb-10">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(6,182,212,0.06)_0%,_transparent_60%)]" />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="glass-card rounded-3xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-white">Ro'yxatdan o'tish</h1>
            <p className="text-white/40 text-sm mt-2">Yangi hisob yarating</p>
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="text-white/50 text-xs font-medium mb-1.5 block">Username</label>
              <input
                type="text"
                value={form.username}
                onChange={update('username')}
                placeholder="username"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-cyan-500/50 transition-all"
                required
              />
            </div>
            <div>
              <label className="text-white/50 text-xs font-medium mb-1.5 block">Ism familiya</label>
              <input
                type="text"
                value={form.full_name}
                onChange={update('full_name')}
                placeholder="To'liq ismingiz"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-cyan-500/50 transition-all"
              />
            </div>
            <div>
              <label className="text-white/50 text-xs font-medium mb-1.5 block">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={update('email')}
                placeholder="email@example.com"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-cyan-500/50 transition-all"
                required
              />
            </div>
            <div>
              <label className="text-white/50 text-xs font-medium mb-1.5 block">Parol</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={update('password')}
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-12 text-white placeholder-white/20 text-sm focus:outline-none focus:border-cyan-500/50 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-bold rounded-xl transition-all flex items-center justify-center gap-2 mt-2"
            >
              <UserPlus size={16} />
              {loading ? "Ro'yxatdan o'tilmoqda..." : "Ro'yxatdan o'tish"}
            </button>
          </form>

          <p className="text-center text-white/30 text-sm mt-6">
            Hisobingiz bormi?{' '}
            <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-medium">
              Kirish
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
