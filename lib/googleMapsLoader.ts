// lib/googleMapsLoader.ts
// Global utility to manage Google Maps API loading

interface GoogleMapsWindow extends Window {
  google?: {
    maps?: any;
  };
  initGoogleMaps?: () => void;
}

declare let window: GoogleMapsWindow;

class GoogleMapsLoader {
  private static instance: GoogleMapsLoader;
  private loaded = false;
  private loading = false;
  private callbacks: Array<() => void> = [];
  private apiKey: string;

  private constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
  }

  static getInstance(): GoogleMapsLoader {
    if (!GoogleMapsLoader.instance) {
      GoogleMapsLoader.instance = new GoogleMapsLoader();
    }
    return GoogleMapsLoader.instance;
  }

  load(callback: () => void): void {
    // If already loaded, call callback immediately
    if (this.loaded) {
      callback();
      return;
    }

    // Add callback to queue
    this.callbacks.push(callback);

    // If already loading, just wait
    if (this.loading) {
      return;
    }

    // Start loading
    this.loading = true;

    // Check if Google Maps is already loaded
    if (typeof window !== 'undefined' && window.google?.maps) {
      this.loaded = true;
      this.loading = false;
      this.callbacks.forEach(cb => cb());
      this.callbacks = [];
      return;
    }

    // Check if script is already being loaded
    const existingScript = document.getElementById('google-maps-script');
    if (existingScript) {
      const handleLoad = () => {
        this.loaded = true;
        this.loading = false;
        this.callbacks.forEach(cb => cb());
        this.callbacks = [];
        existingScript.removeEventListener('load', handleLoad);
      };
      existingScript.addEventListener('load', handleLoad);
      return;
    }

    // Load Google Maps script
    if (!this.apiKey || this.apiKey === 'YOUR_GOOGLE_MAPS_API_KEY_HERE') {
      console.warn('Google Maps API key is not configured');
      this.loading = false;
      this.callbacks.forEach(cb => cb());
      this.callbacks = [];
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${this.apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      this.loaded = true;
      this.loading = false;
      this.callbacks.forEach(cb => cb());
      this.callbacks = [];
    };

    script.onerror = () => {
      console.error('Failed to load Google Maps script');
      this.loading = false;
      this.callbacks.forEach(cb => cb());
      this.callbacks = [];
    };

    document.head.appendChild(script);
  }

  isLoaded(): boolean {
    return this.loaded;
  }
}

export default GoogleMapsLoader.getInstance();