import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, CheckCircle, ShieldCheck, Droplets } from 'lucide-react';

const DonorCodeModal = ({ isOpen, onClose, donorCode, bloodGroup, hospitalName }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(donorCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen || !donorCode) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
        onClick={onClose}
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
          <div className="h-2 w-full" style={{ background: 'linear-gradient(90deg, #C1403D, #E07856)' }} />

          <div className="p-8 flex flex-col items-center text-center">
            {/* Icon */}
            <div
              className="w-20 h-20 rounded-[1.5rem] flex items-center justify-center mb-6 shadow-lg"
              style={{ background: 'linear-gradient(135deg, rgba(193,64,61,0.12), rgba(224,120,86,0.12))', border: '2px solid rgba(193,64,61,0.2)' }}
            >
              <ShieldCheck size={40} style={{ color: '#C1403D' }} />
            </div>

            <h2
              className="text-2xl font-bold mb-1"
              style={{ fontFamily: "'Crimson Pro', serif", color: '#2F4538' }}
            >
              Request Accepted!
            </h2>
            <p className="text-sm font-medium mb-6" style={{ color: '#5A7A6B' }}>
              Show this code to <span className="font-bold" style={{ color: '#2F4538' }}>{hospitalName}</span> to verify your identity
            </p>

            {/* The Code */}
            <div
              className="w-full rounded-2xl p-6 mb-3 relative"
              style={{ background: 'linear-gradient(135deg, #FDF8F3, #F5EDE3)', border: '2px dashed rgba(193,64,61,0.3)' }}
            >
              <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#5A7A6B' }}>
                Your Donor Code
              </p>
              <p
                className="text-5xl font-black tracking-[0.18em] select-all"
                style={{ fontFamily: 'monospace', color: '#C1403D', letterSpacing: '0.18em' }}
              >
                {donorCode}
              </p>
              <div className="flex items-center justify-center gap-2 mt-3">
                <Droplets size={13} style={{ color: '#C1403D' }} />
                <span className="text-xs font-semibold" style={{ color: '#5A7A6B' }}>
                  {bloodGroup} Blood Group
                </span>
              </div>
            </div>

            {/* Copy button */}
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all mb-6"
              style={{
                background: copied ? 'rgba(34,197,94,0.1)' : 'rgba(193,64,61,0.08)',
                color: copied ? '#16a34a' : '#C1403D',
                border: `1.5px solid ${copied ? 'rgba(34,197,94,0.3)' : 'rgba(193,64,61,0.2)'}`,
              }}
            >
              {copied ? <CheckCircle size={15} /> : <Copy size={15} />}
              {copied ? 'Copied!' : 'Copy Code'}
            </button>

            {/* Warning note */}
            <p className="text-xs font-medium mb-6 px-2" style={{ color: '#5A7A6B', lineHeight: 1.6 }}>
              ⚠️ Keep this code safe. The hospital will ask for it when you arrive to confirm your identity before proceeding.
            </p>

            {/* Close */}
            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl font-bold text-sm transition-all"
              style={{ background: '#2F4538', color: '#FDF8F3' }}
            >
              Got it, I'll remember it
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default DonorCodeModal;