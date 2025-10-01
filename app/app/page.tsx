'use client';

import { useState, useEffect } from 'react';
import { trpc } from '../../src/lib/trpc/client';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Heart, X, Star, Loader2, ChevronLeft, ChevronRight, Filter, Info } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '../../components/ui/sheet';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Slider } from '../../components/ui/slider';
import { ProfileViewModal } from '../../components/profile-view-modal';
import { ProfileCardSkeleton } from '../../components/profile-card-skeleton';
import { ReportDialog } from '../../components/report-dialog';
import { MatchCelebrationDialog } from '../../components/match-celebration-dialog';
import { Flag } from 'lucide-react';

export default function DiscoverPage() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [matchDialogOpen, setMatchDialogOpen] = useState(false);
  const [matchedProfile, setMatchedProfile] = useState<any>(null);
  const [matchId, setMatchId] = useState<string | null>(null);
  const [expandDistance, setExpandDistance] = useState(false);
  const [filters, setFilters] = useState({
    religiosityLevel: 'all' as string,
    minAge: 18,
    maxAge: 99,
  });
  const [appliedFilters, setAppliedFilters] = useState(filters);
  
  // Check if user has profile
  const { data: currentUserProfile } = trpc.profile.get.useQuery(undefined, {
    retry: false,
  });

  useEffect(() => {
    if (currentUserProfile === null) {
      router.push('/onboarding');
    }
  }, [currentUserProfile, router]);
  
  const { data: profiles, isLoading, refetch } = trpc.swipe.getDiscoverProfiles.useQuery({
    limit: 10,
    expandDistance,
  });

  const swipeMutation = trpc.swipe.swipe.useMutation({
    onSuccess: (data: { matched: boolean; matchId: string | null }, variables: any) => {
      if (data.matched && data.matchId) {
        // Find matched profile and show celebration
        const matched = profiles?.find((p: any) => p.userId === variables.targetUserId);
        if (matched) {
          setMatchedProfile(matched);
          setMatchId(data.matchId);
          setMatchDialogOpen(true);
        }
      }
      setCurrentIndex(currentIndex + 1);
      setPhotoIndex(0); // Reset photo index for next profile
    },
    onError: () => {
      toast.error('Something went wrong');
    },
  });

  // Helper functions
  const applyFilters = () => {
    setAppliedFilters(filters);
    setCurrentIndex(0);
    setPhotoIndex(0);
    refetch();
  };

  const resetFilters = () => {
    const defaultFilters = {
      religiosityLevel: 'all',
      minAge: 18,
      maxAge: 99,
    };
    setFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
    setExpandDistance(false);
    setCurrentIndex(0);
    setPhotoIndex(0);
    refetch();
  };

  const handleExpandDistance = () => {
    setExpandDistance(true);
    setCurrentIndex(0);
    setPhotoIndex(0);
    refetch();
  };

  // Filter profiles based on applied filters
  const filteredProfiles = profiles?.filter((profile: any) => {
    const age = new Date().getFullYear() - new Date(profile.dateOfBirth).getFullYear();
    
    if (age < appliedFilters.minAge || age > appliedFilters.maxAge) {
      return false;
    }
    
    if (appliedFilters.religiosityLevel !== 'all' && profile.religiosityLevel !== appliedFilters.religiosityLevel) {
      return false;
    }
    
    return true;
  });

  const hasActiveFilters = appliedFilters.religiosityLevel !== 'all' || appliedFilters.minAge !== 18 || appliedFilters.maxAge !== 99;

  const currentProfile = filteredProfiles?.[currentIndex];

  const handleSwipe = (action: 'like' | 'pass' | 'super_like') => {
    if (!currentProfile) return;

    swipeMutation.mutate({
      targetUserId: currentProfile.userId,
      action,
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Discover</h2>
          <Button variant="outline" disabled>
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </div>
        <ProfileCardSkeleton />
      </div>
    );
  }

  if (!filteredProfiles || filteredProfiles.length === 0 || !currentProfile) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Discover</h2>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant={hasActiveFilters ? "default" : "outline"}>
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Filter Preferences</SheetTitle>
                <SheetDescription>
                  Customize your discover feed
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-6 mt-6">
                <div className="space-y-2">
                  <Label>Religiosity Level</Label>
                  <Select 
                    value={filters.religiosityLevel} 
                    onValueChange={(value) => setFilters({ ...filters, religiosityLevel: value })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="practicing">Practicing</SelectItem>
                      <SelectItem value="moderate">Moderate</SelectItem>
                      <SelectItem value="learning">Learning</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-4">
                  <Label>Age Range: {filters.minAge} - {filters.maxAge}</Label>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Min Age: {filters.minAge}</Label>
                      <Slider
                        min={18}
                        max={99}
                        step={1}
                        value={[filters.minAge]}
                        onValueChange={([value]) => setFilters({ ...filters, minAge: value })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Max Age: {filters.maxAge}</Label>
                      <Slider
                        min={18}
                        max={99}
                        step={1}
                        value={[filters.maxAge]}
                        onValueChange={([value]) => setFilters({ ...filters, maxAge: value })}
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-2 pt-4">
                  <Button onClick={applyFilters} className="w-full">Apply Filters</Button>
                  <Button onClick={resetFilters} variant="outline" className="w-full">Reset</Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
        <div className="flex flex-col items-center justify-center h-[calc(100vh-300px)] space-y-4">
          <p className="text-xl text-muted-foreground">
            {hasActiveFilters ? 'No profiles match your filters' : 'No more profiles to show'}
          </p>
          <div className="flex flex-col gap-2 w-full max-w-xs">
            {!expandDistance && (
              <Button onClick={handleExpandDistance} variant="default">
                Expand Search Distance
              </Button>
            )}
            {hasActiveFilters ? (
              <Button onClick={resetFilters} variant="outline">Clear Filters</Button>
            ) : (
              <Button onClick={() => refetch()} variant="outline">Refresh</Button>
            )}
            {expandDistance && (
              <p className="text-xs text-center text-muted-foreground">
                Search expanded to 2x your max distance
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const age = new Date().getFullYear() - new Date(currentProfile.dateOfBirth).getFullYear();
  const photos = currentProfile.photos || [];
  const hasPhotos = photos.length > 0;
  const hasMultiplePhotos = photos.length > 1;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Filter Button */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Discover</h2>
        <Sheet>
          <SheetTrigger asChild>
            <Button 
              variant={hasActiveFilters ? "default" : "outline"}
              className={hasActiveFilters ? 'bg-gradient-to-r from-primary to-accent shadow-lg' : 'hover:bg-primary/5'}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {hasActiveFilters && (
                <span className="ml-2 bg-white text-primary rounded-full w-5 h-5 text-xs flex items-center justify-center font-bold animate-pulse">
                  !
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Filter Preferences</SheetTitle>
              <SheetDescription>
                Customize your discover feed to find better matches
              </SheetDescription>
            </SheetHeader>
            
            <div className="space-y-6 mt-6">
              {/* Religiosity Level */}
              <div className="space-y-2">
                <Label>Religiosity Level</Label>
                <Select 
                  value={filters.religiosityLevel} 
                  onValueChange={(value) => setFilters({ ...filters, religiosityLevel: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="practicing">Practicing</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="learning">Learning</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Age Range */}
              <div className="space-y-4">
                <Label>Age Range: {filters.minAge} - {filters.maxAge}</Label>
                <div className="space-y-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Min Age: {filters.minAge}</Label>
                    <Slider
                      min={18}
                      max={99}
                      step={1}
                      value={[filters.minAge]}
                      onValueChange={([value]) => setFilters({ ...filters, minAge: value })}
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Max Age: {filters.maxAge}</Label>
                    <Slider
                      min={18}
                      max={99}
                      step={1}
                      value={[filters.maxAge]}
                      onValueChange={([value]) => setFilters({ ...filters, maxAge: value })}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-4">
                <Button 
                  onClick={applyFilters} 
                  className="w-full bg-gradient-to-r from-primary to-accent hover:shadow-lg transition-all"
                >
                  Apply Filters
                </Button>
                <Button 
                  onClick={resetFilters} 
                  variant="outline" 
                  className="w-full hover:bg-primary/5"
                >
                  Reset Filters
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <Card className="overflow-hidden shadow-2xl hover:shadow-3xl transition-all">
        {/* Profile Image with Carousel */}
        <div className="aspect-[3/4] relative bg-gradient-to-br from-primary/20 via-accent/10 to-primary/5 group">
          {hasPhotos ? (
            <>
              <img
                src={photos[photoIndex]}
                alt={currentProfile.firstName}
                className="w-full h-full object-cover"
              />
              
              {/* Photo Navigation */}
              {hasMultiplePhotos && (
                <>
                  {/* Navigation Buttons */}
                  {photoIndex > 0 && (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => setPhotoIndex(photoIndex - 1)}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                  )}
                  
                  {photoIndex < photos.length - 1 && (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => setPhotoIndex(photoIndex + 1)}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  )}

                  {/* Photo Indicators */}
                  <div className="absolute top-4 left-0 right-0 flex justify-center gap-1 px-4">
                    {photos.map((_: string, index: number) => (
                      <div
                        key={index}
                        className={`h-1 flex-1 rounded-full transition-all ${
                          index === photoIndex ? 'bg-white' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center space-y-2 p-8">
                <div className="w-32 h-32 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-6xl font-bold text-primary">
                    {currentProfile.firstName[0]}{currentProfile.lastName[0]}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <CardContent className="p-6 space-y-4">
          {/* Name and Age */}
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-3xl font-bold">
                {currentProfile.firstName}, {age}
              </h2>
              <p className="text-muted-foreground">
                {currentProfile.city}, {currentProfile.country}
                {('distance' in currentProfile && (currentProfile as any).distance != null) && (
                  <span className="ml-2 text-xs">• {(currentProfile as any).distance} km away</span>
                )}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowProfileModal(true)}
            >
              <Info className="h-5 w-5" />
            </Button>
          </div>

          {/* Bio */}
          {currentProfile.bio && (
            <p className="text-sm">{currentProfile.bio}</p>
          )}

          {/* Religious Info */}
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">
              {currentProfile.religiosityLevel.replace('_', ' ')}
            </Badge>
            <Badge variant="secondary">
              Prays {currentProfile.prayerFrequency.replace('_', ' ')}
            </Badge>
            {currentProfile.quranReading && (
              <Badge variant="secondary">Reads Quran</Badge>
            )}
            {currentProfile.islamicEducation && (
              <Badge variant="secondary">Islamic Education</Badge>
            )}
          </div>

          {/* Personal Details */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Marital Status:</span>
              <p className="font-medium">{currentProfile.maritalStatus.replace('_', ' ')}</p>
            </div>
            {currentProfile.educationLevel && (
              <div>
                <span className="text-muted-foreground">Education:</span>
                <p className="font-medium">{currentProfile.educationLevel.replace('_', ' ')}</p>
              </div>
            )}
            {currentProfile.occupation && (
              <div>
                <span className="text-muted-foreground">Occupation:</span>
                <p className="font-medium">{currentProfile.occupation}</p>
              </div>
            )}
            <div>
              <span className="text-muted-foreground">Children:</span>
              <p className="font-medium">
                {currentProfile.hasChildren ? 'Has children' : 'No children'}
                {currentProfile.wantsChildren && ' • Wants children'}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-6 pt-6">
            <Button
              size="lg"
              variant="outline"
              className="rounded-full h-16 w-16 border-2 border-destructive/50 hover:bg-destructive/10 hover:border-destructive hover:scale-110 transition-all shadow-lg"
              onClick={() => handleSwipe('pass')}
              disabled={swipeMutation.isPending}
            >
              <X className="h-8 w-8 text-destructive" />
            </Button>

            <Button
              size="lg"
              className="rounded-full h-24 w-24 bg-gradient-to-br from-primary to-accent hover:shadow-2xl hover:scale-110 transition-all shadow-xl"
              onClick={() => handleSwipe('like')}
              disabled={swipeMutation.isPending}
            >
              <Heart className="h-12 w-12" />
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="rounded-full h-16 w-16 border-2 border-secondary/50 hover:bg-secondary/20 hover:border-secondary hover:scale-110 transition-all shadow-lg"
              onClick={() => handleSwipe('super_like')}
              disabled={swipeMutation.isPending}
            >
              <Star className="h-8 w-8 text-secondary fill-secondary" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Progress indicator */}
      <div className="text-center space-y-1">
        <p className="text-sm text-muted-foreground">
          {currentIndex + 1} of {filteredProfiles.length}
          {hasActiveFilters && <span className="ml-2 text-primary">(filtered)</span>}
          {expandDistance && <span className="ml-2 text-primary">(expanded search)</span>}
        </p>
      </div>

      {/* Profile Modal */}
      <ProfileViewModal
        profile={currentProfile}
        open={showProfileModal}
        onOpenChange={setShowProfileModal}
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowProfileModal(false);
                setReportDialogOpen(true);
              }}
            >
              <Flag className="h-4 w-4 mr-2" />
              Report
            </Button>
            <div className="flex-1 flex gap-2">
              <Button
                variant="outline"
                size="lg"
                className="flex-1"
                onClick={() => {
                  setShowProfileModal(false);
                  handleSwipe('pass');
                }}
              >
                <X className="h-5 w-5 mr-2" />
                Pass
              </Button>
              <Button
                size="lg"
                className="flex-1"
                onClick={() => {
                  setShowProfileModal(false);
                  handleSwipe('like');
                }}
              >
                <Heart className="h-5 w-5 mr-2" />
                Like
              </Button>
            </div>
          </>
        }
      />

      {/* Report Dialog */}
      <ReportDialog
        open={reportDialogOpen}
        onOpenChange={setReportDialogOpen}
        reportedUserId={currentProfile.userId}
        reportedUserName={currentProfile.firstName}
      />

      {/* Match Celebration Dialog */}
      <MatchCelebrationDialog
        open={matchDialogOpen}
        onOpenChange={setMatchDialogOpen}
        matchedProfile={matchedProfile}
        matchId={matchId}
      />
    </div>
  );
}

