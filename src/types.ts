export interface VideoComment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  timestamp: string;
  likes: number;
  likedByUser?: boolean;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  views: number;
  uploadDate: string;
  category: string;
  likes: number;
  dislikes: number;
  likedByUser?: 'like' | 'dislike' | null;
  channelName: string;
  channelAvatar: string;
  subscriberCount: string;
  isSubscribed?: boolean;
  comments: VideoComment[];
}

export interface Channel {
  id: string;
  name: string;
  avatar: string;
  subscribers: string;
  isSubscribed: boolean;
  description: string;
}

export const CATEGORIES = [
  "Semua",
  "Tech & Gadget",
  "Gaming",
  "Musik",
  "Sains & Edukasi",
  "Vlog & Film",
  "Alam & Sains"
];
