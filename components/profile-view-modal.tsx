'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from './ui/dialog';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { X, ChevronLeft, ChevronRight, MapPin, Briefcase, GraduationCap, Heart, Users } from 'lucide-react';
import { Separator } from './ui/separator';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';

interface Profile {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  gender: string;
  bio?: string | null;
  city: string;
  country: string;
  religiosityLevel: string;
  prayerFrequency: string;
  hijabStatus: string;
  quranReading?: boolean | null;
  islamicEducation?: boolean | null;
  maritalStatus: string;
  hasChildren?: boolean | null;
  wantsChildren?: boolean | null;
  educationLevel?: string | null;
  occupation?: string | null;
  photos?: string[] | null;
  userId: string;
  distance?: number | null;
}

interface ProfileViewModalProps {
  profile: Profile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions?: React.ReactNode;
}

export function ProfileViewModal({
  profile,
  open,
  onOpenChange,
  actions,
}: ProfileViewModalProps) {
  const [photoIndex, setPhotoIndex] = useState(0);

  const age = new Date().getFullYear() - new Date(profile.dateOfBirth).getFullYear();
  const photos = profile.photos || [];
  const hasPhotos = photos.length > 0;
  const hasMultiplePhotos = photos.length > 1;

  const formatLabel = (str: string) => {
    return str
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
        <VisuallyHidden>
          <DialogTitle>{profile.firstName}&apos;s Profile</DialogTitle>
        </VisuallyHidden>
        <div className="relative">
          {/* Close Button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-10 bg-background/80 backdrop-blur-sm hover:bg-background"
            onClick={() => onOpenChange(false)}
          >
            <X className="h-4 w-4" />
          </Button>

          {/* Photo Carousel */}
          <div className="relative aspect-[4/5] bg-gradient-to-br from-primary/20 to-primary/5">
            {hasPhotos ? (
              <>
                <img
                  src={photos[photoIndex]}
                  alt={profile.firstName}
                  className="w-full h-full object-cover"
                />

                {/* Photo Navigation */}
                {hasMultiplePhotos && (
                  <>
                    {photoIndex > 0 && (
                      <Button
                        variant="secondary"
                        size="icon"
                        className="absolute left-4 top-1/2 -translate-y-1/2"
                        onClick={() => setPhotoIndex(photoIndex - 1)}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                    )}

                    {photoIndex < photos.length - 1 && (
                      <Button
                        variant="secondary"
                        size="icon"
                        className="absolute right-4 top-1/2 -translate-y-1/2"
                        onClick={() => setPhotoIndex(photoIndex + 1)}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    )}

                    {/* Photo Indicators */}
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 px-4">
                      {photos.map((_, index) => (
                        <button
                          key={index}
                          className={`w-2 h-2 rounded-full transition-all ${
                            index === photoIndex
                              ? 'bg-white w-8'
                              : 'bg-white/50 hover:bg-white/75'
                          }`}
                          onClick={() => setPhotoIndex(index)}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-32 h-32 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-6xl font-bold text-primary">
                    {profile.firstName[0]}{profile.lastName[0]}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Profile Information */}
          <div className="p-6 space-y-6">
            {/* Header */}
            <div>
              <h2 className="text-3xl font-bold">
                {profile.firstName}, {age}
              </h2>
              <div className="flex items-center gap-2 text-muted-foreground mt-1">
                <MapPin className="h-4 w-4" />
                <span>
                  {profile.city}, {profile.country}
                  {profile.distance && (
                    <span className="ml-2 text-xs font-medium text-primary">
                      • {profile.distance} km away
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Bio */}
            {profile.bio && (
              <div>
                <p className="text-sm leading-relaxed">{profile.bio}</p>
              </div>
            )}

            <Separator />

            {/* Religious Values */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                Religious Values
              </h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">
                  {formatLabel(profile.religiosityLevel)}
                </Badge>
                <Badge variant="secondary">
                  Prays {formatLabel(profile.prayerFrequency)}
                </Badge>
                <Badge variant="secondary">
                  Hijab: {formatLabel(profile.hijabStatus)}
                </Badge>
                {profile.quranReading && (
                  <Badge variant="secondary">Reads Quran</Badge>
                )}
                {profile.islamicEducation && (
                  <Badge variant="secondary">Islamic Education</Badge>
                )}
              </div>
            </div>

            <Separator />

            {/* Personal Details */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Personal Details
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Marital Status:</span>
                  <p className="font-medium">{formatLabel(profile.maritalStatus)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Children:</span>
                  <p className="font-medium">
                    {profile.hasChildren ? 'Has children' : 'No children'}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Wants Children:</span>
                  <p className="font-medium">
                    {profile.wantsChildren ? 'Yes' : 'No'}
                  </p>
                </div>
              </div>
            </div>

            {/* Education & Career */}
            {(profile.educationLevel || profile.occupation) && (
              <>
                <Separator />
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-primary" />
                    Education & Career
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {profile.educationLevel && (
                      <div>
                        <span className="text-muted-foreground">Education:</span>
                        <p className="font-medium">{formatLabel(profile.educationLevel)}</p>
                      </div>
                    )}
                    {profile.occupation && (
                      <div>
                        <span className="text-muted-foreground">Occupation:</span>
                        <p className="font-medium">{profile.occupation}</p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Actions */}
            {actions && (
              <>
                <Separator />
                <div className="flex gap-3">
                  {actions}
                </div>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

