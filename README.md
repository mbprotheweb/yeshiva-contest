# תחרות הישיבה - Yeshiva Contest App

A 6-week student contest tracking application for a Chasidish yeshiva.

## Features

- 📊 **Leaderboard Display** - Real-time progress with animated dials
- 👥 **Group Competition** - 5 groups with 3 students each
- 🎯 **3-Tier Goals** - Minimum, Bonus, and Ultimate goals per period
- ⏱️ **Countdown Timer** - Time remaining in each 2-week period
- 📝 **Seider Scoring** - 11 daily seiders with objectives (Time, Behave, Learn, Farher)
- 🌟 **Bonus Points** - Daily and weekly bonus tracking
- 🔄 **Bonus Kick-In Logic** - Bonuses only count after 70% of minimum goal reached
- 🖥️ **Display Mode** - URL-controlled view-only screens for school display

## Quick Deploy to Vercel

### Option 1: Deploy via GitHub (Recommended)

1. Create a GitHub account at https://github.com if you don't have one
2. Create a new repository
3. Upload all these files to the repository
4. Go to https://vercel.com and sign up with GitHub
5. Click "Import Project" → Select your GitHub repo
6. Click "Deploy" - Done!

### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to project folder
cd yeshiva-contest-app

# Deploy
vercel
```

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

## URL Parameters for Display Screens

For the school display screens, use these URL parameters:

- `?display=true` - Hides navigation (view-only mode)
- `?date=2025-01-15` - Sets the display date
- `?view=leaderboard` - Shows leaderboard (default)
- `?view=seider-detail` - Shows daily seider details
- `?view=daily-bonus` - Shows daily bonus details
- `?view=weekly-bonus` - Shows weekly bonus details

Example: `https://your-app.vercel.app/?display=true&date=2025-01-15&view=leaderboard`

## Configuration

Access the Config panel to customize:
- Students and groups
- Goals per student per period
- Seiders and objectives
- Score levels (A/B/C/D/E)
- Daily and weekly bonus types

## Data Storage

The app uses browser localStorage for data persistence. Data is stored per-browser and will persist across sessions.

For a production setup with shared data across devices, you would need to add a backend database (like Firebase, Supabase, or your own API).

## Tech Stack

- React 18
- Framer Motion (animations)
- Tailwind CSS (styling)
- localStorage (data persistence)

## License

Private - For Yeshiva use only
