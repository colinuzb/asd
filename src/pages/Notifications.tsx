import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, Heart, MessageCircle, UserPlus, FileText, CheckCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import { formatDistanceToNow } from '../lib/timeUtils';

const typeIcon: Record<string, React.ReactNode> = {
  like: <Heart size={14} className="text-cyan-400" />,
  comment: <MessageCircle size={14} className="text-cyan-400" />,
  follow: <UserPlus size={14} className="text-cyan-400" />,
  post: <FileText size={14} className="text-cyan-400" />,
};

export default function Notifications() {
  const { user } = useAuthStore();
  const { notifications, fetchNotifications, markAllRead } = useNotificationStore();

  useEffect(() => {
    if (user) {
      fetchNotifications(user.id);
      markAllRead(user.id);
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-[#050505] pt-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <Bell size={18} className="text-cyan-400" />
            </div>
            <h1 className="text-2xl font-black text-white">Bildirishnomalar</h1>
          </div>
        </div>

        {notifications.length === 0 ? (
          <div className="text-center py-20">
            <Bell size={40} className="mx-auto mb-4 text-white/10" />
            <p className="text-white/20">Hali bildirishnoma yo'q</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notif, i) => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`flex items-start gap-4 p-4 rounded-2xl border transition-all ${
                  !notif.is_read
                    ? 'bg-cyan-500/5 border-cyan-500/10'
                    : 'bg-white/3 border-white/5'
                }`}
              >
                {/* Actor Avatar */}
                <div className="flex-shrink-0">
                  {(notif as any).profiles?.avatar_url ? (
                    <img
                      src={(notif as any).profiles.avatar_url}
                      alt=""
                      className="w-10 h-10 rounded-xl object-cover border border-white/10"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/30 font-bold">
                      {(notif as any).profiles?.username?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    {typeIcon[notif.type]}
                    {(notif as any).profiles?.username && (
                      <Link
                        to={`/profile/${(notif as any).profiles.username}`}
                        className="text-white/80 text-sm font-medium hover:text-cyan-400 transition-colors"
                      >
                        @{(notif as any).profiles.username}
                        {(notif as any).profiles?.is_verified && <CheckCircle size={11} className="inline ml-1 text-cyan-400" />}
                      </Link>
                    )}
                    {!notif.is_read && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 ml-auto flex-shrink-0" />}
                  </div>
                  <p className="text-white/40 text-sm">{notif.message}</p>
                  <p className="text-white/20 text-xs mt-1">{formatDistanceToNow(notif.created_at)}</p>
                </div>

                {notif.post_id && (
                  <Link to={`/post/${notif.post_id}`} className="flex-shrink-0 text-white/20 hover:text-cyan-400 text-xs transition-colors">
                    Ko'rish
                  </Link>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
