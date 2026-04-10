export type AspectRatio = "4:5" | "3:4" | "1:1" | "5:4";

export type StampSort = "newest" | "mostLiked";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
}

export interface UserSummary {
  _id: string;
  name: string;
  image: string;
  bio?: string;
  createdAt?: string;
}

export interface StampType {
  _id: string;
  userId: string | UserSummary;
  cloudinaryPublicId: string;
  imageUrl: string;
  aspectRatio: AspectRatio;
  perfSize: number;
  isPublic: boolean;
  likes: string[];
  likeCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedStamps {
  stamps: StampType[];
  page: number;
  limit: number;
  total: number;
}

export interface ProfilePayload {
  user: Pick<UserSummary, "name" | "image" | "bio" | "createdAt">;
  stamps: StampType[];
}
