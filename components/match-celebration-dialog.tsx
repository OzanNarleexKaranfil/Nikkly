'use client';

import { useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Heart, MessageCircle, Sparkles } from 'lucide-react';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import Link from 'next/link';
import confetti from 'canvas-confetti';

interface MatchCelebrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  matchedProfile: {
    firstName: string;
    lastName: string;
    photos: string[] | null;
  } | null;
  matchId: string | null;
}

export function MatchCelebrationDialog({
  open,
  onOpenChange,
  matchedProfile,
  matchId,
}: MatchCelebrationDialogProps) {
  useEffect(() => {
    if (open) {
      // Fire confetti when dialog opens
      const duration = 3000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

      function randomInRange(min: number, max: number) {
        return Math.random() * (max - min) + min;
      }

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);

        // Green and gold confetti
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
          colors: ['#22c55e', '#10b981', '#fbbf24', '#f59e0b', '#ffffff'],
        });
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
          colors: ['#22c55e', '#10b981', '#fbbf24', '#f59e0b', '#ffffff'],
        });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [open]);

  if (!matchedProfile) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <VisuallyHidden>
          <DialogTitle>It&apos;s a Match!</DialogTitle>
        </VisuallyHidden>
        
        <div className="text-center space-y-6 py-6">
          {/* Celebration Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2">
              <Sparkles className="h-12 w-12 text-secondary animate-pulse" />
              <Heart className="h-20 w-20 text-primary fill-primary animate-bounce" />
              <Sparkles className="h-12 w-12 text-secondary animate-pulse" />
            </div>
            <h2 className="text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent animate-gradient">
              It&apos;s a Match!
            </h2>
            <p className="text-lg text-muted-foreground">
              You and {matchedProfile.firstName} liked each other! 🎉
            </p>
          </div>

          {/* Profile Photos */}
          <div className="flex items-center justify-center gap-4">
            {/* Matched User's Photo */}
            <div className="relative">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary shadow-lg">
                {matchedProfile.photos && matchedProfile.photos.length > 0 ? (
                  <img
                    src={matchedProfile.photos[0]}
                    alt={matchedProfile.firstName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary">
                      {matchedProfile.firstName[0]}{matchedProfile.lastName[0]}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Heart Icon */}
            <Heart className="h-8 w-8 text-red-500 fill-red-500" />

            {/* Current User Placeholder */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary/50 border-4 border-primary shadow-lg flex items-center justify-center">
              <span className="text-2xl font-bold text-white">You</span>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            {matchId && (
              <Link href={`/app/chat/${matchId}`} className="block">
                <Button size="lg" className="w-full">
                  <MessageCircle className="h-5 w-5 mr-2" />
                  Send Message
                </Button>
              </Link>
            )}
            <Button
              size="lg"
              variant="outline"
              className="w-full"
              onClick={() => onOpenChange(false)}
            >
              Keep Swiping
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

