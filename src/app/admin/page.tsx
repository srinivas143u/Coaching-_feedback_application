"use client";

import React, { useState, useCallback } from "react";
import { feedApi } from "@/lib/api";
import { useSocket } from "@/hooks/useSocket";
import Navbar from "@/components/Navbar";
import type { Metadata } from "next";

const CATEGORIES = ["general", "nutrition", "workout", "mindset", "recovery"];

interface FormState {
  title: string;
  content: string;
  category: string;
  author: string;
  tags: string;
  imageUrl: string;
}

const INITIAL_FORM: FormState = {
  title: "",
  content: "",
  category: "general",
  author: "",
  tags: "",
  imageUrl: "",
};

interface Toast {
  id: string;
  message: string;
  type: "success" | "error";
}

export default function AdminPage() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [recentFeeds, setRecentFeeds] = useState<{ title: string; id: string }[]>([]);
  const { status: socketStatus } = useSocket();

  const addToast = useCallback((message: string, type: Toast["type"]) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title.trim() || !form.content.trim() || !form.author.trim()) {
      addToast("Please fill in all required fields.", "error");
      return;
    }

    try {
      setSubmitting(true);
      const tags = form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await feedApi.create({
        title: form.title,
        content: form.content,
        category: form.category as never,
        author: form.author,
        tags,
        imageUrl: form.imageUrl || null,
      });

      addToast(`✅ Feed "${res.data.title}" published successfully!`, "success");
      setRecentFeeds((prev) => [{ title: res.data.title, id: res.data._id }, ...prev.slice(0, 4)]);
      setForm(INITIAL_FORM);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to create feed";
      addToast(`❌ ${msg}`, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar socketStatus={socketStatus} />

      <main className="page-container">
        <div className="page-hero" style={{ marginBottom: "36px" }}>
          <h1>Admin Panel</h1>
          <p>Create and publish new coaching feeds. They appear in real time for all users.</p>
        </div>

        <div className="admin-container">
          <form onSubmit={handleSubmit} className="form-card" aria-label="Create new coaching feed">
            <h2 className="form-title">➕ New Coaching Feed</h2>

            {/* Title */}
            <div className="form-group">
              <label htmlFor="feed-title">Title *</label>
              <input
                id="feed-title"
                name="title"
                type="text"
                placeholder="e.g. 5 Key Nutrition Tips for Athletes"
                value={form.title}
                onChange={handleChange}
                required
                maxLength={200}
                aria-required="true"
              />
            </div>

            {/* Content */}
            <div className="form-group">
              <label htmlFor="feed-content">Content *</label>
              <textarea
                id="feed-content"
                name="content"
                placeholder="Share your coaching insight, tip, or announcement..."
                value={form.content}
                onChange={handleChange}
                required
                rows={5}
                aria-required="true"
              />
            </div>

            {/* Category + Author row */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="feed-category">Category</label>
                <select
                  id="feed-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="feed-author">Author *</label>
                <input
                  id="feed-author"
                  name="author"
                  type="text"
                  placeholder="Coach name"
                  value={form.author}
                  onChange={handleChange}
                  required
                  aria-required="true"
                />
              </div>
            </div>

            {/* Tags */}
            <div className="form-group">
              <label htmlFor="feed-tags">Tags (comma separated)</label>
              <input
                id="feed-tags"
                name="tags"
                type="text"
                placeholder="e.g. protein, recovery, hydration"
                value={form.tags}
                onChange={handleChange}
              />
            </div>

            {/* Image URL */}
            <div className="form-group">
              <label htmlFor="feed-image">Image URL (optional)</label>
              <input
                id="feed-image"
                name="imageUrl"
                type="url"
                placeholder="https://example.com/image.jpg"
                value={form.imageUrl}
                onChange={handleChange}
              />
            </div>

            {/* Socket.IO status info */}
            <div
              style={{
                padding: "12px 16px",
                borderRadius: "10px",
                background: "rgba(255,255,255,0.03)",
                border: "1px solid var(--border)",
                marginBottom: "20px",
                fontSize: "0.82rem",
                color: "var(--text-secondary)",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <div className={`status-dot ${socketStatus}`} />
              {socketStatus === "connected"
                ? "🔴 Socket connected — feed will broadcast live to all users"
                : socketStatus === "connecting"
                ? "⏳ Connecting to Socket.IO server…"
                : "⚠️ Socket offline — feed will save but won't push in real time"}
            </div>

            <button
              type="submit"
              id="submit-feed-btn"
              className="btn-primary"
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting ? "Publishing…" : "🚀 Publish Feed"}
            </button>
          </form>

          {/* Recently published */}
          {recentFeeds.length > 0 && (
            <div
              style={{
                marginTop: "28px",
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: "16px",
                padding: "20px 24px",
              }}
            >
              <h3
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  color: "var(--text-secondary)",
                  marginBottom: "12px",
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                ✅ Recently Published
              </h3>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
                {recentFeeds.map((f) => (
                  <li
                    key={f.id}
                    style={{
                      fontSize: "0.9rem",
                      color: "var(--text-primary)",
                      padding: "8px 12px",
                      background: "rgba(108,99,255,0.07)",
                      borderRadius: "8px",
                      border: "1px solid rgba(108,99,255,0.15)",
                    }}
                  >
                    📌 {f.title}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </main>

      {/* Toasts */}
      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>
    </>
  );
}
