'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../../../../components/ui/button';
import { Input } from '../../../../components/ui/input';
import { Label } from '../../../../components/ui/label';
import { Textarea } from '../../../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { toast } from 'sonner';
import { trpc } from '../../../../src/lib/trpc/client';
import { Checkbox } from '../../../../components/ui/checkbox';
import { FileUpload } from '../../../../components/ui/file-upload';
import { useUploadThing } from '../../../../src/lib/uploadthing';
import { Loader2, ArrowLeft, MapPin, Check, ChevronsUpDown } from 'lucide-react';
import Link from 'next/link';
import { useGeolocation } from '../../../../hooks/use-geolocation';
import { countries, getCitiesForCountry } from '../../../../lib/locations';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '../../../../components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '../../../../components/ui/popover';
import { cn } from '../../../../lib/utils';

export default function EditProfilePage() {
  const router = useRouter();
  const { data: profile, isLoading: profileLoading } = trpc.profile.get.useQuery();
  const updateProfileMutation = trpc.profile.update.useMutation();
  const { startUpload } = useUploadThing('profileImage');
  const { location: geoLocation, isLoading: geoLoading, error: geoError, getLocation } = useGeolocation();
  const [openCountry, setOpenCountry] = useState(false);
  const [openCity, setOpenCity] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '' as 'male' | 'female' | '',
    bio: '',
    city: '',
    country: '',
    latitude: null as number | null,
    longitude: null as number | null,
    religiosityLevel: '' as 'practicing' | 'moderate' | 'learning' | '',
    prayerFrequency: '' as 'five_times' | 'sometimes' | 'learning' | '',
    hijabStatus: '' as 'yes' | 'no' | 'sometimes' | 'not_applicable' | '',
    quranReading: false,
    islamicEducation: false,
    maritalStatus: '' as 'never_married' | 'divorced' | 'widowed' | '',
    hasChildren: false,
    wantsChildren: true,
    educationLevel: '' as 'high_school' | 'bachelors' | 'masters' | 'phd' | 'other' | '',
    occupation: '',
    minAge: 18,
    maxAge: 99,
    maxDistance: 50,
    photos: [] as string[],
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        firstName: profile.firstName,
        lastName: profile.lastName,
        dateOfBirth: new Date(profile.dateOfBirth).toISOString().split('T')[0],
        gender: profile.gender,
        bio: profile.bio || '',
        city: profile.city,
        country: profile.country,
        latitude: profile.latitude ? parseFloat(profile.latitude) : null,
        longitude: profile.longitude ? parseFloat(profile.longitude) : null,
        religiosityLevel: profile.religiosityLevel,
        prayerFrequency: profile.prayerFrequency,
        hijabStatus: profile.hijabStatus,
        quranReading: profile.quranReading ?? false,
        islamicEducation: profile.islamicEducation ?? false,
        maritalStatus: profile.maritalStatus,
        hasChildren: profile.hasChildren ?? false,
        wantsChildren: profile.wantsChildren ?? true,
        educationLevel: profile.educationLevel || '',
        occupation: profile.occupation || '',
        minAge: profile.minAge ?? 18,
        maxAge: profile.maxAge ?? 99,
        maxDistance: profile.maxDistance ?? 50,
        photos: profile.photos || [],
      });
    }
  }, [profile]);

  // Auto-fill location when detected
  useEffect(() => {
    if (geoLocation) {
      setFormData(prev => ({
        ...prev,
        city: geoLocation.city || prev.city,
        country: geoLocation.country || prev.country,
        latitude: geoLocation.latitude,
        longitude: geoLocation.longitude,
      }));
      toast.success('Location detected successfully!');
    }
  }, [geoLocation]);

  const handlePhotoUpload = async (files: File[]) => {
    const uploaded = await startUpload(files);
    if (uploaded) {
      return uploaded.map((file) => file.url);
    }
    return [];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const updateData: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        dateOfBirth: new Date(formData.dateOfBirth),
        gender: formData.gender,
        bio: formData.bio || undefined,
        city: formData.city,
        country: formData.country,
        latitude: formData.latitude?.toString() || null,
        longitude: formData.longitude?.toString() || null,
        religiosityLevel: formData.religiosityLevel,
        prayerFrequency: formData.prayerFrequency,
        hijabStatus: formData.hijabStatus,
        quranReading: formData.quranReading,
        islamicEducation: formData.islamicEducation,
        maritalStatus: formData.maritalStatus,
        hasChildren: formData.hasChildren,
        wantsChildren: formData.wantsChildren,
        educationLevel: formData.educationLevel || null,
        occupation: formData.occupation || null,
        minAge: formData.minAge,
        maxAge: formData.maxAge,
        maxDistance: formData.maxDistance,
        photos: formData.photos,
      };

      await updateProfileMutation.mutateAsync(updateData);
      toast.success('Profile updated successfully!');
      router.push('/app/profile');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    }
  };

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/app/profile">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Edit Profile</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Photos */}
            <div className="space-y-2">
              <Label>Photos</Label>
              <FileUpload
                value={formData.photos}
                onChange={(urls) => setFormData({ ...formData, photos: urls })}
                onUpload={handlePhotoUpload}
                maxFiles={6}
                disabled={updateProfileMutation.isPending}
              />
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                placeholder="Tell others about yourself..."
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground">{formData.bio.length}/500</p>
            </div>

            {/* Location */}
            <div className="space-y-4">
              <h3 className="font-semibold">Location</h3>
              
              <Button
                type="button"
                variant="outline"
                onClick={getLocation}
                disabled={geoLoading}
                size="sm"
              >
                {geoLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Detecting...
                  </>
                ) : (
                  <>
                    <MapPin className="h-4 w-4 mr-2" />
                    Auto-Detect Location
                  </>
                )}
              </Button>
              {geoError && (
                <p className="text-xs text-destructive">{geoError}</p>
              )}

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Country</Label>
                  <Popover open={openCountry} onOpenChange={setOpenCountry}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openCountry}
                        className="w-full justify-between"
                      >
                        {formData.country || "Select country..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search country..." />
                        <CommandList>
                          <CommandEmpty>No country found.</CommandEmpty>
                          <CommandGroup>
                            {countries.map((country) => (
                              <CommandItem
                                key={country}
                                value={country}
                                onSelect={() => {
                                  setFormData({ ...formData, country, city: '' });
                                  setOpenCountry(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.country === country ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {country}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>City</Label>
                  {formData.country && getCitiesForCountry(formData.country).length > 0 ? (
                    <>
                      <Popover open={openCity} onOpenChange={setOpenCity}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openCity}
                            className="w-full justify-between"
                          >
                            {formData.city || "Select city..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                          <Command>
                            <CommandInput placeholder="Search city..." />
                            <CommandList>
                              <CommandEmpty>City not in list? Type manually below.</CommandEmpty>
                              <CommandGroup>
                                {getCitiesForCountry(formData.country).map((city) => (
                                  <CommandItem
                                    key={city}
                                    value={city}
                                    onSelect={() => {
                                      setFormData({ ...formData, city });
                                      setOpenCity(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        formData.city === city ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {city}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      <p className="text-xs text-muted-foreground text-center">
                        Or type manually:
                      </p>
                    </>
                  ) : null}
                  <Input
                    placeholder={formData.country ? "Enter your city..." : "Select country first..."}
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    required
                    disabled={!formData.country}
                  />
                </div>
              </div>
            </div>

            {/* Religious Values */}
            <div className="space-y-4">
              <h3 className="font-semibold">Religious Values</h3>
              
              <div className="space-y-2">
                <Label>Religiosity Level</Label>
                <Select value={formData.religiosityLevel} onValueChange={(value: any) => setFormData({ ...formData, religiosityLevel: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="practicing">Practicing</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="learning">Learning</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Prayer Frequency</Label>
                <Select value={formData.prayerFrequency} onValueChange={(value: any) => setFormData({ ...formData, prayerFrequency: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="five_times">Five Times Daily</SelectItem>
                    <SelectItem value="sometimes">Sometimes</SelectItem>
                    <SelectItem value="learning">Learning</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="quranReading"
                  checked={formData.quranReading}
                  onCheckedChange={(checked) => setFormData({ ...formData, quranReading: !!checked })}
                />
                <Label htmlFor="quranReading">I read the Quran regularly</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="islamicEducation"
                  checked={formData.islamicEducation}
                  onCheckedChange={(checked) => setFormData({ ...formData, islamicEducation: !!checked })}
                />
                <Label htmlFor="islamicEducation">I have Islamic education</Label>
              </div>
            </div>

            {/* Education & Career */}
            <div className="space-y-4">
              <h3 className="font-semibold">Education & Career</h3>
              
              <div className="space-y-2">
                <Label>Education Level</Label>
                <Select value={formData.educationLevel} onValueChange={(value: any) => setFormData({ ...formData, educationLevel: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high_school">High School</SelectItem>
                    <SelectItem value="bachelors">Bachelor&apos;s Degree</SelectItem>
                    <SelectItem value="masters">Master&apos;s Degree</SelectItem>
                    <SelectItem value="phd">PhD</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="occupation">Occupation</Label>
                <Input
                  id="occupation"
                  value={formData.occupation}
                  onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                />
              </div>
            </div>

            {/* Preferences */}
            <div className="space-y-4">
              <h3 className="font-semibold">Preferences</h3>
              
              <div className="space-y-2">
                <Label>Age Range: {formData.minAge} - {formData.maxAge}</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="minAge">Min Age</Label>
                    <Input
                      id="minAge"
                      type="number"
                      min="18"
                      max="99"
                      value={formData.minAge}
                      onChange={(e) => setFormData({ ...formData, minAge: parseInt(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxAge">Max Age</Label>
                    <Input
                      id="maxAge"
                      type="number"
                      min="18"
                      max="99"
                      value={formData.maxAge}
                      onChange={(e) => setFormData({ ...formData, maxAge: parseInt(e.target.value) })}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxDistance">Max Distance: {formData.maxDistance} km</Label>
                <Input
                  id="maxDistance"
                  type="range"
                  min="1"
                  max="500"
                  value={formData.maxDistance}
                  onChange={(e) => setFormData({ ...formData, maxDistance: parseInt(e.target.value) })}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/app/profile')}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateProfileMutation.isPending}
                className="flex-1"
              >
                {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

