import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Phone,
  Clock,
  Droplets,
  Navigation,
  X,
  Search,
  ShieldCheck,
  Zap,
  ChevronRight,
  Heart
} from 'lucide-react';

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

const BloodBankMap = ({ isOpen, onClose }) => {
  const token = localStorage.getItem("token");
  const userLat = localStorage.getItem("userLat");
  const userLng = localStorage.getItem("userLng");
  const [bloodBanks, setBloodBanks] = useState([]);
  const [selectedBank, setSelectedBank] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchBloodBanks();
    }
  }, [isOpen, userLat, userLng]);

  const fetchBloodBanks = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${apiUrl}/api/appointments/nearest-blood-banks?lat=${userLat}&lng=${userLng}&maxDistance=100000`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      if (data.success) setBloodBanks(data.bloodBanks);
    } catch (err) {
      console.error("Failed to fetch blood banks", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredBanks = bloodBanks.filter(bank =>
    bank.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bank.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getDirections = (bank) => {
    if (bank.location?.coordinates) {
      const [lng, lat] = bank.location.coordinates;
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl z-[120] flex items-center justify-center p-4 lg:p-8"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="bg-white rounded-[3rem] max-w-5xl w-full h-[85vh] overflow-hidden flex flex-col shadow-[0_32px_64px_rgba(0,0,0,0.2)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Enhanced Header */}
          <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <MapPin className="text-red-500" size={18} />
                <span className="text-[10px] font-black tracking-widest uppercase text-slate-400">Tactical Reconnaissance</span>
              </div>
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Guardian Network</h2>
            </div>
            <button
              onClick={onClose}
              className="p-3 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-2xl transition-all"
            >
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 flex overflow-hidden">
            {/* Sidebar Search & List */}
            <div className="w-full md:w-[400px] border-r border-slate-100 flex flex-col bg-slate-50/50">
              <div className="p-6">
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-red-500 transition-colors" size={20} />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search Lifeline Centers..."
                    className="w-full pl-12 pr-4 py-4 bg-white border border-slate-100 rounded-[1.25rem] focus:outline-none focus:ring-4 focus:ring-red-500/10 focus:border-red-500 transition-all shadow-sm font-medium"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-6 pb-6 custom-scrollbar space-y-4">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-10 h-10 border-4 border-slate-100 border-t-red-600 rounded-full animate-spin mb-4"></div>
                    <p className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Triangulating Locations...</p>
                  </div>
                ) : filteredBanks.length === 0 ? (
                  <div className="text-center py-20 px-8">
                    <div className="w-16 h-16 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-300">
                      <Search size={32} />
                    </div>
                    <p className="text-slate-500 font-bold tracking-tight">No centers found in radius</p>
                    <p className="text-slate-400 text-xs mt-2">Try expanding your search parameters</p>
                  </div>
                ) : (
                  filteredBanks.map((bank) => (
                    <motion.div
                      key={bank._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`p-6 rounded-[2rem] border-2 cursor-pointer transition-all group ${selectedBank?._id === bank._id
                          ? 'border-red-600 bg-white shadow-xl shadow-red-600/5'
                          : 'border-white bg-white/50 hover:bg-white hover:shadow-lg hover:border-slate-100'
                        }`}
                      onClick={() => setSelectedBank(bank)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-slate-900 group-hover:text-red-600 transition-colors">{bank.name}</h3>
                            {bank.isVerified !== false && <ShieldCheck size={14} className="text-emerald-500" />}
                          </div>
                          <p className="text-slate-400 text-xs font-medium flex items-center gap-1">
                            <MapPin size={12} /> {bank.address}
                          </p>
                        </div>
                        <div className={`p-2 rounded-xl transition-all ${selectedBank?._id === bank._id ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-red-50 group-hover:text-red-500'
                          }`}>
                          <Navigation size={16} />
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        {bank.phone && (
                          <span className="flex items-center gap-1.5 bg-slate-100/50 px-2.5 py-1 rounded-lg">
                            {bank.phone}
                          </span>
                        )}
                        <span className="flex items-center gap-1.5 bg-slate-100/50 px-2.5 py-1 rounded-lg">
                          {bank.operatingHours?.open || '09:00'} - {bank.operatingHours?.close || '21:00'}
                        </span>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Main Detail Area */}
            <div className="flex-1 bg-white relative p-10 flex flex-col">
              <AnimatePresence mode="wait">
                {selectedBank ? (
                  <motion.div
                    key={selectedBank._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="h-full flex flex-col"
                  >
                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-4">
                      <div className="mb-10 flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-full text-[10px] font-black tracking-widest uppercase">Operational</span>
                            <div className="flex items-center gap-1 text-amber-400">
                              <Star size={14} fill="currentColor" />
                              <span className="text-xs font-black">4.9</span>
                            </div>
                          </div>
                          <h2 className="text-5xl font-bold text-slate-900 tracking-tight leading-tight mb-4">{selectedBank.name}</h2>
                          <p className="text-xl text-slate-500 font-medium max-w-xl leading-relaxed">
                            Serving the community through excellence in blood management and humanitarian spirit.
                          </p>
                        </div>
                        <div className="w-32 h-32 bg-slate-50 rounded-[2.5rem] flex items-center justify-center border-2 border-slate-100">
                          <Droplets size={64} className="text-red-100" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                        <div className="bg-slate-50 rounded-[2.5rem] p-8 border border-slate-100">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                            <Zap size={14} className="text-red-500" /> Current Inventory
                          </h4>
                          <div className="grid grid-cols-2 gap-4">
                            {Object.entries(selectedBank.bloodAvailability || {})
                              .filter(([_, qty]) => qty > 0)
                              .map(([type, qty]) => (
                                <div key={type} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                                  <span className="text-xl font-black text-red-600">{type}</span>
                                  <span className="text-sm font-bold text-slate-400">{qty}u</span>
                                </div>
                              ))}
                            {(!selectedBank.bloodAvailability || Object.values(selectedBank.bloodAvailability).every(q => q === 0)) && (
                              <p className="col-span-2 text-slate-400 font-medium italic">Scanning inventory...</p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="bg-slate-900 text-white rounded-[2rem] p-8 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-1000"></div>
                            <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-4">Location Logistics</h4>
                            <p className="font-bold text-lg mb-4 leading-snug">{selectedBank.address}</p>
                            <button
                              onClick={() => getDirections(selectedBank)}
                              className="w-full py-4 bg-white text-slate-900 font-black rounded-xl text-sm flex items-center justify-center gap-2 hover:bg-slate-100 transition-all shadow-xl active:scale-95"
                            >
                              <Navigation size={18} /> Launch Navigation
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-8 mt-auto border-t border-slate-100">
                      <button
                        onClick={() => {
                          onClose();
                          // Here we could trigger the scheduler with this bank pre-selected
                        }}
                        className="w-full py-6 bg-red-600 text-white font-black rounded-3xl text-lg flex items-center justify-center gap-3 shadow-2xl shadow-red-600/20 hover:bg-red-700 transition-all active:scale-[0.98]"
                      >
                        <Heart size={24} /> Initialize Donation Workflow
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center px-12">
                    <div className="w-32 h-32 bg-slate-50 rounded-[3rem] flex items-center justify-center mb-8 text-slate-200">
                      <MapPin size={64} strokeWidth={1.5} />
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">Select a Guardian Point</h3>
                    <p className="text-slate-400 font-medium max-w-sm flex items-center gap-2">
                      Interact with the list to explore facility capabilities and inventory status.
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default BloodBankMap;
