import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Flag, CheckCircle, Trash2, ExternalLink } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Post, RANK_COLORS } from '../types';
import { formatDistanceToNow } from '../lib/timeUtils';

interface PostCardProps {
  post: Post;
  liked?: boolean;
  onDelete?: (id: string) => void;
}

export default function PostCard({ post, liked: initialLiked = false, onDelete }: PostCardProps) {
  const { user, profile } = useAuthStore();
  const [liked, setLiked] = useState(initialLiked);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [reported, setReported] = useState(false);

  const isOwner = user?.id === post.user_id;
  const isAdmin = profile?.is_admin || profile?.is_owner;

  const handleLike = async () => {
    if (!user) return;
    if (liked) {
      await supabase.from('likes').delete().match({ post_id: post.id, user_id: user.id });
      setLiked(false);
      setLikesCount((c) => c - 1);
    } else {
      await supabase.from('likes').insert({ post_id: post.id, user_id: user.id });
      setLiked(true);
      setLikesCount((c) => c + 1);
      // notify post owner
      if (post.user_id !== user.id) {
        await supabase.from('notifications').insert({
          user_id: post.user_id,
          actor_id: user.id,
          type: 'like',
          post_id: post.id,
          message: `${profile?.username} sizning postingizni yoqtirdi`,
        });
      }
    }
  };

  const handleReport = async () => {
    if (!user || reported) return;
    const reason = prompt('Nima sababdan xabar berasiz?');
    if (!reason) return;
    await supabase.from('reports').insert({ post_id: post.id, user_id: user.id, reason });
    setReported(true);
  };

  const handleDelete = async () => {
    if (!confirm('Bu postni o\'chirmoqchimisiz?')) return;
    await supabase.from('posts').delete().eq('id', post.id);
    onDelete?.(post.id);
  };

  const categoryColors: Record<string, string> = {
    design: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    game: 'bg-green-500/10 text-green-400 border-green-500/20',
    news: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl overflow-hidden group"
    >
      {/* Image */}
      {post.image_url && (
        <Link to={`/post/${post.id}`}>
          <div className="aspect-video overflow-hidden bg-white/5">
            <img
              src={post.image_url}
              alt={post.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </Link>
      )}

      <div className="p-5">
        {/* Category + Actions */}
        <div className="flex items-center justify-between mb-3">
          <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${categoryColors[post.category]}`}>
            {post.category.charAt(0).toUpperCase() + post.category.slice(1)}
          </span>
          <div className="flex items-center gap-1">
            {(isOwner || isAdmin) && (
              <>
                <Link
                  to={`/post/${post.id}/edit`}
                  className="p-1.5 rounded-lg text-white/30 hover:text-cyan-400 hover:bg-white/5 transition-all text-xs"
                >
                  Edit
                </Link>
                <button
                  onClick={handleDelete}
                  className="p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-white/5 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </>
            )}
            {user && !isOwner && (
              <button
                onClick={handleReport}
                className={`p-1.5 rounded-lg transition-all ${reported ? 'text-cyan-400' : 'text-white/20 hover:text-white/50 hover:bg-white/5'}`}
              >
                <Flag size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Author */}
        <Link to={`/profile/${post.profiles?.username}`} className="flex items-center gap-2 mb-3">
          {post.profiles?.avatar_url ? (
            <img src={post.profiles.avatar_url} alt="" className="w-6 h-6 rounded-full object-cover" />
          ) : (
            <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-xs font-bold">
              {post.profiles?.username?.[0]?.toUpperCase()}
            </div>
          )}
          <span className="text-white/50 text-sm hover:text-white/80 transition-colors">
            @{post.profiles?.username}
            {post.profiles?.is_verified && (
              <CheckCircle size={12} className="inline ml-1 text-cyan-400" />
            )}
            {post.profiles?.rank && post.profiles.rank !== 'Creator' && (
              <span className={`inline-block ml-1.5 text-xs px-1.5 py-0.5 rounded-full border font-medium ${RANK_COLORS[post.profiles.rank]}`}>
                {post.profiles.rank}
              </span>
            )}
          </span>
          <span className="text-white/20 text-xs ml-auto">{formatDistanceToNow(post.created_at)}</span>
        </Link>

        {/* Title */}
        <Link to={`/post/${post.id}`}>
          <h3 className="text-white font-semibold text-base mb-2 hover:text-cyan-400 transition-colors line-clamp-2">
            {post.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="text-white/40 text-sm line-clamp-2 mb-4">{post.description}</p>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {post.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-white/40 border border-white/5">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4 pt-3 border-t border-white/5">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 text-sm transition-all ${
              liked ? 'text-cyan-400' : 'text-white/40 hover:text-white/70'
            }`}
          >
            <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
            <span>{likesCount}</span>
          </button>

          <Link
            to={`/post/${post.id}`}
            className="flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-all"
          >
            <MessageCircle size={16} />
            <span>{post.comments_count}</span>
          </Link>

          {post.link && (
            <a
              href={post.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-white/30 hover:text-white/60 transition-all ml-auto"
            >
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}
