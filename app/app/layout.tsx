'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, MessageCircle, User, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { trpc } from '../../src/lib/trpc/client';
import { ThemeToggle } from '../../components/theme-toggle';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  
  const { data: profile } = trpc.profile.get.useQuery(undefined, {
    enabled: !!session,
    retry: false,
  });
  
  const { data: unreadData } = trpc.message.getUnreadCount.useQuery(undefined, {
    refetchInterval: 30000, // Refresh every 30 seconds
    enabled: !!session,
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated' && profile === null) {
      router.push('/onboarding');
    }
  }, [status, profile, router]);

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link href="/app" className="flex items-center gap-2">
              <Image
                src="/Nikkly_logo_with_text.png"
                alt="Nikkly"
                width={120}
                height={32}
              />
            </Link>

            <nav className="flex items-center gap-2">
              <Link href="/app">
                <Button 
                  variant={pathname === '/app' ? 'default' : 'ghost'} 
                  size="icon"
                  className={pathname === '/app' ? 'bg-gradient-to-br from-primary to-accent' : 'hover:bg-primary/10'}
                >
                  <Heart className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/app/matches">
                <Button 
                  variant={pathname?.startsWith('/app/matches') || pathname?.startsWith('/app/chat') ? 'default' : 'ghost'} 
                  size="icon"
                  className={pathname?.startsWith('/app/matches') || pathname?.startsWith('/app/chat') 
                    ? 'bg-gradient-to-br from-primary to-accent relative' 
                    : 'hover:bg-primary/10 relative'}
                >
                  <MessageCircle className="h-5 w-5" />
                  {unreadData && unreadData.unreadCount > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs animate-pulse"
                    >
                      {unreadData.unreadCount > 9 ? '9+' : unreadData.unreadCount}
                    </Badge>
                  )}
                </Button>
              </Link>
              <Link href="/app/profile">
                <Button 
                  variant={pathname?.startsWith('/app/profile') ? 'default' : 'ghost'} 
                  size="icon"
                  className={pathname?.startsWith('/app/profile') ? 'bg-gradient-to-br from-primary to-accent' : 'hover:bg-primary/10'}
                >
                  <User className="h-5 w-5" />
                </Button>
              </Link>
              <ThemeToggle />
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}

