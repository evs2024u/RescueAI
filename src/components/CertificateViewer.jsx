import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Download, X, Calendar, Droplets, Hospital, ShieldCheck, FileText, ChevronRight } from 'lucide-react';
import html2canvas from 'html2canvas';

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

const CertificateViewer = ({ isOpen, onClose }) => {
  const token = localStorage.getItem("token");
  const userName = localStorage.getItem("userName") || "Valued Donor";
  const certificateRef = useRef(null);

  const [certificates, setCertificates] = useState([]);
  const [selectedCert, setSelectedCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchCertificates();
    }
  }, [isOpen]);

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/api/appointments/my-certificates`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setCertificates(data.certificates);
    } catch (err) {
      console.error("Failed to fetch certificates", err);
    } finally {
      setLoading(false);
    }
  };

  // FIX: wait a tick for the DOM to fully paint before capturing
  const handleDownload = async () => {
    if (!certificateRef.current) return;

    setIsDownloading(true);
    try {
      // Small delay to let the browser fully render fonts/gradients
      await new Promise((resolve) => setTimeout(resolve, 300));

      const element = certificateRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        allowTaint: true,
        // FIX: tell html2canvas the actual rendered size so it doesn't go blank
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight,
        // FIX: capture from correct scroll position
        scrollX: 0,
        scrollY: 0,
        x: 0,
        y: 0,
        width: element.offsetWidth,
        height: element.offsetHeight,
        logging: false,
      });

      const link = document.createElement('a');
      link.download = `RescueAI_Certificate_${selectedCert.certificateId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error("Download failed:", err);
      alert("Download failed. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 lg:p-8"
      onClick={onClose}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=Great+Vibes&family=Montserrat:wght@300;400;600;700&display=swap');
        
        .certificate-container {
          font-family: 'Montserrat', sans-serif;
        }
        
        .certificate-inner {
          position: relative;
          background: #fff;
          border: 15px solid #fff;
          box-shadow: inset 0 0 0 4px #C1403D, inset 0 0 0 8px #fff, inset 0 0 0 10px #C1403D;
        }
        
        .certificate-bg {
          position: absolute;
          inset: 10px;
          background-image: 
            radial-gradient(circle at 2px 2px, rgba(193, 64, 61, 0.03) 1px, transparent 0);
          background-size: 24px 24px;
          pointer-events: none;
        }

        .certificate-title {
          font-family: 'Cinzel', serif;
          letter-spacing: 0.1em;
        }

        .donor-name-styled {
          font-family: 'Great Vibes', cursive;
          background: linear-gradient(135deg, #1a1a1a 0%, #C1403D 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .gold-seal {
          background: radial-gradient(circle, #ffd700 0%, #daa520 100%);
          box-shadow: 0 4px 15px rgba(218, 165, 32, 0.4);
        }
      `}</style>

      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white rounded-[2.5rem] max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-red-600 to-red-800 px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Award className="text-white animate-pulse" size={32} />
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Recognition Gallery</h2>
              <p className="text-red-100/80 text-sm font-medium">Your life-saving contributions documented</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 bg-white/10 hover:bg-white/20 rounded-2xl transition-all duration-300 group"
          >
            <X size={24} className="text-white group-hover:rotate-90 transition-transform" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-4 border-red-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-red-600 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <p className="text-gray-500 font-bold mt-6 tracking-wide uppercase text-sm">Loading Certificates...</p>
            </div>
          ) : certificates.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 bg-red-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                <ShieldCheck className="text-red-300" size={48} />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No Certificates Yet</h3>
              <p className="text-gray-500 max-w-sm mx-auto font-medium">
                Complete a confirmed donation to earn your certificate of appreciation.
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {certificates.map((cert, index) => (
                <motion.div
                  key={cert.certificateId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="group relative bg-[#FDF8F3] rounded-[2rem] p-6 border-2 border-[#E8DDD0] cursor-pointer hover:border-red-500 transition-all duration-500"
                  onClick={() => setSelectedCert(cert)}
                >
                  <div className="flex items-center gap-5 mb-6">
                    <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-700 rounded-2xl flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform">
                      <FileText className="text-white" size={28} />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg leading-tight uppercase tracking-tight">Excellence Award</h3>
                      <p className="text-red-600/70 text-xs font-black tracking-widest uppercase mt-1">Ref: {cert.certificateId}</p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 text-gray-600 font-medium text-sm">
                      <Calendar size={16} className="text-red-400" />
                      {formatDate(cert.donationDate)}
                    </div>
                    <div className="flex items-center gap-3 text-gray-600 font-medium text-sm">
                      <Droplets size={16} className="text-red-400" />
                      {cert.bloodGroup} Donor — {cert.units}ml
                    </div>
                    <div className="flex items-center gap-3 text-gray-600 font-medium text-sm">
                      <Hospital size={16} className="text-red-400" />
                      {cert.hospital}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-red-100">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Signed & Verified</span>
                    <button className="flex items-center gap-2 text-red-600 font-bold text-sm group-hover:translate-x-1 transition-transform">
                      View full <ChevronRight size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Full Certificate Preview */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 lg:p-12 overflow-y-auto"
            onClick={() => setSelectedCert(null)}
          >
            <div className="flex flex-col items-center gap-8 w-full max-w-5xl my-auto">

              {/* FIX: Plain div (not motion.div) so ref is stable for html2canvas */}
              <div
                ref={certificateRef}
                className="certificate-container w-full bg-white p-1"
                style={{ aspectRatio: '1.414 / 1' }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="certificate-inner h-full p-12 flex flex-col items-center text-center">
                  <div className="certificate-bg"></div>

                  <div className="flex flex-col items-center w-full relative z-10">
                    <Droplets className="text-red-600 mb-4" size={48} />
                    <h1 className="certificate-title text-5xl font-black text-gray-900 mb-2 mt-4 uppercase tracking-[0.2em] pt-4">
                      RescueAI
                    </h1>
                    <div className="w-32 h-1 bg-red-600 mb-8"></div>

                    <h2 className="text-2xl font-bold text-gray-500 uppercase tracking-[0.4em] mb-12">
                      Certificate of Appreciation
                    </h2>

                    <p className="text-lg text-gray-600 italic font-medium mb-4">
                      This prestigious recognition is proudly presented to
                    </p>

                    <div className="w-full max-w-2xl border-b-2 border-gray-200 py-4 mb-4">
                      <h3 className="donor-name-styled text-7xl font-bold py-2">
                        {userName}
                      </h3>
                    </div>

                    <p className="max-w-xl text-gray-700 leading-relaxed font-medium mb-12 py-4">
                      In profound recognition of your life-saving contribution. By choosing to donate
                      <span className="text-red-600 font-bold px-1">{selectedCert.units}ml</span> of
                      <span className="text-red-600 font-bold px-1">{selectedCert.bloodGroup}</span> blood,
                      you have demonstrated extraordinary humanity and become a beacon of hope for those in urgent need.
                    </p>

                    <div className="grid grid-cols-3 w-full items-end mt-4">
                      <div className="flex flex-col items-center">
                        <div className="w-48 h-px bg-gray-400 mb-4"></div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{selectedCert.hospital}</p>
                        <p className="text-[10px] text-gray-400 mt-1 uppercase">Partner Health Center</p>
                      </div>

                      <div className="flex justify-center pb-4">
                        <div className="gold-seal w-28 h-28 rounded-full border-4 border-white flex flex-col items-center justify-center p-2 transform rotate-12">
                          <ShieldCheck size={32} className="text-white mb-1" />
                          <span className="text-white text-[10px] font-black uppercase text-center leading-tight">Authentic Recognition</span>
                        </div>
                      </div>

                      <div className="flex flex-col items-center">
                        <div className="w-48 h-px bg-gray-400 mb-4"></div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{formatDate(selectedCert.donationDate)}</p>
                        <p className="text-[10px] text-gray-400 mt-1 uppercase">Date of Excellence</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto pt-12 relative z-10 w-full flex justify-between items-center px-4">
                    <p className="text-[10px] text-gray-400 font-mono tracking-tighter">ID: {selectedCert.certificateId}</p>
                    <p className="text-[12px] text-red-700 font-bold uppercase tracking-widest">Every drop is a legacy.</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-wrap justify-center gap-4 relative z-[70]"
              >
                <button
                  disabled={isDownloading}
                  onClick={(e) => { e.stopPropagation(); handleDownload(); }}
                  className="px-8 py-4 bg-red-600 text-white font-black rounded-2xl shadow-xl hover:bg-red-700 flex items-center gap-3 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isDownloading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <Download size={20} />
                  )}
                  {isDownloading ? "Generating..." : "Download as Record"}
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setSelectedCert(null); }}
                  className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-black rounded-2xl backdrop-blur-md shadow-xl border-2 border-white/20 flex items-center gap-3 transition-all active:scale-95"
                >
                  <X size={20} /> Close Preview
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default CertificateViewer;