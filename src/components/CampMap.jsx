import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Calendar, Clock, Hospital, Droplets, Loader2, RefreshCcw } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon (same fix as LiveDonorTracking)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CampMap = ({ isOpen, onClose }) => {
  const token = localStorage.getItem('token');
  const userLat = parseFloat(localStorage.getItem('userLat')) || 28.6139;
  const userLng = parseFloat(localStorage.getItem('userLng')) || 77.2090;

  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersRef = useRef({});

  const [camps, setCamps] = useState([]);
  const [selectedCamp, setSelectedCamp] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch camps
  const fetchCamps = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/api/camps/upcoming`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setCamps(data.camps);
    } catch (err) {
      console.error('Failed to fetch camps:', err);
    } finally {
      setLoading(false);
    }
  };

  // Init map once modal opens
  useEffect(() => {
    if (!isOpen) return;
    fetchCamps();
  }, [isOpen]);

  // Initialize Leaflet after modal is open and div is in DOM
  useEffect(() => {
    if (!isOpen || !mapRef.current) return;
    if (leafletMapRef.current) return; // already initialized

    const map = L.map(mapRef.current, {
      center: [userLat, userLng],
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    // User marker
    const userIcon = L.divIcon({
      className: '',
      html: `<div style="width:18px;height:18px;background:#C1403D;border:3px solid white;border-radius:50%;box-shadow:0 3px 10px rgba(193,64,61,0.5);"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
    L.marker([userLat, userLng], { icon: userIcon })
      .addTo(map)
      .bindPopup('<strong style="color:#2F4538">Your Location</strong>');

    leafletMapRef.current = map;

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [isOpen]);

  // Add camp markers whenever camps load
  useEffect(() => {
    if (!leafletMapRef.current || camps.length === 0) return;

    // Clear old markers
    Object.values(markersRef.current).forEach(m => leafletMapRef.current.removeLayer(m));
    markersRef.current = {};

    camps.forEach((camp) => {
      const coords = camp.location?.coordinates?.coordinates;
      if (!coords || coords.length < 2) return;
      const [lng, lat] = coords;

      const campIcon = L.divIcon({
        className: '',
        html: `
          <div style="position:relative;width:44px;height:54px;cursor:pointer;">
            <svg width="44" height="54" viewBox="0 0 44 54" xmlns="http://www.w3.org/2000/svg">
              <path d="M22 0C11.5 0 3 8.5 3 19c0 14 19 35 19 35s19-21 19-35C41 8.5 32.5 0 22 0z"
                    fill="#5A7A6B" stroke="white" stroke-width="2"/>
              <circle cx="22" cy="19" r="10" fill="white"/>
              <text x="22" y="24" font-family="Arial" font-size="13" font-weight="bold"
                    fill="#5A7A6B" text-anchor="middle">🩸</text>
            </svg>
          </div>
        `,
        iconSize: [44, 54],
        iconAnchor: [22, 54],
        popupAnchor: [0, -54],
      });

      const campDate = new Date(camp.date).toLocaleDateString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric',
      });

      const marker = L.marker([lat, lng], { icon: campIcon }).addTo(leafletMapRef.current);
      marker.bindPopup(`
        <div style="font-family:'Outfit',sans-serif;padding:10px;min-width:200px;">
          <h3 style="margin:0 0 6px;color:#2F4538;font-size:15px;font-weight:700;">${camp.campName}</h3>
          <p style="margin:0 0 4px;color:#5A7A6B;font-size:12px;">📅 ${campDate} at ${camp.time}</p>
          <p style="margin:0;color:#5A7A6B;font-size:12px;">🏥 ${camp.hospitalName}</p>
        </div>
      `);

      marker.on('click', () => {
        setSelectedCamp(camp);
        leafletMapRef.current.setView([lat, lng], 14, { animate: true });
      });

      markersRef.current[camp._id] = marker;
    });
  }, [camps]);

  const handleCampClick = (camp) => {
    setSelectedCamp(camp);
    const coords = camp.location?.coordinates?.coordinates;
    if (coords && leafletMapRef.current) {
      const [lng, lat] = coords;
      leafletMapRef.current.setView([lat, lng], 15, { animate: true });
      markersRef.current[camp._id]?.openPopup();
    }
  };

  const getDirections = (camp) => {
    const coords = camp.location?.coordinates?.coordinates;
    if (coords) {
      const [lng, lat] = coords;
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
    }
  };

  const formatDate = (date) => new Date(date).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-md z-[120] flex items-center justify-center p-4 lg:p-8"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white rounded-[2.5rem] max-w-6xl w-full h-[88vh] overflow-hidden flex flex-col shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
                style={{ background: 'rgba(90,122,107,0.1)' }}>
                <MapPin size={20} style={{ color: '#5A7A6B' }} />
              </div>
              <div>
                <h2 className="text-2xl font-bold" style={{ color: '#2F4538', fontFamily: "'Crimson Pro', serif" }}>
                  Blood Donation Camps
                </h2>
                <p className="text-xs font-semibold" style={{ color: '#5A7A6B' }}>
                  {loading ? 'Loading...' : `${camps.length} upcoming camp${camps.length !== 1 ? 's' : ''} near you`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchCamps}
                className="p-2.5 rounded-xl transition-all"
                style={{ background: 'rgba(90,122,107,0.08)' }}
              >
                <RefreshCcw size={18} style={{ color: '#5A7A6B' }} />
              </button>
              <button
                onClick={onClose}
                className="p-2.5 rounded-xl transition-all"
                style={{ background: 'rgba(0,0,0,0.05)' }}
              >
                <X size={20} style={{ color: '#5A7A6B' }} />
              </button>
            </div>
          </div>

          {/* Body: sidebar + map */}
          <div className="flex-1 flex overflow-hidden">
            {/* Sidebar */}
            <div className="w-80 flex-shrink-0 border-r border-slate-100 flex flex-col overflow-hidden"
              style={{ background: '#FAFAF8' }}>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 size={32} className="animate-spin mb-3" style={{ color: '#C1403D' }} />
                    <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#5A7A6B' }}>
                      Loading camps...
                    </p>
                  </div>
                ) : camps.length === 0 ? (
                  <div className="text-center py-20 px-6">
                    <div className="w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4"
                      style={{ background: 'rgba(90,122,107,0.08)' }}>
                      <Calendar size={28} style={{ color: '#5A7A6B', opacity: 0.4 }} />
                    </div>
                    <p className="font-bold" style={{ color: '#2F4538' }}>No upcoming camps</p>
                    <p className="text-xs mt-1" style={{ color: '#5A7A6B' }}>Check back soon!</p>
                  </div>
                ) : (
                  camps.map((camp) => (
                    <motion.div
                      key={camp._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      whileHover={{ x: 3 }}
                      onClick={() => handleCampClick(camp)}
                      className="rounded-2xl p-4 cursor-pointer transition-all"
                      style={{
                        background: selectedCamp?._id === camp._id ? 'white' : 'rgba(255,255,255,0.6)',
                        border: `2px solid ${selectedCamp?._id === camp._id ? '#5A7A6B' : 'transparent'}`,
                        boxShadow: selectedCamp?._id === camp._id ? '0 4px 20px rgba(90,122,107,0.12)' : 'none',
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: 'rgba(90,122,107,0.1)' }}>
                          <Droplets size={17} style={{ color: '#C1403D' }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate" style={{ color: '#2F4538' }}>
                            {camp.campName}
                          </p>
                          <p className="text-xs mt-0.5 font-medium" style={{ color: '#5A7A6B' }}>
                            🏥 {camp.hospitalName}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-lg"
                              style={{ background: 'rgba(193,64,61,0.08)', color: '#C1403D' }}>
                              📅 {new Date(camp.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                            <span className="text-xs" style={{ color: '#5A7A6B' }}>
                              🕐 {camp.time}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Map */}
            <div className="flex-1 relative">
              <div ref={mapRef} style={{ width: '100%', height: '100%', zIndex: 1 }} />

              {/* Camp detail card overlay */}
              <AnimatePresence>
                {selectedCamp && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="absolute bottom-6 left-6 right-6 rounded-3xl p-6 shadow-2xl"
                    style={{
                      background: 'rgba(255,255,255,0.97)',
                      border: '2px solid rgba(90,122,107,0.15)',
                      backdropFilter: 'blur(20px)',
                      zIndex: 400,
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold mb-1" style={{ fontFamily: "'Crimson Pro', serif", color: '#2F4538' }}>
                          {selectedCamp.campName}
                        </h3>
                        <p className="text-sm font-semibold mb-3" style={{ color: '#5A7A6B' }}>
                          Organised by {selectedCamp.hospitalName}
                        </p>

                        <div className="flex flex-wrap gap-3 mb-3">
                          <div className="flex items-center gap-1.5 text-sm font-medium" style={{ color: '#2F4538' }}>
                            <Calendar size={14} style={{ color: '#C1403D' }} />
                            {formatDate(selectedCamp.date)}
                          </div>
                          <div className="flex items-center gap-1.5 text-sm font-medium" style={{ color: '#2F4538' }}>
                            <Clock size={14} style={{ color: '#C1403D' }} />
                            {selectedCamp.time}
                          </div>
                        </div>

                        <div className="flex items-start gap-1.5 text-sm" style={{ color: '#5A7A6B' }}>
                          <MapPin size={14} className="flex-shrink-0 mt-0.5" style={{ color: '#C1403D' }} />
                          <span>{selectedCamp.location.address}</span>
                        </div>

                        {selectedCamp.description && (
                          <p className="text-sm mt-2 italic" style={{ color: '#5A7A6B' }}>
                            {selectedCamp.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 flex-shrink-0">
                        <button
                          onClick={() => getDirections(selectedCamp)}
                          className="px-5 py-2.5 rounded-2xl text-sm font-bold transition-all"
                          style={{ background: '#2F4538', color: '#FDF8F3' }}
                        >
                          Get Directions
                        </button>
                        <button
                          onClick={() => setSelectedCamp(null)}
                          className="px-5 py-2.5 rounded-2xl text-sm font-bold transition-all"
                          style={{ background: 'rgba(0,0,0,0.05)', color: '#5A7A6B' }}
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CampMap;