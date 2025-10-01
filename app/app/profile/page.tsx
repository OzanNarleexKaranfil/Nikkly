'use client';

import { trpc } from '../../../src/lib/trpc/client';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Loader2, LogOut, Edit, Heart, Users, Filter } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function ProfilePage() {
  const router = useRouter();
  const { data: profile, isLoading } = trpc.profile.get.useQuery(undefined, {
    retry: false,
  });

  useEffect(() => {
    if (!isLoading && !profile) {
      router.push('/onboarding');
    }
  }, [isLoading, profile, router]);

  const handleSignOut = async () => {
    try {
      await signOut({ callbackUrl: '/' });
      toast.success('Signed out successfully');
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-9 w-48 bg-muted rounded" />
          <div className="flex gap-2">
            <div className="h-10 w-32 bg-muted rounded" />
            <div className="h-10 w-24 bg-muted rounded" />
          </div>
        </div>

        <Card>
          <CardContent className="p-6 space-y-6">
            {/* Avatar Skeleton */}
            <div className="flex justify-center">
              <div className="w-32 h-32 bg-muted rounded-full" />
            </div>

            {/* Info Skeleton */}
            <div className="text-center space-y-2">
              <div className="h-8 w-48 bg-muted rounded mx-auto" />
              <div className="h-4 w-32 bg-muted rounded mx-auto" />
            </div>

            {/* Badges Skeleton */}
            <div className="flex flex-wrap gap-2 justify-center">
              <div className="h-6 w-24 bg-muted rounded" />
              <div className="h-6 w-32 bg-muted rounded" />
              <div className="h-6 w-28 bg-muted rounded" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] space-y-4">
        <p className="text-xl text-muted-foreground">Profile not found</p>
      </div>
    );
  }

  const age = new Date().getFullYear() - new Date(profile.dateOfBirth).getFullYear();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Your Profile</h1>
        <div className="flex gap-2">
          <Link href="/app/profile/edit">
            <Button variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </Link>
          <Button variant="outline" onClick={handleSignOut}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>

      <Card className="shadow-xl border-2">
        <CardContent className="p-6 space-y-6">
          {/* Photos */}
          {profile.photos && profile.photos.length > 0 ? (
            <div className="grid grid-cols-3 gap-4">
              {profile.photos.map((photo, index) => (
                <div key={index} className="relative aspect-square group">
                  <img
                    src={photo}
                    alt={`${profile.firstName} photo ${index + 1}`}
                    className="w-full h-full object-cover rounded-xl shadow-md group-hover:shadow-xl transition-all"
                  />
                  {index === 0 && (
                    <div className="absolute top-2 left-2 bg-gradient-to-r from-primary to-accent text-white text-xs px-3 py-1 rounded-full shadow-lg">
                      Main Photo
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-32 h-32 rounded-full flex items-center justify-center bg-gradient-to-br from-primary to-accent shadow-xl">
                <span className="text-6xl font-bold text-white">
                  {profile.firstName[0]}{profile.lastName[0]}
                </span>
              </div>
            </div>
          )}

          {/* Basic Info */}
          <div className="text-center">
            <h2 className="text-3xl font-bold">
              {profile.firstName} {profile.lastName}, {age}
            </h2>
            <p className="text-muted-foreground">
              {profile.city}, {profile.country}
            </p>
          </div>

          {/* Bio */}
          {profile.bio && (
            <div>
              <h3 className="font-semibold mb-2">About Me</h3>
              <p className="text-sm">{profile.bio}</p>
            </div>
          )}

          {/* Religious Info */}
          <div className="bg-gradient-to-br from-primary/5 to-accent/5 p-4 rounded-xl border border-primary/20">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              Religious Values
            </h3>
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-primary hover:bg-primary/90">{profile.religiosityLevel.replace('_', ' ')}</Badge>
              <Badge className="bg-primary hover:bg-primary/90">Prays {profile.prayerFrequency.replace('_', ' ')}</Badge>
              <Badge className="bg-accent hover:bg-accent/90">Hijab: {profile.hijabStatus.replace('_', ' ')}</Badge>
              {profile.quranReading && <Badge className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">Reads Quran</Badge>}
              {profile.islamicEducation && <Badge className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">Islamic Education</Badge>}
            </div>
          </div>

          {/* Personal Details */}
          <div className="bg-muted/50 p-4 rounded-xl space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Personal Details
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Marital Status</p>
                <p className="text-sm font-medium">
                  {profile.maritalStatus.replace('_', ' ')}
                </p>
              </div>
              {profile.educationLevel && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Education</p>
                  <p className="text-sm font-medium">
                    {profile.educationLevel.replace('_', ' ')}
                  </p>
                </div>
              )}
              {profile.occupation && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Occupation</p>
                  <p className="text-sm font-medium">{profile.occupation}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground mb-1">Children</p>
                <p className="text-sm font-medium">
                  {profile.hasChildren ? 'Has children' : 'No children'}
                </p>
                <p className="text-sm font-medium">
                  {profile.wantsChildren ? 'Wants children' : 'Doesn\'t want children'}
                </p>
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-gradient-to-br from-secondary/10 to-accent/10 p-4 rounded-xl border border-secondary/30">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Filter className="h-5 w-5 text-secondary" />
              Search Preferences
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Age Range:</span>
                <Badge variant="secondary">{profile.minAge} - {profile.maxAge} years</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Max Distance:</span>
                <Badge variant="secondary">{profile.maxDistance} km</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

