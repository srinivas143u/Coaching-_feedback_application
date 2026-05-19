"use client";

import React from "react";
import { Feed } from "@/types/feed";
import { feedApi } from "@/lib/api";

const CATEGORY_ICONS: Record<string, string> = {
  nutrition: "🥗",
  workout: "💪",
  mindset: "🧠",
  recovery: "🌿",
  general: "📌",
};

const CATEGORY_ACCENT: Record<string, string> = {
  nutrition: "var(--accent-nutrition)",
  workout: "var(--accent-workout)",
  mindset: "var(--accent-mindset)",
  recovery: "var(--accent-recovery)",
  general: "var(--accent-general)",
};

interface FeedCardProps {
  feed: Feed;
  isNew?: boolean;
  onDeleted?: (id: string) => void;
  showDelete?: boolean;
}

export default function FeedCard({
  feed,
  isNew = false,
  onDeleted,
  showDelete = false,
}: FeedCardProps) {
  const handleDelete = async () => {
    if (!confirm("Delete this feed?")) return;
    try {
      await feedApi.delete(feed._id);
      onDeleted?.(feed._id);
    } catch (e) {
      alert("Failed to delete feed.");
    }
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return "Just now";
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  return (
    <article
      className={`feed-card ${isNew ? "new-card" : ""}`}
      style={
        { "--card-accent": CATEGORY_ACCENT[feed.category] } as React.CSSProperties
      }
      aria-label={`Feed: ${feed.title}`}
    >
      {isNew && (
        <div className="live-badge" style={{ marginBottom: "10px" }}>
          <div className="live-dot" />
          JUST ADDED
        </div>
      )}

      <div className="card-header">
        <h2 className="card-title">{feed.title}</h2>
        <span className={`category-badge category-${feed.category}`}>
          {CATEGORY_ICONS[feed.category]} {feed.category}
        </span>
      </div>

      <p className="card-content">{feed.content}</p>

      {feed.tags.length > 0 && (
        <div className="card-tags" aria-label="Tags">
          {feed.tags.map((t) => (
            <span key={t} className="tag">
              #{t}
            </span>
          ))}
        </div>
      )}

      <div className="card-footer">
        <div>
          <span className="card-author">✍️ {feed.author}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span>{timeAgo(feed.createdAt)}</span>
          {showDelete && onDeleted && (
            <button
              className="delete-btn"
              onClick={handleDelete}
              aria-label={`Delete feed: ${feed.title}`}
              id={`delete-feed-${feed._id}`}
            >
              🗑 Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
