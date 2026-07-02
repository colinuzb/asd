import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Post } from '../types';
import PostCard from '../components/PostCard';

const categoryMeta: Record<string, { label: string; desc: string; color: string }> = {
  design: { label: 'Design', desc: 'UI/UX, grafik dizayn va kreativ ishlar', color: 'text-cyan-400' },
  game: { label: 'Game', desc: 'O\'yinlar, gaming kontenti va yangiliklar', color: 'text-green-400' },
  news: { label: 'News', desc: 'Texnologiya va IT sohasidagi so\'ngi yangiliklar', color: 'text-blue-400' },
};

export default function ContentPage() {
  const location = useLocation();
  const category = location.pathname.slice(1); // strips leading /
  const { user } = useAuthStore();
  const [posts, setPosts] = useState<Post[]>([]);
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'popular'>('newest');

  const meta = categoryMeta[category || ''] || categoryMeta.design;

  useEffect(() => {
    loadPosts();
  }, [category, sortBy]);

  const loadPosts = async () => {
    setLoading(true);
    let query = supabase
      .from('posts')
      .select('*, profiles(*)')
      .eq('category', category);

    if (sortBy === 'newest') {
      query = query.order('created_at', { ascending: false });
    } else {
      query = query.order('likes_count', { ascending: false });
    }

    const { data } = await query;
    setPosts(data || []);

    if (user) {
      const { data: liked } = await supabase.from('likes').select('post_id').eq('user_id', user.id);
      setLikedPostIds(new Set(liked?.map((l: any) => l.post_id)));
    }
    setLoading(false);
  };

  const handleDeletePost = (id: string) => setPosts((prev) => prev.filter((p) => p.id !== id));

  const filtered = posts.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase()) ||
    p.tags?.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#050505] pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className={`text-4xl sm:text-5xl font-black mb-2 ${meta.color}`}>{meta.label}</h1>
          <p className="text-white/40">{meta.desc}</p>
        </motion.div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Qidirish..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-cyan-500/50 transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-white/30" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white/70 text-sm focus:outline-none cursor-pointer"
            >
              <option value="newest">Yangi</option>
              <option value="popular">Mashhur</option>
            </select>
          </div>
        </div>

        {/* Posts Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-white/20">
            <p className="text-lg">Hali post yo'q</p>
            <p className="text-sm mt-1">Birinchi bo'ling!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((post, i) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <PostCard post={post} liked={likedPostIds.has(post.id)} onDelete={handleDeletePost} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
