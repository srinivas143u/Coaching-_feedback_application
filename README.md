# ⚡ CoachFeed Frontend — Next.js Application Documentation

This is the user interface and client dashboard for the **CoachFeed** platform, built using **Next.js 15, React 19, TypeScript, Vanilla CSS, and Socket.IO client**.

---

## 🎨 Design System & User Experience

The application is styled with a custom dark-mode aesthetic using vanilla CSS variables, glassmorphism, glowing borders, and animations:

- **Interactive Feed Skeletons:** Animated loaders that shimmer while fetching the feeds.
- **Connection Indicator:** Shows real-time connection status dynamically:
  - 🟢 **Live:** Socket.IO connection is active and listening for live posts.
  - ⏳ **Connecting:** Searching/trying to reconnect to the Socket.IO server.
  - 🔴 **Offline:** Socket server is down (REST API continues to operate seamlessly).
- **"JUST ADDED" Glow Badge:** Any feed received in real-time shows a high-end glowing green accent for 10 seconds.
- **Redis Cache Badge:** Tells the client if the feeds came straight from the lightning-fast Redis Cache (`source: cache`) or directly from the MongoDB Database (`source: database`).
- **Interactive category tabs:** Displays dynamic counts of available articles for each topic (Nutrition, Mindset, Workouts, Recovery, General).

---

## 🚀 Getting Started

### 1. Requirements
Ensure you have **Node.js** (v18+) installed.

### 2. Environment Configuration
Create a `.env.local` file in the root of the `coaching_feed_frontend` directory (one is already prepared for you):
```ini
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

### 3. Installation & Run
```bash
# Install dependencies
npm install

# Run the development server
npm run dev

# Build the production bundle
npm run build
```
Open **`http://localhost:3000`** in your browser to view the application.

---

## 📁 Key File Structure & Logic

- **`src/app/page.tsx`:** The primary feed dashboard. Uses the `useSocket` hook to subscribe to live updates. Handles category filtering and displays status counts.
- **`src/app/admin/page.tsx`:** The administration screen containing form validation to publish new feeds. Features a socket connection status alert box and a list of recently published feeds.
- **`src/hooks/useSocket.ts`:** A custom hook wrapping the Socket.IO client.
  - Implements automatic event deduplication.
  - Uses `useRef` to guarantee only one connection is made, preventing connection leaks during React StrictMode double mounts.
  - Supports automatic backoff re-connection handling.
- **`src/components/FeedCard.tsx`:** Renders cards with categories, timestamps, tags, and actions.
- **`src/app/globals.css`:** Custom CSS tokens, styles, gradients, and custom animations.
- **`src/lib/api.ts`:** A robust fetch-based client wrapper mapping backend responses to static TypeScript models.
