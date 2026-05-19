"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const CATEGORY_ICONS: Record<string, string> = {
  nutrition: "🥗",
  workout: "💪",
  mindset: "🧠",
  recovery: "🌿",
  general: "📌",
};

interface NavbarProps {
  socketStatus: "connecting" | "connected" | "disconnected";
}

export default function Navbar({ socketStatus }: NavbarProps) {
  const pathname = usePathname();

  const statusLabel = {
    connected: "Live",
    connecting: "Connecting…",
    disconnected: "Offline",
  }[socketStatus];

  return (
    <nav className="navbar" aria-label="Main navigation">
      <div className="navbar-inner">
        {/* Logo */}
        <Link href="/" className="logo" aria-label="CoachFeed Home">
          <span>⚡</span>
          CoachFeed
        </Link>

        {/* Nav links */}
        <div className="nav-links" role="navigation">
          <Link
            href="/"
            id="nav-home"
            className={`nav-link ${pathname === "/" ? "active" : ""}`}
          >
            🏠 Home
          </Link>
          <Link
            href="/admin"
            id="nav-admin"
            className={`nav-link ${pathname === "/admin" ? "active" : ""}`}
          >
            ➕ Add Feed
          </Link>
        </div>

        {/* Connection status */}
        <div className="connection-status" aria-live="polite">
          <div className={`status-dot ${socketStatus}`} />
          <span
            style={{
              color:
                socketStatus === "connected"
                  ? "var(--accent-3)"
                  : socketStatus === "connecting"
                  ? "var(--accent-nutrition)"
                  : "#ef4444",
              fontSize: "0.78rem",
            }}
          >
            {statusLabel}
          </span>
        </div>
      </div>
    </nav>
  );
}

export { CATEGORY_ICONS };
