import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { Notification } from '../types';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  fetchNotifications: (userId: string) => Promise<void>;
  markAllRead: (userId: string) => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,

  fetchNotifications: async (userId: string) => {
    const { data } = await supabase
      .from('notifications')
      .select('*, profiles:actor_id(username, avatar_url, is_verified, rank)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);
    if (data) {
      set({
        notifications: data,
        unreadCount: data.filter((n: Notification) => !n.is_read).length,
      });
    }
  },

  markAllRead: async (userId: string) => {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId);
    set({ unreadCount: 0 });
  },
}));
