"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Feed } from "@/types/feed";
import { feedApi } from "@/lib/api";
import { useSocket } from "@/hooks/useSocket";
import Navbar from "@/components/Navbar";
import FeedCard from "@/components/FeedCard";

const CATEGORIES = ["all", "nutrition", "workout", "mindset", "recovery", "general"];

const CAT_ICONS: Record<string, string> = {
  all: "🌐",
  nutrition: "🥗",
  workout: "💪",
  mindset: "🧠",
  recovery: "🌿",
  general: "📌",
};

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

export default function HomePage() {
  const [feeds, setFeeds] = useState<Feed[]>([]);
  const [newFeedIds, setNewFeedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dataSource, setDataSource] = useState<"cache" | "database" | null>(null);

  const { status: socketStatus, on, emit } = useSocket();

  // ── Toast helpers ──────────────────────────────────────────────────────────
  const addToast = useCallback(
    (message: string, type: Toast["type"] = "info") => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
    },
    []
  );

  // ── Fetch feeds ────────────────────────────────────────────────────────────
  const fetchFeeds = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await feedApi.getAll();
      setFeeds(res.data);
      setDataSource(res.source ?? null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load feeds";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchFeeds();
  }, [fetchFeeds]);

  // ── Socket.IO real-time listeners ──────────────────────────────────────────
  useEffect(() => {
    const offNew = on<Feed>("new_feed", (feed) => {
      setFeeds((prev) => {
        // Prevent duplicates
        if (prev.some((f) => f._id === feed._id)) return prev;
        return [feed, ...prev];
      });
      setNewFeedIds((prev) => new Set([...prev, feed._id]));
      // Mark as "new" for 10 seconds
      setTimeout(
        () => setNewFeedIds((prev) => { const s = new Set(prev); s.delete(feed._id); return s; }),
        10000
      );
      addToast(`📡 New feed: "${feed.title}"`, "success");
      // Send ACK to prevent duplicate socket events
      emit("ack_new_feed", { feedId: feed._id });
    });

    const offDel = on<{ id: string }>("delete_feed", ({ id }) => {
      setFeeds((prev) => prev.filter((f) => f._id !== id));
      addToast("🗑 A feed was removed", "info");
    });

    return () => {
      offNew();
      offDel();
    };
  }, [on, emit, addToast]);

  // ── Filter feeds ───────────────────────────────────────────────────────────
  const filtered =
    activeCategory === "all"
      ? feeds
      : feeds.filter((f) => f.category === activeCategory);

  const categoryCounts = CATEGORIES.reduce<Record<string, number>>((acc, cat) => {
    acc[cat] = cat === "all" ? feeds.length : feeds.filter((f) => f.category === cat).length;
    return acc;
  }, {});

  // ── Handle delete ──────────────────────────────────────────────────────────
  const handleDeleted = useCallback(
    (id: string) => {
      setFeeds((prev) => prev.filter((f) => f._id !== id));
      addToast("✅ Feed deleted", "success");
    },
    [addToast]
  );

  return (
    <>
      <Navbar socketStatus={socketStatus} />

      <main className="page-container">
        {/* Hero */}
        <header className="page-hero">
          <h1>Live Coaching Feed</h1>
          <p>
            Real-time coaching updates — nutrition, workouts, mindset & more.
            New posts appear instantly without refreshing.
          </p>
          {dataSource && (
            <div
              style={{
                marginTop: "12px",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "4px 14px",
                borderRadius: "20px",
                fontSize: "0.78rem",
                fontWeight: 600,
                background:
                  dataSource === "cache"
                    ? "rgba(245,158,11,0.1)"
                    : "rgba(108,99,255,0.1)",
                border: `1px solid ${dataSource === "cache" ? "rgba(245,158,11,0.25)" : "rgba(108,99,255,0.25)"}`,
                color: dataSource === "cache" ? "var(--accent-nutrition)" : "var(--accent)",
              }}
            >
              {dataSource === "cache" ? "⚡ Served from Redis cache" : "🗃️ Fetched from MongoDB"}
            </div>
          )}
        </header>

        {/* Category filter bar */}
        <div className="stats-bar" role="tablist" aria-label="Filter by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={activeCategory === cat}
              id={`filter-${cat}`}
              className={`stat-pill ${activeCategory === cat ? "active" : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {CAT_ICONS[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}
              <span className="stat-count">{categoryCounts[cat]}</span>
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div
            className="toast toast-error"
            style={{ marginBottom: "24px", maxWidth: "500px" }}
          >
            ⚠️ {error} —{" "}
            <button
              onClick={fetchFeeds}
              style={{ marginLeft: "8px", textDecoration: "underline", cursor: "pointer", background: "none", border: "none", color: "inherit" }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div className="feeds-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="skeleton" style={{ height: 20, marginBottom: 12 }} />
                <div className="skeleton" style={{ height: 14, marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 14, marginBottom: 8, width: "80%" }} />
                <div className="skeleton" style={{ height: 14, width: "60%" }} />
              </div>
            ))}
          </div>
        )}

        {/* Feeds grid */}
        {!loading && filtered.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "8px" }}>
              No feeds found
            </h3>
            <p>
              {activeCategory !== "all"
                ? `No ${activeCategory} posts yet.`
                : "No coaching feeds yet. Be the first to add one!"}
            </p>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="feeds-grid" role="list" aria-label="Coaching feeds">
            {filtered.map((feed) => (
              <div key={feed._id} role="listitem">
                <FeedCard
                  feed={feed}
                  isNew={newFeedIds.has(feed._id)}
                  onDeleted={handleDeleted}
                  showDelete={false}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Toast notifications */}
      <div className="toast-container" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>
    </>
  );
}
