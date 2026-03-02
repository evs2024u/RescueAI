import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, AlertCircle, CheckCircle, Loader2, Droplets, Search } from 'lucide-react';

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

const VerifyDonorCodeModal = ({ isOpen, onClose, onVerified }) => {
  const token = localStorage.getItem("token");
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { success, donor, request, message, alreadyConfirmed }
  const [error, setError] = useState('');

  const handleClose = () => {
    setCode('');
    setResult(null);
    setError('');
    onClose();
  };

  const handleVerify = async () => {
    if (!code.trim()) {
      setError('Please enter a donor code');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch(`${apiUrl}/api/donations/verify-code`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ donorCode: code.trim().toUpperCase() }),
      });

      const data = await res.json();

      if (data.success) {
        setResult({ success: true, ...data });
      } else {
        setResult({ success: false, ...data });
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToConfirm = () => {
    if (result?.donor && result?.request) {
      onVerified(result.donor, result.request);
      handleClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0, y: 30 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="bg-white rounded-[2rem] w-full max-w-sm overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top bar */}
          <div className="h-2 w-full" style={{ background: 'linear-gradient(90deg, #2F4538, #5A7A6B)' }} />

          <div className="p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center"
                  style={{ background: 'rgba(47,69,56,0.08)', border: '1.5px solid rgba(47,69,56,0.15)' }}
                >
                  <ShieldCheck size={22} style={{ color: '#2F4538' }} />
                </div>
                <div>
                  <h2 className="text-lg font-bold" style={{ fontFamily: "'Crimson Pro', serif", color: '#2F4538' }}>
                    Verify Donor
                  </h2>
                  <p className="text-xs font-medium" style={{ color: '#5A7A6B' }}>Enter the donor's acceptance code</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
                style={{ background: 'rgba(0,0,0,0.05)' }}
              >
                <X size={16} style={{ color: '#5A7A6B' }} />
              </button>
            </div>

            {/* Input */}
            <div className="mb-4">
              <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#5A7A6B' }}>
                Donor Code
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.toUpperCase());
                    setError('');
                    setResult(null);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
                  placeholder="e.g. RB-A3K9P"
                  maxLength={8}
                  className="w-full rounded-2xl px-4 py-4 text-center text-2xl font-black tracking-[0.2em] outline-none transition-all"
                  style={{
                    fontFamily: 'monospace',
                    background: '#FDF8F3',
                    border: `2px solid ${error ? '#C1403D' : result?.success ? '#22c55e' : 'rgba(193,64,61,0.2)'}`,
                    color: '#2F4538',
                  }}
                />
              </div>
              {error && (
                <p className="text-xs font-semibold mt-2 flex items-center gap-1" style={{ color: '#C1403D' }}>
                  <AlertCircle size={12} /> {error}
                </p>
              )}
            </div>

            {/* Verify Button */}
            {!result && (
              <button
                onClick={handleVerify}
                disabled={loading || !code.trim()}
                className="w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all mb-4"
                style={{
                  background: loading || !code.trim() ? 'rgba(193,64,61,0.3)' : '#C1403D',
                  color: 'white',
                  cursor: loading || !code.trim() ? 'not-allowed' : 'pointer',
                }}
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                {loading ? 'Verifying...' : 'Verify Code'}
              </button>
            )}

            {/* Result */}
            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {result.success ? (
                    <div
                      className="rounded-2xl p-5 mb-4"
                      style={{ background: 'rgba(34,197,94,0.06)', border: '1.5px solid rgba(34,197,94,0.25)' }}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle size={18} style={{ color: '#16a34a' }} />
                        <span className="font-bold text-sm" style={{ color: '#16a34a' }}>Identity Confirmed!</span>
                      </div>
                      <div className="space-y-1.5">
                        <p className="font-bold text-base" style={{ color: '#2F4538' }}>{result.donor.name}</p>
                        <div className="flex items-center gap-2">
                          <Droplets size={13} style={{ color: '#C1403D' }} />
                          <span className="text-sm font-semibold" style={{ color: '#C1403D' }}>{result.donor.bloodGroup}</span>
                        </div>
                        <p className="text-xs" style={{ color: '#5A7A6B' }}>{result.donor.phone}</p>
                      </div>
                    </div>
                  ) : result.alreadyConfirmed ? (
                    <div
                      className="rounded-2xl p-4 mb-4"
                      style={{ background: 'rgba(234,179,8,0.07)', border: '1.5px solid rgba(234,179,8,0.3)' }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <AlertCircle size={16} style={{ color: '#ca8a04' }} />
                        <span className="font-bold text-sm" style={{ color: '#ca8a04' }}>Already Confirmed</span>
                      </div>
                      <p className="text-xs" style={{ color: '#92400e' }}>{result.message}</p>
                    </div>
                  ) : (
                    <div
                      className="rounded-2xl p-4 mb-4"
                      style={{ background: 'rgba(193,64,61,0.06)', border: '1.5px solid rgba(193,64,61,0.2)' }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <AlertCircle size={16} style={{ color: '#C1403D' }} />
                        <span className="font-bold text-sm" style={{ color: '#C1403D' }}>Verification Failed</span>
                      </div>
                      <p className="text-xs" style={{ color: '#7f1d1d' }}>{result.message}</p>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={() => { setCode(''); setResult(null); }}
                      className="flex-1 py-3 rounded-2xl font-bold text-sm transition-all"
                      style={{ background: 'rgba(0,0,0,0.05)', color: '#5A7A6B' }}
                    >
                      Try Again
                    </button>
                    {result.success && (
                      <button
                        onClick={handleProceedToConfirm}
                        className="flex-1 py-3 rounded-2xl font-bold text-sm transition-all"
                        style={{ background: '#2F4538', color: '#FDF8F3' }}
                      >
                        Confirm Donation
                      </button>
                    )}
                    {!result.success && (
                      <button
                        onClick={handleClose}
                        className="flex-1 py-3 rounded-2xl font-bold text-sm transition-all"
                        style={{ background: '#2F4538', color: '#FDF8F3' }}
                      >
                        Close
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default VerifyDonorCodeModal;