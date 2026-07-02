import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Users, FileText, Flag, CheckCircle, Trash2, Eye, BarChart3, XCircle, ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Profile, Post, Report, RANKS, RANK_COLORS, Rank } from '../types';
import { formatDistanceToNow } from '../lib/timeUtils';
import LogoUpload from '../components/LogoUpload';

type Tab = 'dashboard' | 'users' | 'posts' | 'reports';

export default function Admin() {
  const { profile } = useAuthStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [stats, setStats] = useState({ users: 0, posts: 0, reports: 0 });
  const [users, setUsers] = useState<Profile[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [postFilter, setPostFilter] = useState('all');

  useEffect(() => {
    if (!profile?.is_admin && !profile?.is_owner) {
      navigate('/');
      return;
    }
    loadData();
  }, [profile]);

  const loadData = async () => {
    setLoading(true);
    const [usersRes, postsRes, reportsRes] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('posts').select('*, profiles(*)').order('created_at', { ascending: false }),
      supabase.from('reports').select('*, posts(title, category), profiles(username)').order('created_at', { ascending: false }),
    ]);
    setUsers(usersRes.data || []);
    setPosts(postsRes.data || []);
    setReports(reportsRes.data || []);
    setStats({
      users: usersRes.data?.length || 0,
      posts: postsRes.data?.length || 0,
      reports: (reportsRes.data || []).filter((r: any) => r.status === 'pending').length,
    });
    setLoading(false);
  };

  const toggleVerified = async (userId: string, current: boolean) => {
    if (!profile?.is_owner) return;
    await supabase.from('profiles').update({ is_verified: !current }).eq('id', userId);
    setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, is_verified: !current } : u));
  };

  const deletePost = async (postId: string) => {
    if (!confirm('Bu postni o\'chirmoqchimisiz?')) return;
    await supabase.from('posts').delete().eq('id', postId);
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setStats((s) => ({ ...s, posts: s.posts - 1 }));
  };

  const handleReport = async (reportId: string, status: 'resolved' | 'ignored', postId?: string) => {
    await supabase.from('reports').update({ status }).eq('id', reportId);
    if (status === 'resolved' && postId) {
      await supabase.from('posts').delete().eq('id', postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    }
    setReports((prev) => prev.map((r) => r.id === reportId ? { ...r, status } : r));
    setStats((s) => ({ ...s, reports: Math.max(0, s.reports - 1) }));
  };

  const [rankDropdown, setRankDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setRankDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const assignRank = async (userId: string, rank: Rank) => {
    if (!profile?.is_owner) return;
    await supabase.from('profiles').update({ rank }).eq('id', userId);
    setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, rank } : u));
    setRankDropdown(null);
  };

  const filteredPosts = postFilter === 'all' ? posts : posts.filter((p) => p.category === postFilter);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 size={16} /> },
    { id: 'users', label: 'Foydalanuvchilar', icon: <Users size={16} /> },
    { id: 'posts', label: 'Postlar', icon: <FileText size={16} /> },
    { id: 'reports', label: `Shikoyatlar${stats.reports > 0 ? ` (${stats.reports})` : ''}`, icon: <Flag size={16} /> },
  ];

  if (loading) return <div className="min-h-screen bg-[#050505] flex items-center justify-center"><div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-[#050505] pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Shield size={18} className="text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Admin Panel</h1>
            <p className="text-white/30 text-xs">ColinUzb boshqaruv paneli</p>
          </div>
        </div>

        {/* Tab Nav */}
        <div className="flex gap-1 mb-8 bg-white/3 p-1 rounded-2xl border border-white/5 w-fit flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                tab === t.id ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-white/40 hover:text-white/70'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* DASHBOARD */}
        {tab === 'dashboard' && (
          <div className="space-y-6">
            {profile?.is_owner && (
              <div className="glass-card rounded-2xl p-6">
                <h2 className="text-white font-semibold mb-4">Sayt logotipi</h2>
                <LogoUpload />
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Jami foydalanuvchilar', value: stats.users, icon: <Users size={20} />, color: 'text-cyan-400' },
                { label: 'Jami postlar', value: stats.posts, icon: <FileText size={20} />, color: 'text-green-400' },
                { label: 'Kutilayotgan shikoyatlar', value: stats.reports, icon: <Flag size={20} />, color: 'text-yellow-400' },
              ].map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass-card rounded-2xl p-6">
                  <div className={`mb-3 ${s.color}`}>{s.icon}</div>
                  <div className="text-3xl font-black text-white mb-1">{s.value}</div>
                  <div className="text-white/30 text-sm">{s.label}</div>
                </motion.div>
              ))}
            </div>

            {/* Latest Posts */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-4">So'ngi postlar</h2>
              <div className="space-y-3">
                {posts.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center gap-3">
                    {p.image_url && <img src={p.image_url} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-white/80 text-sm truncate">{p.title}</p>
                      <p className="text-white/30 text-xs">@{(p as any).profiles?.username} · {formatDistanceToNow(p.created_at)}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${
                      p.category === 'design' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' :
                      p.category === 'game' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                      'bg-blue-500/10 text-blue-400 border-blue-500/20'
                    }`}>{p.category}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* USERS */}
        {tab === 'users' && (
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left px-5 py-3 text-white/30 text-xs font-medium">Foydalanuvchi</th>
                    <th className="text-left px-5 py-3 text-white/30 text-xs font-medium">Email</th>
                    <th className="text-left px-5 py-3 text-white/30 text-xs font-medium">Status</th>
                    <th className="text-left px-5 py-3 text-white/30 text-xs font-medium">Amallar</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                      <td className="px-5 py-3">
                        <Link to={`/profile/${u.username}`} className="flex items-center gap-3">
                          {u.avatar_url ? (
                            <img src={u.avatar_url} alt="" className="w-8 h-8 rounded-lg object-cover" />
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/30 text-xs font-bold">
                              {u.username?.[0]?.toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="text-white/80 text-sm">{u.full_name || u.username}</p>
                            <p className="text-white/30 text-xs">@{u.username}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-5 py-3 text-white/40 text-sm">{formatDistanceToNow(u.created_at)}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          {u.is_verified && <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center gap-1"><CheckCircle size={10} />Verified</span>}
                          {u.rank && u.rank !== 'Creator' && (
                            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${RANK_COLORS[u.rank]}`}>{u.rank}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          {profile?.is_owner && !u.is_owner && (
                            <>
                              <button
                                onClick={() => toggleVerified(u.id, u.is_verified)}
                                className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${u.is_verified ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20' : 'bg-white/5 text-white/40 border-white/10 hover:bg-cyan-500/10 hover:text-cyan-400 hover:border-cyan-500/20'}`}
                              >
                                {u.is_verified ? 'Unverify' : 'Verify ✔'}
                              </button>
                              <div className="relative" ref={rankDropdown === u.id ? dropdownRef : undefined}>
                                <button
                                  onClick={() => setRankDropdown(rankDropdown === u.id ? null : u.id)}
                                  className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border transition-all ${u.rank && u.rank !== 'Creator' ? RANK_COLORS[u.rank] : 'bg-white/5 text-white/40 border-white/10 hover:bg-white/8 hover:text-white/60'}`}
                                >
                                  {u.rank || 'Rank'}
                                  <ChevronDown size={12} />
                                </button>
                                {rankDropdown === u.id && (
                                  <div className="absolute top-full mt-1 right-0 z-10 bg-[#0a0a0a] border border-white/10 rounded-xl py-1 min-w-[140px] shadow-xl">
                                    {RANKS.map((r) => (
                                      <button
                                        key={r}
                                        onClick={() => assignRank(u.id, r)}
                                        className={`w-full text-left px-3 py-1.5 text-xs hover:bg-white/5 transition-colors ${u.rank === r ? 'text-cyan-400 font-medium' : 'text-white/60'}`}
                                      >
                                        {r}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </>
                          )}
                          {profile?.is_owner && u.is_owner && (
                            <span className="text-xs px-2.5 py-1 rounded-lg border bg-cyan-500/10 text-cyan-400 border-cyan-500/20">
                              Owner
                            </span>
                          )}
                          <Link to={`/profile/${u.username}`} className="p-1.5 rounded-lg bg-white/5 text-white/30 hover:text-cyan-400 border border-white/5 transition-all">
                            <Eye size={13} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* POSTS */}
        {tab === 'posts' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              {['all', 'design', 'game', 'news'].map((f) => (
                <button
                  key={f}
                  onClick={() => setPostFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-all ${postFilter === f ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-white/3 text-white/40 border border-white/5 hover:border-white/10'}`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <div className="glass-card rounded-2xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left px-5 py-3 text-white/30 text-xs font-medium">Post</th>
                    <th className="text-left px-5 py-3 text-white/30 text-xs font-medium">Muallif</th>
                    <th className="text-left px-5 py-3 text-white/30 text-xs font-medium">Kategoriya</th>
                    <th className="text-left px-5 py-3 text-white/30 text-xs font-medium">Amallar</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPosts.map((p) => (
                    <tr key={p.id} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {p.image_url && <img src={p.image_url} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />}
                          <div className="min-w-0">
                            <p className="text-white/80 text-sm truncate max-w-xs">{p.title}</p>
                            <p className="text-white/30 text-xs">{formatDistanceToNow(p.created_at)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-white/50 text-sm">@{(p as any).profiles?.username}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${
                          p.category === 'design' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' :
                          p.category === 'game' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                          'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        }`}>{p.category}</span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <Link to={`/post/${p.id}`} className="p-1.5 rounded-lg bg-white/5 text-white/30 hover:text-cyan-400 border border-white/5 transition-all"><Eye size={13} /></Link>
                          <button onClick={() => deletePost(p.id)} className="p-1.5 rounded-lg bg-white/5 text-white/30 hover:text-red-400 border border-white/5 transition-all"><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORTS */}
        {tab === 'reports' && (
          <div className="space-y-3">
            {reports.length === 0 ? (
              <div className="text-center py-20 text-white/20">
                <Flag size={40} className="mx-auto mb-3 opacity-30" />
                <p>Hali shikoyat yo'q</p>
              </div>
            ) : (
              reports.map((report) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`glass-card rounded-2xl p-5 ${report.status !== 'pending' ? 'opacity-40' : ''}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${
                          report.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                          report.status === 'resolved' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                          'bg-white/5 text-white/30 border-white/10'
                        }`}>{report.status}</span>
                        <span className="text-white/30 text-xs">{formatDistanceToNow(report.created_at)}</span>
                      </div>
                      <p className="text-white/70 text-sm mb-1">
                        Post: <span className="text-white">{(report as any).posts?.title || 'O\'chirilgan'}</span>
                      </p>
                      <p className="text-white/40 text-sm">Sabab: {report.reason}</p>
                      <p className="text-white/30 text-xs mt-1">Xabar beruvchi: @{(report as any).profiles?.username}</p>
                    </div>
                    {report.status === 'pending' && (
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleReport(report.id, 'resolved', report.post_id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 text-xs hover:bg-red-500/20 transition-all"
                        >
                          <Trash2 size={12} />
                          O'chirish
                        </button>
                        <button
                          onClick={() => handleReport(report.id, 'ignored')}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 text-white/40 border border-white/10 text-xs hover:bg-white/8 transition-all"
                        >
                          <XCircle size={12} />
                          E'tiborsiz
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
