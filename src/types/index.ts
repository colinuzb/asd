export type Rank = 'Owner' | 'Developer' | 'Designer' | 'Gamer' | 'Boss' | 'Admin' | 'Moderator' | 'Creator';

export const RANKS: Rank[] = ['Owner', 'Developer', 'Designer', 'Gamer', 'Boss', 'Admin', 'Moderator', 'Creator'];

export const RANK_COLORS: Record<Rank, string> = {
  Owner: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  Developer: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Designer: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
  Gamer: 'bg-green-500/10 text-green-400 border-green-500/20',
  Boss: 'bg-red-500/10 text-red-400 border-red-500/20',
  Admin: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  Moderator: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  Creator: 'bg-white/5 text-white/50 border-white/10',
};

export interface Profile {
  id: string;
  username: string;
  full_name: string;
  bio: string;
  avatar_url: string;
  is_verified: boolean;
  is_admin: boolean;
  is_owner: boolean;
  rank: Rank;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  user_id: string;
  category: 'design' | 'game' | 'news';
  title: string;
  description: string;
  image_url: string;
  image_path: string;
  tags: string[];
  link: string;
  allow_download: boolean;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: Profile;
}

export interface Like {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  actor_id: string | null;
  type: 'post' | 'follow' | 'comment' | 'like';
  post_id: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
  profiles?: Profile;
}

export interface Report {
  id: string;
  post_id: string;
  user_id: string;
  reason: string;
  status: 'pending' | 'resolved' | 'ignored';
  created_at: string;
  posts?: Post;
  profiles?: Profile;
}
