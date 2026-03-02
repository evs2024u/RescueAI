import React, { useState, useEffect } from 'react';
import { X, Droplets, CheckCircle, Loader2, AlertCircle, Heart, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DonationConfirmationModal = ({ isOpen, onClose, donor, bloodRequest, onConfirm }) => {
  const API_URL = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");

  const [units, setUnits] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const isAlreadyConfirmed = bloodRequest?.status === 'completed';

  useEffect(() => {
    if (isOpen) {
      setUnits('');
      setError('');
      setSuccess(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!units || units <= 0) {
      setError('Please enter a valid number of units');
      return;
    }

    if (isAlreadyConfirmed) {
      setError('This donation has already been confirmed');
      return;
    }

    setLoading(true);
    setError('');
    console.log(bloodRequest);
    try {
      const response = await fetch(`${API_URL}/api/donations/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          donorId: donor._id,
          bloodRequestId: bloodRequest._id,
          units: Number(units)
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setTimeout(() => {
          onConfirm(data.donation);
          onClose();
          setSuccess(false);
          setUnits('');
        }, 2000);
      } else {
        setError(data.message || 'Failed to confirm donation');
      }
    } catch (err) {
      console.error('Confirm donation error:', err);
      setError('Failed to confirm donation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="modal-overlay">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap');

          * { box-sizing: border-box; }

          .modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.85);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            z-index: 1000;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 1.5rem;
          }

          .modal-content {
            background: #0d0d0f;
            border-radius: 28px;
            border: 1px solid rgba(255,255,255,0.07);
            box-shadow:
              0 0 0 1px rgba(255,255,255,0.04),
              0 40px 100px rgba(0, 0, 0, 0.8),
              0 0 80px rgba(220, 30, 50, 0.06);
            width: 100%;
            max-width: 460px;
            padding: 0;
            position: relative;
            overflow: hidden;
          }

          /* Top accent bar */
          .modal-accent-bar {
            height: 3px;
            background: linear-gradient(90deg, #dc1e32, #ff4d6d, #dc1e32);
            background-size: 200% auto;
            animation: shimmer 3s linear infinite;
          }

          @keyframes shimmer {
            0% { background-position: 200% center; }
            100% { background-position: -200% center; }
          }

          /* Subtle background texture */
          .modal-content::before {
            content: '';
            position: absolute;
            top: -100px;
            right: -100px;
            width: 300px;
            height: 300px;
            background: radial-gradient(circle, rgba(220, 30, 50, 0.05) 0%, transparent 70%);
            pointer-events: none;
          }

          .modal-inner {
            padding: 2rem 2rem 2rem;
          }

          .modal-close {
            position: absolute;
            top: 1.25rem;
            right: 1.25rem;
            background: rgba(255,255,255,0.04);
            border: 1px solid rgba(255,255,255,0.08);
            border-radius: 12px;
            padding: 0.5rem;
            cursor: pointer;
            transition: all 0.2s ease;
            color: rgba(255,255,255,0.4);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10;
          }

          .modal-close:hover {
            background: rgba(220, 30, 50, 0.15);
            border-color: rgba(220, 30, 50, 0.3);
            color: #dc1e32;
            transform: rotate(90deg);
          }

          /* Header */
          .modal-header {
            display: flex;
            align-items: center;
            gap: 1rem;
            margin-bottom: 2rem;
            padding-top: 0.5rem;
          }

          .modal-icon-wrap {
            width: 48px;
            height: 48px;
            background: linear-gradient(135deg, rgba(220,30,50,0.2), rgba(220,30,50,0.05));
            border: 1px solid rgba(220,30,50,0.25);
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            position: relative;
          }

          .modal-icon-wrap::after {
            content: '';
            position: absolute;
            inset: -1px;
            border-radius: 16px;
            background: linear-gradient(135deg, rgba(220,30,50,0.4), transparent);
            z-index: -1;
            opacity: 0.5;
          }

          .modal-title-group {}

          .modal-title {
            font-family: 'Space Grotesk', sans-serif;
            font-size: 1.3rem;
            font-weight: 700;
            color: #ffffff;
            margin: 0 0 0.2rem;
            letter-spacing: -0.02em;
          }

          .modal-subtitle {
            font-family: 'Inter', sans-serif;
            font-size: 0.8rem;
            color: rgba(255,255,255,0.35);
            font-weight: 400;
            margin: 0;
          }

          /* Divider */
          .divider {
            height: 1px;
            background: rgba(255,255,255,0.05);
            margin-bottom: 1.5rem;
          }

          /* Donor card */
          .donor-card {
            background: rgba(255,255,255,0.03);
            border: 1px solid rgba(255,255,255,0.07);
            border-radius: 18px;
            padding: 1.25rem 1.5rem;
            margin-bottom: 1.5rem;
            position: relative;
            overflow: hidden;
          }

          .donor-card::before {
            content: '';
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 3px;
            background: linear-gradient(180deg, #dc1e32, transparent);
            border-radius: 3px 0 0 3px;
          }

          .donor-card-top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 0.85rem;
          }

          .donor-label {
            font-family: 'Inter', sans-serif;
            font-size: 0.68rem;
            font-weight: 600;
            color: rgba(255,255,255,0.25);
            text-transform: uppercase;
            letter-spacing: 0.12em;
          }

          .blood-badge {
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;
            padding: 0.3rem 0.75rem;
            background: rgba(220, 30, 50, 0.12);
            border: 1px solid rgba(220, 30, 50, 0.25);
            border-radius: 8px;
            font-family: 'Space Grotesk', sans-serif;
            font-weight: 700;
            font-size: 0.85rem;
            color: #ff4d6d;
            letter-spacing: 0.02em;
          }

          .donor-name {
            font-family: 'Space Grotesk', sans-serif;
            font-size: 1.25rem;
            font-weight: 700;
            color: #ffffff;
            letter-spacing: -0.02em;
          }

          .pulse-dot {
            display: inline-block;
            width: 7px;
            height: 7px;
            background: #22c55e;
            border-radius: 50%;
            margin-right: 0.4rem;
            animation: pulse-dot 2s ease-in-out infinite;
            box-shadow: 0 0 0 0 rgba(34,197,94,0.4);
          }

          @keyframes pulse-dot {
            0%, 100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.4); }
            50% { box-shadow: 0 0 0 5px rgba(34,197,94,0); }
          }

          .donor-status {
            font-family: 'Inter', sans-serif;
            font-size: 0.78rem;
            color: rgba(255,255,255,0.35);
            margin-top: 0.4rem;
          }

          /* Form */
          .form-group {
            margin-bottom: 1.25rem;
          }

          .form-label {
            display: flex;
            align-items: center;
            gap: 0.4rem;
            font-family: 'Inter', sans-serif;
            font-size: 0.72rem;
            font-weight: 600;
            color: rgba(255,255,255,0.35);
            text-transform: uppercase;
            letter-spacing: 0.1em;
            margin-bottom: 0.65rem;
          }

          .input-wrapper {
            position: relative;
          }

          .form-input {
            width: 100%;
            background: rgba(255,255,255,0.04);
            border: 1px solid rgba(255,255,255,0.09);
            border-radius: 14px;
            padding: 1rem 1rem 1rem 3.25rem;
            font-family: 'Space Grotesk', sans-serif;
            font-size: 1rem;
            font-weight: 600;
            color: #ffffff;
            outline: none;
            transition: all 0.25s ease;
            -moz-appearance: textfield;
          }

          .form-input::-webkit-outer-spin-button,
          .form-input::-webkit-inner-spin-button {
            -webkit-appearance: none;
            margin: 0;
          }

          .form-input::placeholder {
            color: rgba(255,255,255,0.18);
            font-weight: 400;
          }

          .form-input:focus {
            background: rgba(255,255,255,0.06);
            border-color: rgba(220,30,50,0.5);
            box-shadow: 0 0 0 3px rgba(220,30,50,0.1), 0 0 20px rgba(220,30,50,0.05);
          }

          .form-input:disabled {
            opacity: 0.4;
            cursor: not-allowed;
          }

          .input-icon {
            position: absolute;
            left: 1rem;
            top: 50%;
            transform: translateY(-50%);
            color: rgba(220,30,50,0.6);
            pointer-events: none;
          }

          .input-unit {
            position: absolute;
            right: 1rem;
            top: 50%;
            transform: translateY(-50%);
            font-family: 'Inter', sans-serif;
            font-size: 0.75rem;
            font-weight: 600;
            color: rgba(255,255,255,0.2);
            text-transform: uppercase;
            letter-spacing: 0.05em;
            pointer-events: none;
          }

          /* Alert banners */
          .alert {
            display: flex;
            align-items: flex-start;
            gap: 0.65rem;
            padding: 0.9rem 1rem;
            border-radius: 12px;
            font-family: 'Inter', sans-serif;
            font-size: 0.82rem;
            font-weight: 500;
            margin-bottom: 1.25rem;
            line-height: 1.4;
          }

          .alert-error {
            background: rgba(220, 30, 50, 0.08);
            border: 1px solid rgba(220, 30, 50, 0.2);
            color: #ff6b7a;
          }

          .alert-error svg { color: #dc1e32; flex-shrink: 0; margin-top: 1px; }

          .alert-success {
            background: rgba(34, 197, 94, 0.08);
            border: 1px solid rgba(34, 197, 94, 0.2);
            color: #4ade80;
          }

          .alert-success svg { color: #22c55e; flex-shrink: 0; margin-top: 1px; }

          .alert-warning {
            background: rgba(234, 179, 8, 0.08);
            border: 1px solid rgba(234, 179, 8, 0.2);
            color: #fbbf24;
          }

          .alert-warning svg { color: #eab308; flex-shrink: 0; margin-top: 1px; }

          /* Submit button */
          .submit-btn {
            width: 100%;
            padding: 1rem;
            border-radius: 14px;
            border: none;
            font-family: 'Space Grotesk', sans-serif;
            font-weight: 700;
            font-size: 0.9rem;
            letter-spacing: 0.03em;
            cursor: pointer;
            transition: all 0.25s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.6rem;
            position: relative;
            overflow: hidden;
          }

          .submit-btn-active {
            background: linear-gradient(135deg, #dc1e32 0%, #a81325 100%);
            color: white;
            box-shadow: 0 8px 30px rgba(220, 30, 50, 0.35), 0 0 0 1px rgba(220,30,50,0.2);
          }

          .submit-btn-active::before {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 60%);
            opacity: 0;
            transition: opacity 0.2s ease;
          }

          .submit-btn-active:hover::before { opacity: 1; }

          .submit-btn-active:hover {
            transform: translateY(-1px);
            box-shadow: 0 12px 40px rgba(220, 30, 50, 0.5), 0 0 0 1px rgba(220,30,50,0.3);
          }

          .submit-btn-active:active {
            transform: translateY(0);
          }

          .submit-btn-disabled {
            background: rgba(255,255,255,0.05);
            color: rgba(255,255,255,0.25);
            border: 1px solid rgba(255,255,255,0.07);
            cursor: not-allowed;
          }

          .submit-btn-success {
            background: rgba(34, 197, 94, 0.1);
            color: #4ade80;
            border: 1px solid rgba(34,197,94,0.2);
            cursor: not-allowed;
          }

          /* Progress hint */
          .progress-hint {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.4rem;
            margin-top: 1rem;
            font-family: 'Inter', sans-serif;
            font-size: 0.72rem;
            color: rgba(255,255,255,0.18);
          }

          @keyframes spin {
            to { transform: rotate(360deg); }
          }

          .animate-spin { animation: spin 1s linear infinite; }
        `}</style>

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="modal-content"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-accent-bar" />

          <div className="modal-inner">
            <button onClick={onClose} className="modal-close">
              <X size={16} />
            </button>

            {/* Header */}
            <div className="modal-header">
              <div className="modal-icon-wrap">
                <Droplets size={22} color="#dc1e32" />
              </div>
              <div className="modal-title-group">
                <h2 className="modal-title">Confirm Donation</h2>
                <p className="modal-subtitle">Record a verified blood donation event</p>
              </div>
            </div>

            <div className="divider" />

            {/* Donor info */}
            <div className="donor-card">
              <div className="donor-card-top">
                <span className="donor-label">Donor</span>
                <span className="blood-badge">
                  <Droplets size={12} />
                  {donor.bloodGroup}
                </span>
              </div>
              <div className="donor-name">{donor.name}</div>
              <div className="donor-status">
                <span className="pulse-dot" />
                Ready to donate
              </div>
            </div>

            {/* Already confirmed warning */}
            {isAlreadyConfirmed && (
              <div className="alert alert-warning">
                <AlertCircle size={16} />
                <span>This donation has already been confirmed and cannot be modified.</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">
                  <Activity size={12} />
                  Volume donated
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Droplets size={16} />
                  </span>
                  <input
                    type="number"
                    className="form-input"
                    value={units}
                    onChange={(e) => setUnits(e.target.value)}
                    placeholder="450"
                    min="1"
                    required
                    disabled={isAlreadyConfirmed || loading || success}
                  />
                  <span className="input-unit">ml</span>
                </div>
              </div>

              {error && !isAlreadyConfirmed && (
                <div className="alert alert-error">
                  <AlertCircle size={15} />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="alert alert-success">
                  <CheckCircle size={15} />
                  <span>Donation confirmed successfully! Updating records…</span>
                </div>
              )}

              <button
                type="submit"
                className={`submit-btn ${
                  isAlreadyConfirmed || loading
                    ? 'submit-btn-disabled'
                    : success
                    ? 'submit-btn-success'
                    : 'submit-btn-active'
                }`}
                disabled={loading || success || isAlreadyConfirmed}
              >
                {isAlreadyConfirmed ? (
                  <>
                    <CheckCircle size={18} />
                    Already Confirmed
                  </>
                ) : loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    Confirming…
                  </>
                ) : success ? (
                  <>
                    <CheckCircle size={18} />
                    Confirmed
                  </>
                ) : (
                  <>
                    <Heart size={18} />
                    Confirm Donation
                  </>
                )}
              </button>

              {!isAlreadyConfirmed && !success && (
                <div className="progress-hint">
                  <Activity size={11} />
                  Donation data will be recorded instantly
                </div>
              )}
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default DonationConfirmationModal;