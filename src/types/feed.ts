export interface Feed {
  _id: string;
  title: string;
  content: string;
  category: "nutrition" | "workout" | "mindset" | "recovery" | "general";
  author: string;
  tags: string[];
  imageUrl: string | null;
  likes: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  source?: "cache" | "database";
  data: T;
  message?: string;
}
