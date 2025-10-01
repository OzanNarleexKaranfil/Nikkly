# Nikkly - Islamic Dating Platform

A modern, faith-based matchmaking platform built for Muslims seeking meaningful relationships.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![tRPC](https://img.shields.io/badge/tRPC-11-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC)

## ✨ Features

### 🕌 Islamic Values First
- Filter by religiosity level (Practicing, Moderate, Learning)
- Prayer frequency preferences
- Hijab status
- Quran reading habits
- Islamic education background

### 💖 Modern Dating Experience
- **Swipe Interface**: Tinder-like discovery with Pass, Like, and Super Like
- **Smart Matching**: Automatic match detection when both users like each other
- **Photo Carousel**: Browse multiple photos with smooth transitions
- **Real-time Chat**: Instant messaging with matches
- **Preferences**: Age range and distance filtering

### 📸 Photo Management
- Upload up to 6 photos
- Drag & drop interface
- First photo is main profile picture
- Photo carousel in swipe view
- Secure CDN hosting via UploadThing

### 🛡️ Privacy & Security
- Secure authentication with NextAuth
- Encrypted database with Neon PostgreSQL
- Profile completion required before browsing
- Respectful, halal interaction environment

## 🚀 Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **API**: [tRPC](https://trpc.io/) - End-to-end typesafe APIs
- **Database**: [Neon PostgreSQL](https://neon.tech/) - Serverless Postgres
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
- **Auth**: [NextAuth v5](https://next-auth.js.org/)
- **File Upload**: [UploadThing](https://uploadthing.com/)
- **UI**: [Shadcn UI](https://ui.shadcn.com/) + [Tailwind CSS](https://tailwindcss.com/)
- **Forms**: React Hook Form + Zod validation

## 📋 Quick Start

### Prerequisites
- Node.js 18+
- Neon PostgreSQL account (free)
- UploadThing account (free)

### Installation

1. **Clone and install dependencies:**
```bash
git clone <your-repo>
cd nikkly
npm install
```

2. **Set up environment variables:**

Create `.env.local` and `.env` files:

```env
# Database (Get from: https://neon.tech)
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require

# Auth (Generate: openssl rand -base64 32)
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000

# UploadThing (Get from: https://uploadthing.com)
UPLOADTHING_SECRET=your-uploadthing-secret
UPLOADTHING_APP_ID=your-uploadthing-app-id

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

3. **Push database schema:**
```bash
npm run db:push
```

4. **Run development server:**
```bash
npm run dev
```

5. **Open** http://localhost:3000

## 📱 User Flow

1. **Landing Page** → Beautiful intro with Islamic values highlighted
2. **Sign Up** → Quick email/password registration
3. **Onboarding** → 6-step profile creation:
   - Basic Info (name, age, gender, bio)
   - Location (city, country)
   - Religious Values (5 Islamic preference fields)
   - Personal Details (marital status, children, education)
   - Preferences (age range, distance)
   - Photos (upload 1-6 photos)
4. **Discover** → Swipe on potential matches
5. **Matches** → View all mutual matches
6. **Chat** → Message your matches
7. **Profile** → View and manage your profile

## 🗂️ Project Structure

```
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth pages (login, register)
│   ├── api/               # API routes (tRPC, NextAuth, UploadThing)
│   ├── app/               # Main app (protected routes)
│   │   ├── page.tsx       # Swipe interface
│   │   ├── matches/       # Matches list
│   │   ├── chat/          # Chat with matches
│   │   └── profile/       # User profile
│   ├── onboarding/        # 6-step profile creation
│   └── page.tsx           # Landing page
├── src/
│   ├── app/api/           # UploadThing core
│   ├── db/                # Database schema & connection
│   ├── lib/               # Utils, auth, tRPC client
│   └── server/            # tRPC server & routers
│       └── routers/       # API endpoints (auth, profile, swipe, match, message)
├── components/
│   └── ui/                # Shadcn UI components
└── public/                # Static assets (logos)
```

## 📊 Database Schema

- **users** - Authentication (email, password hash)
- **profiles** - User profiles with Islamic preferences
- **swipes** - Track user interactions (like, pass, super_like)
- **matches** - Mutual likes
- **messages** - Chat messages

## 🔧 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint

npm run db:push      # Push schema to database
npm run db:generate  # Generate migrations
npm run db:studio    # Open Drizzle Studio (GUI)
```

## 🌐 Deployment

Ready to deploy on [Vercel](https://vercel.com):

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy!

## 📚 Documentation

For detailed setup instructions, see [SETUP.md](./SETUP.md)

## 🤝 Contributing

This is a private project, but suggestions are welcome!

## 📄 License

Private - All rights reserved

## 🙏 Acknowledgments

- Built with love for the Muslim community
- Designed for respectful, halal connections
- Prioritizing Islamic values in modern tech

---

**Made with ❤️ for Muslims worldwide**

