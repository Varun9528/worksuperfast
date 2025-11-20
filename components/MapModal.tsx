// File: components/MapModal.tsx
'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';

// Dynamic imports for react-leaflet components (SSR false)
const MapContainer = dynamic(() => import('react-leaflet').then(m => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(m => m.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(m => m.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(m => m.Popup), { ssr: false });

interface Job {
  _id?: string;
  title: string;
  description?: string;
  location?: {
    lat?: number;
    lng?: number;
    address?: string;
  };
  city?: string;
  state?: string;
  pincode?: string;
  phone?: string;
  name?: string;
  email?: string;
}

interface MapModalProps {
  job: Job;
  onClose: () => void;
}

export default function MapModal({ job, onClose }: MapModalProps) {
  const [mapReady, setMapReady] = useState(false);
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    // Import leaflet only on client side
    import('leaflet').then(module => {
      // Fix for default marker icons
      delete module.Icon.Default.prototype._getIconUrl;
      module.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });
      
      setL(module);
      setMapReady(true);
    });
  }, []);

  // Check if we have valid location data
  const hasLocation = job.location?.lat !== undefined && job.location?.lng !== undefined;
  const position: [number, number] = hasLocation 
    ? [job.location!.lat!, job.location!.lng!] 
    : [20.5937, 78.9629]; // Default to center of India

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="bg-white rounded-xl shadow-xl overflow-hidden w-full max-w-2xl max-h-[85vh] flex flex-col border border-gray-200"
      >
        {/* Header with gradient and job title */}
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-4 relative">
          <button 
            onClick={onClose} 
            className="absolute top-3 right-3 text-white hover:bg-white/20 rounded-full p-1 transition-colors"
          >
            <i className="ri-close-line text-xl"></i>
          </button>
          <div className="flex items-center space-x-2">
            <div className="bg-white/20 p-1.5 rounded-lg">
              <i className="ri-map-pin-line text-lg"></i>
            </div>
            <div>
              <h2 className="text-lg font-bold truncate">{job.title}</h2>
              <p className="text-blue-100 text-xs">View location and contact details</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
          {/* Map Section - Reduced size */}
          <div className="lg:w-2/5 h-48 lg:h-auto relative bg-gray-100">
            {mapReady && L ? (
              <div className="h-full w-full">
                {/* @ts-ignore */}
                <MapContainer
                  center={position}
                  zoom={hasLocation ? 15 : 5}
                  style={{ height: '100%', width: '100%' }}
                  className="z-0 rounded-b-lg lg:rounded-bl-lg lg:rounded-tr-none"
                >
                  <TileLayer 
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
                  />
                  {hasLocation && (
                    <Marker
                      position={position}
                    >
                      <Popup>
                        <div className="font-semibold text-gray-800 text-sm">{job.title}</div>
                        <div className="text-xs text-gray-600 mt-1">
                          {job.location?.address || 
                           [job.city, job.state, job.pincode].filter(Boolean).join(', ') || 
                           'Location not specified'}
                        </div>
                      </Popup>
                    </Marker>
                  )}
                </MapContainer>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
                <div className="text-center">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-2"></div>
                  <p className="text-gray-600 text-sm">Loading map...</p>
                </div>
              </div>
            )}
            
            {/* Map overlay badge */}
            <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full shadow-sm">
              <span className="text-xs font-medium text-gray-700 flex items-center">
                <i className="ri-map-pin-line mr-1 text-red-500 text-xs"></i>
                {hasLocation ? 'Found' : 'Unavailable'}
              </span>
            </div>
          </div>

          {/* Details Section - Reduced size */}
          <div className="lg:w-3/5 p-4 overflow-y-auto bg-white">
            <div className="space-y-4">
              {/* Description Card */}
              {job.description && (
                <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                  <div className="flex items-start space-x-2">
                    <div className="bg-blue-100 p-1.5 rounded-lg">
                      <i className="ri-file-text-line text-blue-600 text-sm"></i>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm mb-1">Description</h3>
                      <p className="text-gray-700 text-xs leading-relaxed line-clamp-2">{job.description}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Location Card */}
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                <div className="flex items-start space-x-2">
                  <div className="bg-blue-100 p-1.5 rounded-lg">
                    <i className="ri-map-pin-line text-blue-600 text-sm"></i>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-sm mb-1">📍 Location</h3>
                    <p className="text-gray-700 text-xs mb-2">
                      {job.location?.address || 
                       [job.city, job.state, job.pincode].filter(Boolean).join(', ') || 
                       'Location not specified'}
                    </p>
                    {hasLocation && (
                      <a 
                        href={`https://www.google.com/maps?q=${job.location?.lat},${job.location?.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-blue-600 hover:text-blue-800 text-xs font-medium"
                      >
                        <i className="ri-external-link-line mr-1"></i>
                        Open in Google Maps
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Contact Information Card */}
              <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                <div className="flex items-start space-x-2">
                  <div className="bg-green-100 p-1.5 rounded-lg">
                    <i className="ri-contacts-line text-green-600 text-sm"></i>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-sm mb-2">📞 Contact Information</h3>
                    <div className="space-y-2">
                      {job.name && (
                        <div className="flex items-center">
                          <div className="bg-gray-200 p-1.5 rounded-lg mr-2">
                            <i className="ri-user-line text-gray-600 text-sm"></i>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Name</p>
                            <p className="text-gray-800 font-medium text-sm">{job.name}</p>
                          </div>
                        </div>
                      )}
                      {job.phone && (
                        <div className="flex items-center">
                          <div className="bg-gray-200 p-1.5 rounded-lg mr-2">
                            <i className="ri-phone-line text-gray-600 text-sm"></i>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Phone</p>
                            <a 
                              href={`tel:${job.phone}`} 
                              className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center"
                            >
                              {job.phone}
                              <i className="ri-arrow-right-up-line ml-1 text-xs"></i>
                            </a>
                          </div>
                        </div>
                      )}
                      {job.email && (
                        <div className="flex items-center">
                          <div className="bg-gray-200 p-1.5 rounded-lg mr-2">
                            <i className="ri-mail-line text-gray-600 text-sm"></i>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Email</p>
                            <a 
                              href={`mailto:${job.email}?subject=Regarding%20Job:%20${encodeURIComponent(job.title)}`}
                              className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center"
                            >
                              {job.email}
                              <i className="ri-arrow-right-up-line ml-1 text-xs"></i>
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons - Reduced size and improved functionality */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {/* Navigation Button */}
                {hasLocation && (
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${job.location?.lat},${job.location?.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center bg-gradient-to-r from-green-500 to-emerald-600 text-white px-3 py-2 rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all shadow-sm hover:shadow font-medium text-sm"
                  >
                    <i className="ri-navigation-line mr-1"></i>
                    Navigate
                  </a>
                )}

                {/* Call Button */}
                {job.phone && (
                  <a
                    href={`tel:${job.phone}`}
                    className="flex items-center justify-center bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-3 py-2 rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all shadow-sm hover:shadow font-medium text-sm"
                  >
                    <i className="ri-phone-fill mr-1"></i>
                    Call
                  </a>
                )}

                {/* Message Button (if email available) - Fixed functionality */}
                {job.email && (
                  <a
                    href={`mailto:${job.email}?subject=Regarding%20Job:%20${encodeURIComponent(job.title)}`}
                    className="flex items-center justify-center bg-gradient-to-r from-purple-500 to-pink-600 text-white px-3 py-2 rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all shadow-sm hover:shadow font-medium text-sm"
                  >
                    <i className="ri-mail-fill mr-1"></i>
                    Message
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}