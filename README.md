# Musify 🎵

A full-featured, responsive music streaming web application built with **React**, **TypeScript**, **Tailwind CSS**, and **Supabase**. Musify delivers high-definition audio playback, multi-language track discovery (Hindi, English, Telugu, Punjabi, and more), custom playlist management, persistent user favorites, and secure authentication (Email/Password & Google OAuth).

---

## ✨ Features

- 🎧 **High-Definition Music Player**: Sticky bottom player bar with play/pause, seek, volume control, shuffle, repeat, and full-screen visualizer modes.
- 🌍 **Multi-Language Music Discovery**: Easily filter tracks by language tabs including Hindi, English, Punjabi, Telugu, Tamil, and Malayalam.
- 🔐 **Supabase Authentication**:
  - Email & Password Sign Up / Sign In with verification flow handling.
  - **Google OAuth 2.0 Integration** for single-click authentication.
  - Protected route guards (`requireSession`) prompting modal login when accessing private features.
- 📂 **Playlist & Favorites Management**:
  - Create custom user playlists stored securely in Supabase PostgreSQL.
  - Add/remove tracks to liked songs with persistent real-time state.
- ⚡ **Responsive & Modern UI**: Sleek, dark-mode design styled with Tailwind CSS, supporting mobile touch screens and wide desktop monitors.
- 🔍 **Real-Time Search & Filtering**: Instant title, artist, and genre search with dynamic tab switching.

---

## 🛠️ Tech Stack

- **Frontend Framework**: [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Backend & Auth**: [Supabase](https://supabase.com/) (PostgreSQL & Supabase Auth)

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [bun](https://bun.sh/)

### 1. Clone the Repository

```bash
git clone https://github.com/SyedAhammad10/Musify.git
cd Musify
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory based on `.env.example`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run the Development Server

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:3000` (or `http://localhost:5173`).

---

## 📁 Folder Structure

```text
Musify/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── AuthModal.tsx          # Login & Signup modal with Google OAuth
│   │   ├── CreatePlaylistModal.tsx # New playlist modal
│   │   ├── Footer.tsx             # App footer
│   │   ├── HeroBanner.tsx         # Featured banner slider
│   │   ├── LanguageTabs.tsx       # Regional language selection
│   │   ├── MyPlaylistsSection.tsx # Saved playlists view
│   │   ├── Navbar.tsx             # Top navigation & user profile
│   │   ├── NowPlayingBar.tsx      # Fixed bottom player bar
│   │   └── SongRow.tsx            # Track item list row
│   ├── data/
│   │   └── songs.ts               # Default track catalog metadata
│   ├── lib/
│   │   └── supabase.ts            # Supabase client initialization
│   ├── types.ts                   # TypeScript interfaces & types
│   ├── App.tsx                    # Main app state & audio controls
│   └── main.tsx                   # Entry point
├── .env.example                   # Environment variables template
├── package.json                   # Dependencies and scripts
└── vite.config.ts                 # Vite configuration
```

---

## 🔑 Supabase Setup (Optional for Custom Backend)

To configure your own Supabase project:
1. Create a project on [Supabase Dashboard](https://supabase.com/dashboard).
2. Go to **Authentication -> Providers** and enable **Google** (provide your Google OAuth Client ID and Secret).
3. Under **Authentication -> URL Configuration**, add your web app URL (e.g., `http://localhost:3000`) to **Site URL** and **Redirect URLs**.

---

## 👨‍💻 Author

**Zubear Ahammad**  
- GitHub: [@SyedAhammad10](https://github.com/SyedAhammad10)

---

## 📄 License

This project is licensed under the MIT License.
