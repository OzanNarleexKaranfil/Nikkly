import { auth } from '../src/lib/auth';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '../components/ui/button';
import { Heart, MessageCircle, Shield, Users } from 'lucide-react';

export default async function HomePage() {
  const session = await auth();

  if (session) {
    redirect('/app');
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Hero Section */}
      <header className="container mx-auto px-4 py-6 sticky top-0 bg-background/80 backdrop-blur-lg z-50 border-b">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src="/Nikkly_logo_with_text.png"
              alt="Nikkly"
              width={150}
              height={40}
              priority
              className="transition-transform hover:scale-105"
            />
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="hover:bg-primary/10">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button className="bg-gradient-to-r from-primary to-accent hover:shadow-lg transition-all">
                Get Started
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="container mx-auto px-4 py-20 text-center relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 -z-10 opacity-5">
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>

          <div className="max-w-3xl mx-auto space-y-6 relative">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-4">
              <Heart className="h-4 w-4" />
              <span className="text-sm font-medium">Trusted by thousands of Muslims worldwide</span>
            </div>
            
            <h1 className="text-5xl font-bold tracking-tight sm:text-7xl bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient">
              Find Your Perfect Match with Islamic Values
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Connect with Muslims seeking meaningful relationships built on faith,
              respect, and shared values in a halal environment.
            </p>
            
            <div className="flex items-center justify-center gap-4 pt-6">
              <Link href="/register">
                <Button 
                  size="lg" 
                  className="text-lg px-8 bg-gradient-to-r from-primary to-accent hover:shadow-xl hover:scale-105 transition-all"
                >
                  <Heart className="mr-2 h-5 w-5" />
                  Start Your Journey
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="text-lg px-8 border-2 hover:bg-primary/5 transition-all">
                  Sign In
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto pt-12">
              <div>
                <p className="text-3xl font-bold text-primary">10K+</p>
                <p className="text-sm text-muted-foreground">Active Users</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-primary">5K+</p>
                <p className="text-sm text-muted-foreground">Matches Made</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-primary">67</p>
                <p className="text-sm text-muted-foreground">Countries</p>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="container mx-auto px-4 py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why Choose Nikkly?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Experience a modern, respectful platform designed specifically for Muslims
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="group text-center space-y-4 p-6 rounded-2xl hover:bg-primary/5 transition-all hover:shadow-lg">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold">Faith-Based</h3>
              <p className="text-muted-foreground text-sm">
                Built for Muslims who prioritize Islamic values in their search for a life partner.
              </p>
            </div>

            <div className="group text-center space-y-4 p-6 rounded-2xl hover:bg-primary/5 transition-all hover:shadow-lg">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-accent to-primary rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold">Meaningful Connections</h3>
              <p className="text-muted-foreground text-sm">
                Match with people who share your values, goals, and commitment to faith.
              </p>
            </div>

            <div className="group text-center space-y-4 p-6 rounded-2xl hover:bg-primary/5 transition-all hover:shadow-lg">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <MessageCircle className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold">Easy Communication</h3>
              <p className="text-muted-foreground text-sm">
                Chat with matches in a respectful, secure environment designed for halal connections.
              </p>
            </div>

            <div className="group text-center space-y-4 p-6 rounded-2xl hover:bg-primary/5 transition-all hover:shadow-lg">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-accent to-primary rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold">Growing Community</h3>
              <p className="text-muted-foreground text-sm">
                Join thousands of Muslims worldwide looking for their perfect match.
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="container mx-auto px-4 py-20">
          <div className="relative overflow-hidden bg-gradient-to-br from-primary via-accent to-primary rounded-3xl p-12 text-center shadow-2xl">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>
            
            <div className="relative z-10 text-white">
              <h2 className="text-4xl font-bold mb-4">
                Ready to Find Your Life Partner?
              </h2>
              <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
                Join Nikkly today and start your journey towards a blessed marriage. Connect with compatible Muslims in your area.
              </p>
              <Link href="/register">
                <Button 
                  size="lg" 
                  className="bg-white text-primary hover:bg-white/90 text-lg px-8 shadow-xl hover:scale-105 transition-all"
                >
                  <Heart className="mr-2 h-5 w-5" />
                  Create Free Account
                </Button>
              </Link>
            </div>
        </div>
        </section>
      </main>

      <footer className="border-t mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
          <p>&copy; 2025 Nikkly. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
