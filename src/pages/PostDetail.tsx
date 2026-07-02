import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Download, ExternalLink, CheckCircle, Send, Trash2, ArrowLeft, Flag } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Post, Comment, RANK_COLORS } from '../types';
import { formatDistanceToNow } from '../lib/timeUtils';
import FollowButton from '../components/FollowButton';

export default function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, profile } = useAuthStore();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadPost();
  }, [id]);

  const loadPost = async () => {
    setLoading(true);
    const { data: p } = await supabase.from('posts').select('*, profiles(*)').eq('id', id).single();
    if (!p) { navigate('/'); return; }
    setPost(p);
    setLikesCount(p.likes_count);

    const [commentsRes, likeRes] = await Promise.all([
      supabase.from('comments').select('*, profiles(*)').eq('post_id', id).order('created_at', { ascending: true }),
      user ? supabase.from('likes').select('id').match({ post_id: id, user_id: user.id }).maybeSingle() : { data: null },
    ]);

    setComments(commentsRes.data || []);
    setLiked(!!likeRes.data);
    setLoading(false);
  };

  const handleLike = async () => {
    if (!user) return;
    if (liked) {
      await supabase.from('likes').delete().match({ post_id: id, user_id: user.id });
      setLiked(false);
      setLikesCount((c) => c - 1);
    } else {
      await supabase.from('likes').insert({ post_id: id!, user_id: user.id });
      setLiked(true);
      setLikesCount((c) => c + 1);
      if (post && post.user_id !== user.id) {
        await supabase.from('notifications').insert({
          user_id: post.user_id,
          actor_id: user.id,
          type: 'like',
          post_id: id,
          message: `${profile?.username} sizning postingizni yoqtirdi`,
        });
      }
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !commentText.trim()) return;
    setSubmitting(true);
    const { data } = await supabase.from('comments').insert({
      post_id: id,
      user_id: user.id,
      content: commentText.trim(),
    }).select('*, profiles(*)').single();
    if (data) {
      setComments((prev) => [...prev, data]);
      setCommentText('');
      if (post && post.user_id !== user.id) {
        await supabase.from('notifications').insert({
          user_id: post.user_id,
          actor_id: user.id,
          type: 'comment',
          post_id: id,
          message: `${profile?.username} sizning postingizga izoh qoldirdi`,
        });
      }
    }
    setSubmitting(false);
  };

  const handleDeleteComment = async (commentId: string) => {
    await supabase.from('comments').delete().eq('id', commentId);
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  const handleDownload = async () => {
    if (!post?.image_path) return;
    try {
      const { data, error } = await supabase.storage.from('post-images').download(post.image_path);
      if (error || !data) return;
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      const filename = post.image_path.split('/').pop() || 'image';
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // handle silently
    }
  };

  const handleDeletePost = async () => {
    if (!confirm('Bu postni o\'chirmoqchimisiz?')) return;
    await supabase.from('posts').delete().eq('id', id);
    navigate(-1);
  };

  const handleReport = async () => {
    if (!user) return;
    const reason = prompt('Nima sababdan xabar berasiz?');
    if (!reason) return;
    await supabase.from('reports').insert({ post_id: id, user_id: user.id, reason });
    alert('Xabar yuborildi!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!post) return null;

  const isOwner = user?.id === post.user_id;
  const isAdmin = profile?.is_admin || profile?.is_owner;

  return (
    <div className="min-h-screen bg-[#050505] pt-16 pb-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white/40 hover:text-white/70 transition-colors mb-6 text-sm"
        >
          <ArrowLeft size={16} />
          Orqaga
        </button>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-5">
            {/* Image */}
            {post.image_url && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="aspect-video rounded-2xl overflow-hidden border border-white/5">
                <img src={post.image_url} alt={post.title} className="w-full h-full object-cover" />
              </motion.div>
            )}

            {/* Post Info Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${
                  post.category === 'design' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' :
                  post.category === 'game' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                  'bg-blue-500/10 text-blue-400 border-blue-500/20'
                }`}>
                  {post.category.charAt(0).toUpperCase() + post.category.slice(1)}
                </span>
                <div className="flex items-center gap-2">
                  {(isOwner || isAdmin) && (
                    <>
                      <Link to={`/post/${post.id}/edit`} className="text-xs text-white/30 hover:text-cyan-400 transition-colors px-2 py-1 rounded-lg hover:bg-white/5">Edit</Link>
                      <button onClick={handleDeletePost} className="p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-white/5 transition-all"><Trash2 size={14} /></button>
                    </>
                  )}
                  {user && !isOwner && (
                    <button onClick={handleReport} className="p-1.5 rounded-lg text-white/20 hover:text-white/50 hover:bg-white/5 transition-all"><Flag size={14} /></button>
                  )}
                </div>
              </div>

              <h1 className="text-2xl font-black text-white mb-3">{post.title}</h1>
              <p className="text-white/50 text-sm leading-relaxed mb-5">{post.description}</p>

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {post.tags.map((tag) => (
                    <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/5 text-white/40">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-4 pt-4 border-t border-white/5">
                <button
                  onClick={handleLike}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    liked ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-white/5 text-white/50 hover:text-white/80 border border-white/5'
                  }`}
                >
                  <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
                  {likesCount}
                </button>

                {post.allow_download && post.image_url && (
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-cyan-500 hover:bg-cyan-400 text-black transition-all"
                  >
                    <Download size={16} />
                    Yuklash
                  </button>
                )}

                {post.link && (
                  <a href={post.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm bg-white/5 text-white/50 hover:text-white border border-white/5 transition-all">
                    <ExternalLink size={16} />
                    Ochish
                  </a>
                )}
              </div>
            </motion.div>

            {/* Comments */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-5">Izohlar ({comments.length})</h2>

              {user ? (
                <form onSubmit={handleComment} className="flex gap-3 mb-6">
                  <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex-shrink-0 flex items-center justify-center text-cyan-400 text-xs font-bold">
                    {profile?.username?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Izoh qoldiring..."
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/20 text-sm focus:outline-none focus:border-cyan-500/50 transition-all"
                    />
                    <button
                      type="submit"
                      disabled={submitting || !commentText.trim()}
                      className="px-3 py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-black rounded-xl transition-all"
                    >
                      <Send size={16} />
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-white/30 text-sm mb-6 text-center py-3">
                  Izoh qoldirish uchun{' '}
                  <Link to="/login" className="text-cyan-400 hover:underline">kiring</Link>
                </p>
              )}

              <div className="space-y-4">
                {comments.map((comment) => {
                  const canDelete = user?.id === comment.user_id || isAdmin;
                  return (
                    <div key={comment.id} className="flex gap-3 group">
                      <Link to={`/profile/${comment.profiles?.username}`}>
                        {comment.profiles?.avatar_url ? (
                          <img src={comment.profiles.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 text-xs font-bold flex-shrink-0">
                            {comment.profiles?.username?.[0]?.toUpperCase()}
                          </div>
                        )}
                      </Link>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Link to={`/profile/${comment.profiles?.username}`} className="text-white/80 text-sm font-medium hover:text-cyan-400 transition-colors">
                            @{comment.profiles?.username}
                            {comment.profiles?.is_verified && <CheckCircle size={11} className="inline ml-1 text-cyan-400" />}
                          </Link>
                          <span className="text-white/20 text-xs">{formatDistanceToNow(comment.created_at)}</span>
                          {canDelete && (
                            <button
                              onClick={() => handleDeleteComment(comment.id)}
                              className="ml-auto opacity-0 group-hover:opacity-100 p-1 rounded text-white/20 hover:text-red-400 transition-all"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                        <p className="text-white/50 text-sm">{comment.content}</p>
                      </div>
                    </div>
                  );
                })}
                {comments.length === 0 && (
                  <p className="text-white/20 text-sm text-center py-4">Hali izoh yo'q. Birinchi bo'ling!</p>
                )}
              </div>
            </motion.div>
          </div>

          {/* Sidebar: Author */}
          <div>
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card rounded-2xl p-5 sticky top-24">
              <h3 className="text-white/40 text-xs font-medium uppercase mb-4">Muallif</h3>
              <Link to={`/profile/${post.profiles?.username}`} className="flex items-center gap-3 mb-4">
                {post.profiles?.avatar_url ? (
                  <img src={post.profiles.avatar_url} alt="" className="w-12 h-12 rounded-xl object-cover border border-cyan-500/20" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/20">
                    {post.profiles?.username?.[0]?.toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-white font-semibold text-sm">
                    {post.profiles?.full_name || post.profiles?.username}
                    {post.profiles?.is_verified && <CheckCircle size={12} className="inline ml-1 text-cyan-400" />}
                  </p>
                  <p className="text-white/40 text-xs">@{post.profiles?.username}</p>
                  {post.profiles?.rank && post.profiles.rank !== 'Creator' && (
                    <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full border font-medium ${RANK_COLORS[post.profiles.rank]}`}>
                      {post.profiles.rank}
                    </span>
                  )}
                </div>
              </Link>
              {post.profiles?.bio && <p className="text-white/30 text-xs mb-4">{post.profiles.bio}</p>}
              <FollowButton targetUserId={post.user_id} />
              <p className="text-white/20 text-xs mt-4">{formatDistanceToNow(post.created_at)}</p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
