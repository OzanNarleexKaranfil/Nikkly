'use client';

import { useState } from 'react';
import { trpc } from '../../../src/lib/trpc/client';
import { Card, CardContent } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Loader2, MessageCircle, Info, Heart } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { ProfileViewModal } from '../../../components/profile-view-modal';
import { useRouter } from 'next/navigation';
import { MatchCardSkeleton } from '../../../components/match-card-skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../../components/ui/alert-dialog';
import { toast } from 'sonner';

export default function MatchesPage() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const { data: matches, isLoading } = trpc.match.getMatches.useQuery();
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [unmatchDialogOpen, setUnmatchDialogOpen] = useState(false);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);

  const unmatchMutation = trpc.unmatch.unmatch.useMutation({
    onSuccess: () => {
      toast.success('Match removed successfully');
      utils.match.getMatches.invalidate();
      setUnmatchDialogOpen(false);
      setSelectedMatchId(null);
    },
    onError: () => {
      toast.error('Failed to unmatch');
    },
  });

  const handleUnmatch = () => {
    if (selectedMatchId) {
      unmatchMutation.mutate({ matchId: selectedMatchId });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Your Matches</h1>
          <p className="text-muted-foreground">Loading your matches...</p>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <MatchCardSkeleton />
          <MatchCardSkeleton />
          <MatchCardSkeleton />
          <MatchCardSkeleton />
        </div>
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] space-y-6 animate-in fade-in zoom-in duration-500">
        <div className="relative">
          <div className="w-32 h-32 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full flex items-center justify-center animate-pulse">
            <MessageCircle className="h-16 w-16 text-primary" />
          </div>
          <div className="absolute -top-2 -right-2 w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center">
            <Heart className="h-6 w-6 text-secondary" />
          </div>
        </div>
        <div className="text-center space-y-2">
          <p className="text-2xl font-bold">No matches yet</p>
          <p className="text-muted-foreground max-w-sm">
            Start swiping to find your perfect match! When you both like each other, you'll appear here.
          </p>
        </div>
        <Link href="/app">
          <Button className="bg-gradient-to-r from-primary to-accent hover:shadow-lg transition-all">
            <Heart className="mr-2 h-4 w-4" />
            Start Swiping
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 p-6 rounded-2xl border border-primary/20">
        <h1 className="text-3xl font-bold mb-2">Your Matches</h1>
        <p className="text-muted-foreground">
          You have <span className="font-bold text-primary">{matches.length}</span> {matches.length === 1 ? 'match' : 'matches'}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {matches.map((match) => {
          if (!match.profile) return null;

          const age = new Date().getFullYear() - new Date(match.profile.dateOfBirth).getFullYear();

          return (
            <Card key={match.matchId} className="group hover:shadow-2xl transition-all hover:scale-[1.02] border-2 hover:border-primary/20">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-20 h-20 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden bg-gradient-to-br from-primary to-accent shadow-lg group-hover:scale-110 transition-transform">
                      {match.profile.photos && match.profile.photos.length > 0 ? (
                        <img
                          src={match.profile.photos[0]}
                          alt={match.profile.firstName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-2xl font-bold text-white">
                          {match.profile.firstName[0]}{match.profile.lastName[0]}
                        </span>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <div>
                        <h3 className="text-xl font-semibold">
                          {match.profile.firstName}, {age}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {match.profile.city}, {match.profile.country}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        <Badge variant="secondary" className="text-xs">
                          {match.profile.religiosityLevel}
                        </Badge>
                        {match.profile.occupation && (
                          <Badge variant="secondary" className="text-xs">
                            {match.profile.occupation}
                          </Badge>
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground">
                        Matched {formatDistanceToNow(new Date(match.createdAt))} ago
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 hover:bg-primary/5 hover:border-primary transition-all"
                      onClick={() => {
                        setSelectedProfile(match.profile);
                        setShowProfileModal(true);
                      }}
                    >
                      <Info className="h-4 w-4 mr-2" />
                      View Profile
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:scale-105 transition-all"
                      onClick={() => router.push(`/app/chat/${match.matchId}`)}
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Message
                    </Button>
                  </div>
                </CardContent>
              </Card>
          );
        })}
      </div>

      {/* Profile Modal */}
      {selectedProfile && (
        <ProfileViewModal
          profile={selectedProfile}
          open={showProfileModal}
          onOpenChange={setShowProfileModal}
          actions={
            <Button
              variant="destructive"
              className="w-full"
              onClick={() => {
                setShowProfileModal(false);
                setSelectedMatchId(matches?.find(m => m.profile?.userId === selectedProfile.userId)?.matchId || null);
                setUnmatchDialogOpen(true);
              }}
            >
              Unmatch
            </Button>
          }
        />
      )}

      {/* Unmatch Confirmation Dialog */}
      <AlertDialog open={unmatchDialogOpen} onOpenChange={setUnmatchDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unmatch?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unmatch? This will remove the match and all messages. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleUnmatch}
              disabled={unmatchMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {unmatchMutation.isPending ? 'Unmatching...' : 'Unmatch'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

