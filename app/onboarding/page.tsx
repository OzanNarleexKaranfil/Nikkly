'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Progress } from '../../components/ui/progress';
import { toast } from 'sonner';
import { trpc } from '../../src/lib/trpc/client';
import { Checkbox } from '../../components/ui/checkbox';
import { FileUpload } from '../../components/ui/file-upload';
import { useUploadThing } from '../../src/lib/uploadthing';
import { signOut } from 'next-auth/react';
import { LogOut, MapPin, Loader2 as LoaderIcon } from 'lucide-react';
import { useGeolocation } from '../../hooks/use-geolocation';
import { countries, getCitiesForCountry } from '../../lib/locations';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '../../components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '../../components/ui/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '../../lib/utils';

const STEPS = [
  'Basic Info',
  'Location',
  'Religious Values',
  'Personal Details',
  'Preferences',
  'Photos',
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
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

  const { startUpload } = useUploadThing('profileImage');
  const { location: geoLocation, isLoading: geoLoading, error: geoError, getLocation } = useGeolocation();

  const createProfileMutation = trpc.profile.create.useMutation();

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

  const progress = ((step + 1) / STEPS.length) * 100;

  const handleNext = () => {
    // Validate current step
    if (step === 0) {
      if (!formData.firstName || !formData.lastName || !formData.dateOfBirth || !formData.gender) {
        toast.error('Please fill in all required fields');
        return;
      }
    }
    if (step === 1) {
      if (!formData.city || !formData.country) {
        toast.error('Please fill in your location');
        return;
      }
    }
    if (step === 2) {
      if (!formData.religiosityLevel || !formData.prayerFrequency || !formData.hijabStatus) {
        toast.error('Please complete your religious profile');
        return;
      }
    }
    if (step === 3) {
      if (!formData.maritalStatus) {
        toast.error('Please select your marital status');
        return;
      }
    }
    if (step === 5) {
      if (formData.photos.length === 0) {
        toast.error('Please upload at least one photo');
        return;
      }
    }

    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const handlePhotoUpload = async (files: File[]) => {
    const uploaded = await startUpload(files);
    if (uploaded) {
      return uploaded.map((file) => file.url);
    }
    return [];
  };

  const handleSubmit = async () => {
    try {
      const profileData: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        dateOfBirth: new Date(formData.dateOfBirth),
        gender: formData.gender as 'male' | 'female',
        bio: formData.bio || undefined,
        city: formData.city,
        country: formData.country,
        latitude: formData.latitude?.toString() || null,
        longitude: formData.longitude?.toString() || null,
        religiosityLevel: formData.religiosityLevel as any,
        prayerFrequency: formData.prayerFrequency as any,
        hijabStatus: formData.hijabStatus as any,
        quranReading: formData.quranReading,
        islamicEducation: formData.islamicEducation,
        maritalStatus: formData.maritalStatus as any,
        hasChildren: formData.hasChildren,
        wantsChildren: formData.wantsChildren,
        educationLevel: formData.educationLevel || null,
        occupation: formData.occupation || null,
        minAge: formData.minAge,
        maxAge: formData.maxAge,
        maxDistance: formData.maxDistance,
        photos: formData.photos,
      };

      await createProfileMutation.mutateAsync(profileData);

      toast.success('Profile created successfully!');
      router.push('/app');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create profile');
    }
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Sign out button */}
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl font-bold text-center bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Create Your Profile
          </h1>
          <p className="text-center text-muted-foreground">
            Step {step + 1} of {STEPS.length}: <span className="font-semibold text-foreground">{STEPS[step]}</span>
          </p>
          <div className="space-y-2">
            <Progress value={progress} className="w-full h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              {STEPS.map((stepName, idx) => (
                <span 
                  key={idx} 
                  className={idx <= step ? 'text-primary font-medium' : ''}
                >
                  {idx + 1}
                </span>
              ))}
            </div>
          </div>
        </div>

        <Card className="shadow-xl border-2">
          <CardHeader>
            <CardTitle className="text-2xl">{STEPS[step]}</CardTitle>
            <CardDescription>
              {step === 0 && 'Tell us about yourself'}
              {step === 1 && 'Where are you located?'}
              {step === 2 && 'Share your religious values'}
              {step === 3 && 'A bit more about you'}
              {step === 4 && 'Set your preferences'}
              {step === 5 && 'Add your photos (at least 1 photo)'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Step 0: Basic Info */}
            {step === 0 && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Gender *</Label>
                  <Select value={formData.gender} onValueChange={(value: any) => setFormData({ ...formData, gender: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio (Optional)</Label>
                  <Textarea
                    id="bio"
                    placeholder="Tell potential matches about yourself..."
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    maxLength={500}
                  />
                  <p className="text-xs text-muted-foreground">{formData.bio.length}/500</p>
                </div>
              </>
            )}

            {/* Step 1: Location */}
            {step === 1 && (
              <>
                <div className="space-y-4">
                  <div className="text-center space-y-2">
                    <p className="text-sm text-muted-foreground">
                      We can detect your location automatically or you can enter it manually.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={getLocation}
                      disabled={geoLoading}
                      className="w-full"
                    >
                      {geoLoading ? (
                        <>
                          <LoaderIcon className="h-4 w-4 mr-2 animate-spin" />
                          Detecting Location...
                        </>
                      ) : (
                        <>
                          <MapPin className="h-4 w-4 mr-2" />
                          Auto-Detect My Location
                        </>
                      )}
                    </Button>
                    {geoError && (
                      <p className="text-xs text-destructive">{geoError}</p>
                    )}
                  </div>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">
                        Or enter manually
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Country *</Label>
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
                    <Label>City *</Label>
                    {formData.country && getCitiesForCountry(formData.country).length > 0 ? (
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
                              <CommandEmpty>
                                <div className="p-4 text-center space-y-2">
                                  <p className="text-sm">City not in list?</p>
                                  <Button
                                    variant="link"
                                    size="sm"
                                    onClick={() => {
                                      setOpenCity(false);
                                    }}
                                  >
                                    Type manually below
                                  </Button>
                                </div>
                              </CommandEmpty>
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
                    ) : (
                      <Input
                        placeholder={formData.country ? "Enter your city..." : "Select country first..."}
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        required
                        disabled={!formData.country}
                      />
                    )}
                    {formData.country && getCitiesForCountry(formData.country).length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs text-muted-foreground text-center">
                          Or type your city manually:
                        </p>
                        <Input
                          placeholder="Type your city..."
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          required
                        />
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Step 2: Religious Values */}
            {step === 2 && (
              <>
                <div className="space-y-2">
                  <Label>Religiosity Level *</Label>
                  <Select value={formData.religiosityLevel} onValueChange={(value: any) => setFormData({ ...formData, religiosityLevel: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="practicing">Practicing</SelectItem>
                      <SelectItem value="moderate">Moderate</SelectItem>
                      <SelectItem value="learning">Learning</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Prayer Frequency *</Label>
                  <Select value={formData.prayerFrequency} onValueChange={(value: any) => setFormData({ ...formData, prayerFrequency: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="five_times">Five Times Daily</SelectItem>
                      <SelectItem value="sometimes">Sometimes</SelectItem>
                      <SelectItem value="learning">Learning</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Hijab Status *</Label>
                  <Select value={formData.hijabStatus} onValueChange={(value: any) => setFormData({ ...formData, hijabStatus: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">Yes</SelectItem>
                      <SelectItem value="no">No</SelectItem>
                      <SelectItem value="sometimes">Sometimes</SelectItem>
                      <SelectItem value="not_applicable">Not Applicable</SelectItem>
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
              </>
            )}

            {/* Step 3: Personal Details */}
            {step === 3 && (
              <>
                <div className="space-y-2">
                  <Label>Marital Status *</Label>
                  <Select value={formData.maritalStatus} onValueChange={(value: any) => setFormData({ ...formData, maritalStatus: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="never_married">Never Married</SelectItem>
                      <SelectItem value="divorced">Divorced</SelectItem>
                      <SelectItem value="widowed">Widowed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="hasChildren"
                    checked={formData.hasChildren}
                    onCheckedChange={(checked) => setFormData({ ...formData, hasChildren: !!checked })}
                  />
                  <Label htmlFor="hasChildren">I have children</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="wantsChildren"
                    checked={formData.wantsChildren}
                    onCheckedChange={(checked) => setFormData({ ...formData, wantsChildren: !!checked })}
                  />
                  <Label htmlFor="wantsChildren">I want children in the future</Label>
                </div>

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
                  <Label htmlFor="occupation">Occupation (Optional)</Label>
                  <Input
                    id="occupation"
                    value={formData.occupation}
                    onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                  />
                </div>
              </>
            )}

            {/* Step 4: Preferences */}
            {step === 4 && (
              <>
                <div className="space-y-4">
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
              </>
            )}

            {/* Step 5: Photos */}
            {step === 5 && (
              <>
                <div className="space-y-4">
                  <div className="text-center space-y-2 mb-6">
                    <p className="text-sm text-muted-foreground">
                      Upload photos that showcase your personality. The first photo will be your main profile picture.
                    </p>
                    <p className="text-xs text-muted-foreground">
                      At least 1 photo is required. You can upload up to 6 photos.
                    </p>
                  </div>

                  <FileUpload
                    value={formData.photos}
                    onChange={(urls) => setFormData({ ...formData, photos: urls })}
                    onUpload={handlePhotoUpload}
                    maxFiles={6}
                    disabled={createProfileMutation.isPending}
                  />
                </div>
              </>
            )}

            <div className="flex justify-between pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={step === 0}
              >
                Back
              </Button>
              <Button
                type="button"
                onClick={handleNext}
                disabled={createProfileMutation.isPending}
                className={step === STEPS.length - 1 ? 'bg-gradient-to-r from-primary to-accent hover:shadow-lg transition-all' : ''}
              >
                {step === STEPS.length - 1 ? (createProfileMutation.isPending ? 'Creating Profile...' : '✓ Complete Profile') : 'Next →'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

