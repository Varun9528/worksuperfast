'use client';

import { useEffect, useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';
import GoogleMapsLoader from '@/lib/googleMapsLoader';

// Dynamically import the GoogleMapComponent
const GoogleMapComponent = dynamic(() => import('@/components/GoogleMapComponent'), { ssr: false });

interface Location {
  lat: number;
  lng: number;
  address?: string;
}

interface Props {
  onLocationSelect: (location: Location) => void;
  // Add address context props
  state?: string;
  city?: string;
  pincode?: string;
}

export default function MapSelectorWithMap({ onLocationSelect, state, city, pincode }: Props) {
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showLocationOptions, setShowLocationOptions] = useState(true);
  const [showLocationWarning, setShowLocationWarning] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const initializedRef = useRef(false);
  // Store context values in refs to use in forwardGeocode
  const contextRef = useRef({ state, city, pincode });

  // Update context ref when props change
  useEffect(() => {
    contextRef.current = { state, city, pincode };
  }, [state, city, pincode]);

  // Initialize Autocomplete
  const initAutocomplete = (inputElement: HTMLInputElement) => {
    if (typeof window !== 'undefined' && window.google?.maps?.places) {
      // Check if autocomplete is already initialized
      if (inputElement.dataset.autocompleteInitialized) {
        return;
      }
      
      // Enhanced autocomplete with multiple types to better detect landmarks and businesses
      const autocomplete = new window.google.maps.places.Autocomplete(inputElement, {
        fields: ['geometry', 'formatted_address', 'name', 'types'],
        types: [], // Empty array includes all types (establishments, addresses, etc.)
        componentRestrictions: { country: 'in' } // Restrict to India if needed, remove if not
      });

      autocomplete.addListener('place_changed', async () => {
        try {
          const place = autocomplete.getPlace();
          if (place.geometry?.location) {
            const lat = place.geometry.location.lat();
            const lng = place.geometry.location.lng();
            // Use place name + address if available, otherwise just formatted address
            const address = place.name && place.formatted_address 
              ? `${place.name}, ${place.formatted_address}` 
              : place.formatted_address || (await reverseGeocode(lat, lng));
            const loc = { lat, lng, address };
            setCurrentLocation(loc);
            onLocationSelect(loc);
            setInputValue(address);
            setShowLocationOptions(false);
            setShowLocationWarning(false);
            console.log('Place selected:', loc);
          }
        } catch (error) {
          console.error('Error selecting place:', error);
          setError('Failed to select location. Please try again.');
        }
      });
      
      // Mark as initialized
      inputElement.dataset.autocompleteInitialized = 'true';
    }
  };

  // Initialize Autocomplete when Google Maps is loaded
  useEffect(() => {
    const initializeAutocomplete = () => {
      GoogleMapsLoader.load(() => {
        // Initialize for both input fields if they exist
        if (inputRef.current) {
          initAutocomplete(inputRef.current);
        }
        initializedRef.current = true;
      });
    };

    // Only initialize if we're on the client side
    if (typeof window !== 'undefined') {
      initializeAutocomplete();
    }
  }, []);

  // Reverse Geocode API call
  const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY_HERE') return '';
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
      );
      const data = await res.json();
      if (data.status === 'OK' && data.results.length > 0) {
        return data.results[0].formatted_address;
      }
      return '';
    } catch (e) {
      console.error('Reverse geocoding failed:', e);
      return '';
    }
  };

  // Forward Geocode - convert address to coordinates with better matching
  const forwardGeocode = async (address: string): Promise<{lat: number, lng: number, formatted_address: string} | null> => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY_HERE') return null;
    try {
      // Use context from ref to ensure we have the latest values
      const { state, city, pincode } = contextRef.current;
      
      // Create context information if available
      let context = '';
      const contextParts: string[] = [];
      if (city) contextParts.push(city);
      if (state) contextParts.push(state);
      if (pincode) contextParts.push(pincode);
      if (contextParts.length > 0) {
        context = contextParts.join(', ');
      }
      
      // All variations to try
      const variations: string[] = [];
      
      // Add original address
      variations.push(address);
      
      // Add variations with context if available
      if (context) {
        variations.push(`${address}, ${context}`);
        variations.push(`${address} in ${context}`);
        variations.push(`${address} ${context}`);
      }
      
      // Add general variations
      variations.push(`${address}, near me`);
      variations.push(`${address}, city`);
      variations.push(`${address}, area`);
      variations.push(`near ${address}`);
      
      // Try each variation
      for (const variation of variations) {
        try {
          const res = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(variation)}&key=${apiKey}`
          );
          const data = await res.json();
          
          if (data.status === 'OK' && data.results.length > 0) {
            const location = data.results[0].geometry.location;
            return { 
              lat: location.lat, 
              lng: location.lng, 
              formatted_address: data.results[0].formatted_address 
            };
          }
        } catch (e) {
          console.warn(`Variation failed: ${variation}`, e);
          continue;
        }
      }
      
      return null;
    } catch (e) {
      console.error('Forward geocoding failed:', e);
      return null;
    }
  };

  const handleLiveLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Geolocation not supported in this browser.');
      return;
    }

    setIsLoading(true);
    setError('');
    setShowLocationOptions(false);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        console.log('Browser GPS location (Live Location):', lat, lng);
        console.log('GPS Accuracy (meters):', pos.coords.accuracy);

        let address = '';
        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
        if (apiKey && apiKey !== 'YOUR_GOOGLE_MAPS_API_KEY_HERE') {
          try {
            address = await reverseGeocode(lat, lng);
            console.log('Reverse geocoded address:', address);
          } catch (error) {
            console.warn('Reverse geocoding failed:', error);
          }
        }
        
        if (!address) {
          address = `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
        }

        const loc = { lat, lng, address };
        setCurrentLocation(loc);
        onLocationSelect(loc);
        setInputValue(address);
        setIsLoading(false);
        
        // Show warning if accuracy is low
        if (pos.coords.accuracy > 1000) { // If accuracy is worse than 1km
          setShowLocationWarning(true);
        }
      },
      async (error) => {
        console.warn('GPS failed, using Google Geolocation API fallback...', error);
        setIsLoading(false);
        
        // Show specific error message based on the error code
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setError('Location access denied. Please enable location permissions in your browser settings.');
            break;
          case error.POSITION_UNAVAILABLE:
            setError('Location information is unavailable. Please check your device settings.');
            break;
          case error.TIMEOUT:
            setError('Location request timed out. Please try again.');
            break;
          default:
            setError('Unable to detect location. Please check your device settings or enter an address manually.');
        }
        
        setShowLocationOptions(true);
      },
      {
        enableHighAccuracy: true,
        timeout: 30000,
        maximumAge: 0,
      }
    );
  };

  const handleCurrentLocation = () => {
    // This is for when the user wants to search for a location (not their current GPS position)
    setShowLocationOptions(false);
    setShowLocationWarning(false);
    setError('');
    
    // Initialize autocomplete for the input field when it becomes visible
    setTimeout(() => {
      if (inputRef.current && !inputRef.current.dataset.autocompleteInitialized) {
        initAutocomplete(inputRef.current);
      }
    }, 100);
  };

  const handleManualAddress = async () => {
    // Allow user to manually enter address and geocode it to get coordinates
    if (inputValue.trim()) {
      setIsLoading(true);
      setError('');
      
      try {
        // Try to geocode the address to get coordinates
        const coords = await forwardGeocode(inputValue.trim());
        
        if (coords) {
          // Successfully geocoded the address
          const loc = { 
            lat: coords.lat, 
            lng: coords.lng, 
            address: coords.formatted_address || inputValue.trim() 
          };
          setCurrentLocation(loc);
          onLocationSelect(loc);
          setInputValue(coords.formatted_address || inputValue.trim());
          setShowLocationOptions(false);
          setShowLocationWarning(false);
        } else {
          // If geocoding fails, still allow manual entry with lat/lng = 0
          const loc = { 
            lat: 0, 
            lng: 0, 
            address: inputValue.trim() 
          };
          setCurrentLocation(loc);
          onLocationSelect(loc);
          setShowLocationOptions(false);
          setShowLocationWarning(false);
          // Show a more helpful message
          setError('Could not find exact location for this address. You can still post your work with this address, and the map will show a default view.');
        }
      } catch (err) {
        console.error('Geocoding error:', err);
        setError('Failed to process address. Please try again.');
      } finally {
        setIsLoading(false);
      }
    } else {
      setError('Please enter a valid address or place name');
    }
  };

  const handleReset = () => {
    setCurrentLocation(null);
    setInputValue('');
    setError('');
    setShowLocationOptions(true);
    setShowLocationWarning(false);
  };

  const handleLocationNotAccurate = () => {
    setShowLocationWarning(false);
    setShowLocationOptions(true);
    setCurrentLocation(null);
  };

  return (
    <div className="space-y-4">
      {showLocationOptions ? (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Choose Location Option</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={handleLiveLocation}
              disabled={isLoading}
              className="p-4 border border-blue-300 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors flex flex-col items-center justify-center"
            >
              <div className="text-2xl mb-2">📍</div>
              <div className="font-medium text-blue-700">Share Live Location</div>
              <div className="text-xs text-blue-600 mt-1">Use your current GPS position</div>
            </button>
            
            <button
              type="button"
              onClick={handleCurrentLocation}
              disabled={isLoading}
              className="p-4 border border-green-300 rounded-lg bg-green-50 hover:bg-green-100 transition-colors flex flex-col items-center justify-center"
            >
              <div className="text-2xl mb-2">🔍</div>
              <div className="font-medium text-green-700">Enter Current Address</div>
              <div className="text-xs text-green-600 mt-1">Use Google suggestions</div>
            </button>
          </div>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Enter Address or Place Name
            </label>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="e.g., Robot Square, Central Park, etc."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
              ref={(input) => {
                if (input && !input.dataset.autocompleteInitialized) {
                  initAutocomplete(input);
                }
              }}
            />
            <button
              type="button"
              onClick={handleManualAddress}
              disabled={isLoading}
              className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Searching...
                </>
              ) : (
                'Search Location'
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {showLocationWarning && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h3 className="text-md font-medium text-yellow-800">Location not accurate?</h3>
              <p className="text-sm text-yellow-700 mt-1">
                Live location seems incorrect. Type your address or choose a nearby place suggested by Google Maps (shops, landmarks, etc.).
              </p>
              <div className="flex gap-2 mt-3">
                <button
                  type="button"
                  onClick={handleLocationNotAccurate}
                  className="px-3 py-2 bg-yellow-100 text-yellow-800 rounded text-sm hover:bg-yellow-200"
                >
                  Enter Address
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3 py-2 bg-gray-100 text-gray-800 rounded text-sm hover:bg-gray-200"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}
          
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type address or search for nearby places..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-sm"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={handleManualAddress}
              disabled={isLoading}
              className="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Searching...
                </>
              ) : (
                'Search'
              )}
            </button>
          </div>
          
          <button
            type="button"
            onClick={handleReset}
            className="text-sm text-gray-600 hover:text-gray-900 underline"
          >
            ← Back to location options
          </button>
        </div>
      )}
      
      {error && (
        <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}
      
      {currentLocation && (
        <div style={{ height: 400, width: '100%' }} className="rounded-lg overflow-hidden border border-gray-300">
          <GoogleMapComponent location={currentLocation} />
          
          <div className="p-3 bg-gray-50 border-t border-gray-200">
            <p className="text-sm font-medium text-gray-900">Selected Location:</p>
            <p className="text-sm text-gray-600">{currentLocation.address || `Lat: ${currentLocation.lat.toFixed(5)}, Lng: ${currentLocation.lng.toFixed(5)}`}</p>
          </div>
        </div>
      )}
      
      {!currentLocation && !showLocationOptions && (
        <div style={{ height: 400, width: '100%' }} className="rounded-lg overflow-hidden border border-gray-300 flex items-center justify-center bg-gray-100">
          <div className="text-center p-4">
            <p className="text-gray-500">Select a location using the search or current location button</p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
            >
              Back to Options
            </button>
          </div>
        </div>
      )}
    </div>
  );
}