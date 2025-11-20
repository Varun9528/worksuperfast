'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import Leaflet components as fallback
const MapContainer: any = dynamic(() => import('react-leaflet').then((mod) => mod.MapContainer), { ssr: false });
const TileLayer: any = dynamic(() => import('react-leaflet').then((mod) => mod.TileLayer), { ssr: false });
const Marker: any = dynamic(() => import('react-leaflet').then((mod) => mod.Marker), { ssr: false });

interface Location {
  lat: number;
  lng: number;
  address?: string;
}

interface GoogleMapComponentProps {
  location: Location;
}

declare global {
  interface Window {
    google: any;
  }
}

export default function GoogleMapComponent({ location }: GoogleMapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [useGoogleMaps, setUseGoogleMaps] = useState(true);
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [googleMapsError, setGoogleMapsError] = useState(false);

  useEffect(() => {
    // Try to load Google Maps
    if (typeof window !== 'undefined' && window.google && window.google.maps) {
      initGoogleMap();
    } else {
      // Check if Google Maps loads successfully
      const checkGoogleMaps = setInterval(() => {
        if (typeof window !== 'undefined' && window.google && window.google.maps) {
          clearInterval(checkGoogleMaps);
          initGoogleMap();
        }
      }, 100);
      
      // If Google Maps doesn't load within 2 seconds, fallback to Leaflet
      const fallbackTimeout = setTimeout(() => {
        clearInterval(checkGoogleMaps);
        setUseGoogleMaps(false);
        setLeafletLoaded(true);
      }, 2000);
      
      // Clean up intervals
      return () => {
        clearInterval(checkGoogleMaps);
        clearTimeout(fallbackTimeout);
      };
    }
  }, [location]);

  const initGoogleMap = () => {
    if (!mapRef.current) return;
    
    try {
      const mapOptions = {
        center: { lat: location.lat, lng: location.lng },
        zoom: 15,
        mapTypeId: window.google.maps.MapTypeId.ROADMAP,
        zoomControl: true,
        scrollwheel: true,
        gestureHandling: 'auto',
        streetViewControl: true,
        fullscreenControl: true,
      };
      
      // Create map instance
      mapInstanceRef.current = new window.google.maps.Map(mapRef.current, mapOptions);
      
      // Add marker
      new window.google.maps.Marker({
        position: { lat: location.lat, lng: location.lng },
        map: mapInstanceRef.current,
        title: location.address || 'Selected Location'
      });
      
      // Enable zooming and panning
      mapInstanceRef.current.setOptions({
        zoomControl: true,
        scrollwheel: true,
        gestureHandling: 'auto',
      });
    } catch (error) {
      console.error('Google Maps initialization failed:', error);
      // Fallback to Leaflet if Google Maps fails
      setGoogleMapsError(true);
      setUseGoogleMaps(false);
      setLeafletLoaded(true);
    }
  };

  // Load Leaflet CSS only when needed
  useEffect(() => {
    if (!useGoogleMaps && typeof window !== 'undefined') {
      // @ts-ignore
      import('leaflet/dist/leaflet.css');
    }
  }, [useGoogleMaps]);

  // Handle Google Maps API errors specifically
  useEffect(() => {
    const handleGoogleMapsError = (event: ErrorEvent) => {
      if (event.error && event.error.message && event.error.message.includes('BillingNotEnabledMapError')) {
        console.warn('Google Maps billing not enabled, falling back to Leaflet');
        setGoogleMapsError(true);
        setUseGoogleMaps(false);
        setLeafletLoaded(true);
      }
    };

    // Add error listener for Google Maps
    window.addEventListener('error', handleGoogleMapsError);
    
    return () => {
      window.removeEventListener('error', handleGoogleMapsError);
    };
  }, []);

  if (useGoogleMaps && !googleMapsError) {
    return (
      <div 
        ref={mapRef} 
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg"
      />
    );
  }

  // Fallback to Leaflet/OpenStreetMap
  if (leafletLoaded || !useGoogleMaps) {
    // Handle case where lat/lng are 0 (manual address only)
    const isValidLocation = location.lat !== 0 || location.lng !== 0;
    const centerLat = isValidLocation ? location.lat : 20.5937; // Default to India center
    const centerLng = isValidLocation ? location.lng : 78.9629;
    const zoomLevel = isValidLocation ? 15 : 5;

    return (
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={zoomLevel}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
        zoomControl={true}
        doubleClickZoom={true}
        dragging={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {isValidLocation && (
          <Marker position={[location.lat, location.lng]} />
        )}
      </MapContainer>
    );
  }

  // Loading state
  return (
    <div className="h-full w-full flex items-center justify-center bg-gray-100">
      <p>Loading map...</p>
    </div>
  );
}