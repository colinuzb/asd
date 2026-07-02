import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

interface FollowButtonProps {
  targetUserId: string;
}

export default function FollowButton({ targetUserId }: FollowButtonProps) {
  const { user, profile } = useAuthStore();
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    supabase
      .from('follows')
      .select('id')
      .match({ follower_id: user.id, following_id: targetUserId })
      .maybeSingle()
      .then(({ data }) => {
        setFollowing(!!data);
        setLoading(false);
      });
  }, [user, targetUserId]);

  if (!user || user.id === targetUserId) return null;

  const handleToggle = async () => {
    setLoading(true);
    if (following) {
      await supabase.from('follows').delete().match({ follower_id: user.id, following_id: targetUserId });
      setFollowing(false);
    } else {
      await supabase.from('follows').insert({ follower_id: user.id, following_id: targetUserId });
      setFollowing(true);
      await supabase.from('notifications').insert({
        user_id: targetUserId,
        actor_id: user.id,
        type: 'follow',
        message: `${profile?.username} sizni kuzata boshladi`,
      });
    }
    setLoading(false);
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
        following
          ? 'bg-white/10 text-white/70 hover:bg-red-500/10 hover:text-red-400 border border-white/10 hover:border-red-500/20'
          : 'bg-cyan-500 hover:bg-cyan-400 text-black'
      }`}
    >
      {loading ? '...' : following ? 'Kuzatilmoqda' : "Kuzatish"}
    </button>
  );
}
