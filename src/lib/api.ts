import { Feed, ApiResponse } from "@/types/feed";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const feedApi = {
  getAll: async (): Promise<ApiResponse<Feed[]>> => {
    const res = await fetch(`${BASE}/feed`, { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to fetch feeds");
    return res.json();
  },

  create: async (body: Partial<Feed>): Promise<ApiResponse<Feed>> => {
    const res = await fetch(`${BASE}/feed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Failed to create feed");
    }
    return res.json();
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const res = await fetch(`${BASE}/feed/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete feed");
    return res.json();
  },
};
