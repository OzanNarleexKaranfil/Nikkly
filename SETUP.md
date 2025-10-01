# Nikkly - Islamic Dating Platform Setup Guide

## Prerequisites

- Node.js 18+ installed
- A Neon PostgreSQL database account (https://neon.tech)

## Setup Instructions

### 1. Database Setup

1. Go to https://neon.tech and create a free account
2. Create a new project
3. Copy your connection string (it should look like: `postgresql://username:password@host/database?sslmode=require`)

### 2. Environment Configuration

Create a `.env.local` and `.env` files in the root directory with the following:

```env
# Database - Replace with your Neon DB connection string
DATABASE_URL=postgresql://username:password@host/database?sslmode=require

# NextAuth - Generate a secret: run `openssl rand -base64 32` in terminal
NEXTAUTH_SECRET=your-generated-secret-here
NEXTAUTH_URL=http://localhost:3000

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# UploadThing - Get your keys from: https://uploadthing.com/dashboard
UPLOADTHING_SECRET=your-uploadthing-secret
UPLOADTHING_APP_ID=your-uploadthing-app-id
```

**Important:** Both `.env.local` and `.env` files are needed:
- `.env.local` - Used by Next.js at runtime
- `.env` - Used by Drizzle Kit for database operations

**Get UploadThing Keys:**
1. Go to https://uploadthing.com
2. Sign up/login (free account)
3. Create a new app
4. Copy your Secret and App ID
5. Add them to your `.env` and `.env.local` files

### 3. Install Dependencies

Dependencies are already installed, but if you need to reinstall:

```bash
npm install
```

### 4. Database Migration

Push the database schema to your Neon database:

```bash
npm run db:push
```

This will create all the necessary tables in your database.

### 5. Run the Development Server

```bash
npm run dev
```

The app will be available at http://localhost:3000

## Features

### User Flow

1. **Landing Page** (`/`)
   - Beautiful landing page with feature highlights
   - Sign up / Sign in buttons

2. **Registration** (`/register`)
   - Email and password registration
   - Automatic sign-in after registration

3. **Onboarding** (`/onboarding`)
   - 5-step profile creation process
   - Islamic values and preferences
   - Automatic redirect to main app after completion

4. **Discover** (`/app`)
   - Tinder-like swipe interface
   - Pass (X), Like (Heart), Super Like (Star) buttons
   - Automatic match detection

5. **Matches** (`/app/matches`)
   - View all your matches
   - Click to start chatting

6. **Chat** (`/app/chat/[matchId]`)
   - Real-time messaging with matches
   - Message history

7. **Profile** (`/app/profile`)
   - View your complete profile
   - Sign out option

### Database Schema

- **Users**: Authentication (email/password)
- **Profiles**: User profiles with Islamic preferences
- **Swipes**: Track likes/passes/super likes
- **Matches**: Store mutual likes
- **Messages**: Chat messages between matches

### Islamic Features

- Religiosity level (Practicing, Moderate, Learning)
- Prayer frequency
- Hijab status
- Quran reading habits
- Islamic education
- Halal matching preferences

### Location-Based Matching

- **GPS Auto-Detection**: One-click location detection using browser geolocation
- **Smart Dropdowns**: 67 countries + 150+ major cities with search
- **Distance-Based Matching**: Haversine formula for accurate km calculations
- **Auto Distance Expansion**: If no matches found, automatically suggest expanding search radius (2x)
- **Privacy Options**: Manual entry available for privacy-conscious users
- **Real Distance Display**: Shows actual km distance between users

### Photo Upload Features

- Upload up to 6 photos per profile
- Drag & drop or click to upload
- First photo is the main profile picture
- Photo carousel on swipe interface
- View all photos on profile page
- Powered by UploadThing (secure, fast CDN)

## Database Management

### View Database

```bash
npm run db:studio
```

This opens Drizzle Studio at https://local.drizzle.studio

### Generate Migrations

```bash
npm run db:generate
```

### Apply Migrations

```bash
npm run db:migrate
```

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: Neon PostgreSQL
- **ORM**: Drizzle ORM
- **API**: tRPC
- **Authentication**: NextAuth v5
- **UI Components**: Shadcn UI
- **Styling**: Tailwind CSS

## Project Structure

```
├── app/                    # Next.js app router
│   ├── api/               # API routes (tRPC, NextAuth)
│   ├── app/               # Main app (protected routes)
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── onboarding/        # Profile creation
│   └── page.tsx           # Landing page
├── src/
│   ├── db/                # Database schema and connection
│   ├── lib/               # Utilities, auth, tRPC client
│   └── server/            # tRPC server and routers
├── components/            # UI components (Shadcn)
└── public/                # Static assets (logos)
```

## Troubleshooting

### Database Connection Issues

- Make sure your Neon database is active
- Check that your connection string is correct
- Ensure you've run `npm run db:push`

### Authentication Issues

- Make sure NEXTAUTH_SECRET is set
- Try clearing cookies and restarting the dev server

### TypeScript Errors

- Run `npm install` to ensure all packages are installed
- Restart your IDE/editor
- Check that tsconfig.json paths are correct

## Next Steps

1. **Image Upload**: Add functionality to upload profile photos
2. **Email Verification**: Implement email verification for new accounts
3. **Advanced Filters**: Add more filtering options for matches
4. **Notifications**: Real-time notifications for new matches and messages
5. **Deployment**: Deploy to Vercel with production database

## Support

For issues or questions, refer to the documentation of:
- Next.js: https://nextjs.org/docs
- tRPC: https://trpc.io/docs
- Drizzle: https://orm.drizzle.team/docs
- Neon: https://neon.tech/docs

