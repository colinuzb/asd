import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, CheckCircle, Edit3, User, Users, Grid } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Profile as ProfileType, Post, RANK_COLORS } from '../types';
import { compressImage } from '../lib/imageUtils';
import FollowButton from '../components/FollowButton';
import PostCard from '../components/PostCard';

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const { user, fetchProfile } = useAuthStore();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ full_name: '', bio: '' });
  const [uploading, setUploading] = useState(false);

  const isMe = user && profile && user.id === profile.id;

  useEffect(() => {
    loadProfile();
  }, [username]);

  const loadProfile = async () => {
    setLoading(true);
    const { data: p } = await supabase.from('profiles').select('*').eq('username', username).maybeSingle();
    if (!p) { navigate('/'); return; }
    setProfile(p);

    const [postsRes, followersRes, followingRes] = await Promise.all([
      supabase.from('posts').select('*, profiles(*)').eq('user_id', p.id).order('created_at', { ascending: false }),
      supabase.from('follows').select('id', { count: 'exact' }).eq('following_id', p.id),
      supabase.from('follows').select('id', { count: 'exact' }).eq('follower_id', p.id),
    ]);

    setPosts(postsRes.data || []);
    setFollowers(followersRes.count || 0);
    setFollowing(followingRes.count || 0);

    if (user) {
      const { data: liked } = await supabase.from('likes').select('post_id').eq('user_id', user.id);
      setLikedPostIds(new Set(liked?.map((l: any) => l.post_id)));
    }
    setLoading(false);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    try {
      const compressed = await compressImage(file, 400, 0.85);
      const ext = compressed.name.split('.').pop() || 'png';
      const path = `${user.id}/avatar.${ext}`;
      const { error: uploadErr } = await supabase.storage.from('avatars').upload(path, compressed, { upsert: true });
      if (uploadErr) {
        setUploading(false);
        return;
      }
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path);
      const urlWithCacheBust = `${publicUrl}?t=${Date.now()}`;
      await supabase.from('profiles').update({ avatar_url: urlWithCacheBust }).eq('id', user.id);
      await fetchProfile(user.id);
      await loadProfile();
    } catch {
      // handle error silently
    }
    setUploading(false);
  };

  const handleEditSave = async () => {
    if (!user) return;
    await supabase.from('profiles').update(editForm).eq('id', user.id);
    await fetchProfile(user.id);
    await loadProfile();
    setEditing(false);
  };

  const handleDeletePost = (id: string) => setPosts((prev) => prev.filter((p) => p.id !== id));

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-[#050505] pt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-8 mb-8"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.username}
                  className="w-24 h-24 rounded-2xl object-cover border-2 border-cyan-500/20"
                />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-cyan-500/10 border-2 border-cyan-500/20 flex items-center justify-center">
                  <User size={32} className="text-cyan-400" />
                </div>
              )}
              {isMe && (
                <label className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg bg-cyan-500 flex items-center justify-center cursor-pointer hover:bg-cyan-400 transition-all">
                  {uploading ? (
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Camera size={14} className="text-black" />
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                </label>
              )}
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-black text-white">{profile.full_name || profile.username}</h1>
                {profile.is_verified && <CheckCircle size={18} className="text-cyan-400" />}
                {profile.rank && profile.rank !== 'Creator' && (
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${RANK_COLORS[profile.rank]}`}>
                    {profile.rank}
                  </span>
                )}
              </div>
              <p className="text-white/40 text-sm mb-3">@{profile.username}</p>
              {profile.bio && <p className="text-white/60 text-sm mb-4 max-w-md">{profile.bio}</p>}

              <div className="flex items-center gap-6 mb-4">
                <div className="text-center">
                  <div className="text-white font-bold text-lg">{posts.length}</div>
                  <div className="text-white/30 text-xs">Post</div>
                </div>
                <div className="text-center">
                  <div className="text-white font-bold text-lg">{followers}</div>
                  <div className="text-white/30 text-xs">Kuzatuvchilar</div>
                </div>
                <div className="text-center">
                  <div className="text-white font-bold text-lg">{following}</div>
                  <div className="text-white/30 text-xs">Kuzatilayotgan</div>
                </div>
              </div>

              <div className="flex gap-2">
                {isMe ? (
                  <button
                    onClick={() => { setEditing(!editing); setEditForm({ full_name: profile.full_name, bio: profile.bio }); }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white hover:border-white/20 text-sm transition-all"
                  >
                    <Edit3 size={14} />
                    Profilni tahrirlash
                  </button>
                ) : (
                  <FollowButton targetUserId={profile.id} />
                )}
              </div>
            </div>
          </div>

          {/* Edit Form */}
          {editing && isMe && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-6 pt-6 border-t border-white/5 space-y-4"
            >
              <div>
                <label className="text-white/50 text-xs font-medium mb-1.5 block">Ism familiya</label>
                <input
                  type="text"
                  value={editForm.full_name}
                  onChange={(e) => setEditForm((f) => ({ ...f, full_name: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-cyan-500/50 transition-all"
                />
              </div>
              <div>
                <label className="text-white/50 text-xs font-medium mb-1.5 block">Bio</label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
                  rows={2}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-cyan-500/50 transition-all resize-none"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={handleEditSave} className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold rounded-xl text-sm transition-all">
                  Saqlash
                </button>
                <button onClick={() => setEditing(false)} className="px-5 py-2 bg-white/5 text-white/50 rounded-xl text-sm hover:bg-white/8 transition-all">
                  Bekor
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Posts */}
        <div className="flex items-center gap-2 mb-6">
          <Grid size={16} className="text-white/40" />
          <h2 className="text-white font-semibold">Postlar</h2>
          <span className="text-white/30 text-sm">({posts.length})</span>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-20 text-white/20">
            <Users size={40} className="mx-auto mb-3 opacity-30" />
            <p>Hali post yo'q</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                liked={likedPostIds.has(post.id)}
                onDelete={handleDeletePost}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
