'use client';

import { useState, useEffect } from 'react';

interface LocationData {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
}

export function useGeolocation() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getLocation = async () => {
    setIsLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setIsLoading(false);
      return;
    }

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
      });

      const { latitude, longitude } = position.coords;

      // Reverse geocoding using OpenStreetMap Nominatim (free)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=en`
      );

      if (!response.ok) {
        throw new Error('Failed to get location details');
      }

      const data = await response.json();
      const address = data.address;

      setLocation({
        city: address.city || address.town || address.village || address.county || '',
        country: address.country || '',
        latitude,
        longitude,
      });
    } catch (err: any) {
      if (err.code === 1) {
        setError('Location access denied. Please enable location services.');
      } else if (err.code === 2) {
        setError('Location unavailable. Please try again.');
      } else if (err.code === 3) {
        setError('Location request timeout. Please try again.');
      } else {
        setError('Failed to get location. Please enter manually.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return { location, isLoading, error, getLocation };
}

