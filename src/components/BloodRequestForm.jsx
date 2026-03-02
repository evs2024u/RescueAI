import React, { useState, useEffect } from "react";
import {
  Droplets, MapPin, AlertCircle, PlusCircle, Loader2, Send, Info,
  Activity, Heart, Clock, ChevronLeft, Zap, Shield, Users
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

const BloodRequestForm = ({ onSuccess }) => {
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const navigate = useNavigate();
  const [rateLimitWarning, setRateLimitWarning] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [locationLoading, setLocationLoading] = useState(true);

  const [requestData, setRequestData] = useState({
    bloodGroup: "",
    units: "",
    urgency: "medium",
    address: "",
    lat: localStorage.getItem("userLat") || null,
    lng: localStorage.getItem("userLng") || null,
  });

  // Safe state update helper
  const handleInputChange = (field, value) => {
    setRequestData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setRequestData((prev) => ({ ...prev, lat: latitude, lng: longitude }));
          setLocationLoading(false);
        },
        () => {
          if (requestData.lat) setLocationLoading(false);
          else {
            setError("Location access required for alerts.");
            setLocationLoading(false);
          }
        }
      );
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!requestData.lat || !requestData.lng) {
      setError("Waiting for location sync...");
      return;
    }

    setLoading(true);
    setError("");

    const payload = {
      bloodGroup: requestData.bloodGroup,
      units: Number(requestData.units),
      urgency: requestData.urgency,
      description: requestData.address,
      location: {
        address: requestData.address,
        coordinates: [Number(requestData.lng), Number(requestData.lat)],
      },
    };

    try {
      const response = await fetch(`${API_URL}/api/blood-requests/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log("📦 Response:", data);

      if (data.rateLimitWarning) {
        setRateLimitWarning(data.rateLimitWarning);
      }

      if (response.ok && data.success) {
        setSuccess(true);
        if (onSuccess) onSuccess(data.request);

        setRequestData(prev => ({
          ...prev,
          bloodGroup: "",
          units: "",
          address: "",
          urgency: "medium"
        }));

        setTimeout(() => {
          navigate('/');
        }, 2000);
      } else {
        setError(data.message || "Failed to broadcast request.");
      }
    } catch (err) {
      console.error("❌ Submit error:", err);
      setError("Server error. Ensure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: "'IBM Plex Sans', sans-serif" }} className="brf-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .brf-root {
          min-height: 100vh;
          background: #0a0d12;
          color: #e2e8f0;
          font-family: 'IBM Plex Sans', sans-serif;
          position: relative;
          overflow-x: hidden;
        }

        /* ── Background grid ── */
        .brf-bg-grid {
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(220, 38, 38, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(220, 38, 38, 0.04) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
          z-index: 0;
        }

        /* ── Ambient glows ── */
        .brf-glow-red {
          position: fixed;
          top: -200px;
          left: -100px;
          width: 700px;
          height: 700px;
          background: radial-gradient(circle, rgba(220, 38, 38, 0.12) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
          animation: glow-pulse 8s ease-in-out infinite;
        }
        .brf-glow-blue {
          position: fixed;
          bottom: -200px;
          right: -100px;
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(30, 64, 175, 0.1) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
          animation: glow-pulse 10s ease-in-out infinite reverse;
        }

        @keyframes glow-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.1); }
        }

        /* ── Layout ── */
        .brf-page {
          position: relative;
          z-index: 10;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        /* ── Header ── */
        .brf-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 40px;
          border-bottom: 1px solid rgba(220, 38, 38, 0.12);
          background: rgba(10, 13, 18, 0.8);
          backdrop-filter: blur(20px);
          position: sticky;
          top: 0;
          z-index: 50;
        }

        .brf-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          text-decoration: none;
        }

        .brf-logo-icon {
          width: 36px;
          height: 36px;
          background: #dc2626;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 20px rgba(220, 38, 38, 0.4);
          transition: box-shadow 0.2s ease;
          flex-shrink: 0;
        }
        .brf-logo:hover .brf-logo-icon {
          box-shadow: 0 0 30px rgba(220, 38, 38, 0.6);
        }

        .brf-logo-text {
          font-family: 'Syne', sans-serif;
          font-size: 18px;
          font-weight: 800;
          color: #f8fafc;
          letter-spacing: -0.02em;
        }
        .brf-logo-text span { color: #dc2626; }

        .brf-back-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          color: #94a3b8;
          padding: 9px 18px;
          border-radius: 10px;
          font-family: 'IBM Plex Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .brf-back-btn:hover {
          background: rgba(255,255,255,0.07);
          color: #e2e8f0;
          border-color: rgba(255,255,255,0.15);
          transform: translateX(-2px);
        }
        .brf-back-btn:focus {
          outline: 2px solid rgba(220,38,38,0.5);
          outline-offset: 2px;
        }

        .brf-header-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        /* ── Live indicator ── */
        .brf-live-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 7px 14px;
          background: rgba(220, 38, 38, 0.08);
          border: 1px solid rgba(220, 38, 38, 0.2);
          border-radius: 8px;
        }
        .brf-live-dot {
          width: 7px;
          height: 7px;
          background: #dc2626;
          border-radius: 50%;
          position: relative;
          flex-shrink: 0;
        }
        .brf-live-dot::before {
          content: '';
          position: absolute;
          inset: -3px;
          background: rgba(220, 38, 38, 0.3);
          border-radius: 50%;
          animation: live-ping 1.4s ease-out infinite;
        }
        @keyframes live-ping {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(2.4); opacity: 0; }
        }
        .brf-live-text {
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 700;
          color: #dc2626;
          text-transform: uppercase;
          letter-spacing: 0.12em;
        }

        /* ── Main 2-col layout ── */
        .brf-main {
          flex: 1;
          display: grid;
          grid-template-columns: 1fr 1.1fr;
          gap: 0;
          max-width: 1400px;
          margin: 0 auto;
          width: 100%;
          padding: 60px 40px;
          gap: 64px;
          align-items: start;
        }

        /* ── Left info panel ── */
        .brf-info {
          display: flex;
          flex-direction: column;
          gap: 40px;
          position: sticky;
          top: 100px;
        }

        .brf-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 700;
          color: #dc2626;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          margin-bottom: 16px;
        }
        .brf-eyebrow-line {
          width: 24px;
          height: 1px;
          background: #dc2626;
          display: inline-block;
        }

        .brf-hero-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(36px, 4vw, 54px);
          font-weight: 800;
          color: #f8fafc;
          line-height: 1.05;
          letter-spacing: -0.03em;
          margin-bottom: 20px;
        }
        .brf-hero-title .brf-title-accent {
          color: #dc2626;
          display: block;
        }

        .brf-hero-sub {
          font-size: 15px;
          font-weight: 400;
          color: #64748b;
          line-height: 1.75;
          max-width: 420px;
        }

        /* ── Info stat cards ── */
        .brf-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .brf-stat {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px;
          padding: 20px;
          transition: all 0.2s ease;
        }
        .brf-stat:hover {
          background: rgba(255,255,255,0.05);
          border-color: rgba(220, 38, 38, 0.2);
          transform: translateY(-2px);
        }

        .brf-stat-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
        }

        .brf-stat-val {
          font-family: 'Syne', sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #f1f5f9;
          line-height: 1;
          margin-bottom: 5px;
          letter-spacing: -0.02em;
        }

        .brf-stat-label {
          font-size: 11px;
          font-weight: 500;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.12em;
        }

        /* ── Divider ── */
        .brf-divider {
          height: 1px;
          background: linear-gradient(90deg, rgba(220,38,38,0.3), transparent);
        }

        /* ── Coverage note ── */
        .brf-coverage {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          background: rgba(220, 38, 38, 0.05);
          border: 1px solid rgba(220, 38, 38, 0.1);
          border-radius: 12px;
        }
        .brf-coverage-icon {
          flex-shrink: 0;
          color: #dc2626;
          margin-top: 1px;
        }
        .brf-coverage-text {
          font-size: 13px;
          color: #64748b;
          line-height: 1.6;
        }
        .brf-coverage-text strong {
          color: #94a3b8;
          font-weight: 600;
        }

        /* ── RIGHT: Form card ── */
        .brf-form-wrap {
          position: relative;
        }

        .brf-form-card {
          background: rgba(15, 20, 30, 0.9);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 24px;
          padding: 44px;
          backdrop-filter: blur(40px);
          box-shadow:
            0 0 0 1px rgba(255,255,255,0.03) inset,
            0 40px 80px rgba(0,0,0,0.5),
            0 0 60px rgba(220, 38, 38, 0.05);
          position: relative;
          overflow: hidden;
        }

        /* top red accent line */
        .brf-form-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(90deg, #dc2626, rgba(220,38,38,0.1));
        }

        .brf-form-header {
          margin-bottom: 36px;
        }

        .brf-form-icon-row {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 6px;
        }

        .brf-form-icon {
          width: 44px;
          height: 44px;
          background: #dc2626;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 24px rgba(220, 38, 38, 0.35);
          flex-shrink: 0;
        }

        .brf-form-title {
          font-family: 'Syne', sans-serif;
          font-size: 24px;
          font-weight: 800;
          color: #f8fafc;
          letter-spacing: -0.02em;
        }

        .brf-form-sub {
          font-size: 13px;
          color: #475569;
          margin-top: 4px;
          padding-left: 58px;
        }

        /* ── Form fields ── */
        .brf-field {
          margin-bottom: 20px;
        }

        .brf-label {
          display: block;
          font-family: 'Syne', sans-serif;
          font-size: 10px;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          margin-bottom: 8px;
        }

        .brf-input {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 14px 18px;
          font-family: 'IBM Plex Sans', sans-serif;
          font-size: 15px;
          font-weight: 500;
          color: #e2e8f0;
          outline: none;
          transition: all 0.2s ease;
          appearance: none;
          -webkit-appearance: none;
        }
        .brf-input::placeholder { color: #334155; }
        .brf-input:hover {
          border-color: rgba(255,255,255,0.13);
          background: rgba(255,255,255,0.05);
        }
        .brf-input:focus {
          border-color: rgba(220, 38, 38, 0.5);
          background: rgba(220, 38, 38, 0.04);
          box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
        }
        .brf-input:focus-visible { outline: none; }

        .brf-select-wrap {
          position: relative;
        }
        .brf-select-caret {
          position: absolute;
          right: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #dc2626;
          pointer-events: none;
          opacity: 0.7;
        }

        .brf-input-icon-wrap {
          position: relative;
        }
        .brf-input-leading-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #dc2626;
          pointer-events: none;
          opacity: 0.7;
        }
        .brf-input-with-icon { padding-left: 48px; }

        /* ── 2-col row ── */
        .brf-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        /* ── Urgency selector ── */
        .brf-urgency-group {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }

        .brf-urgency-btn {
          padding: 13px 10px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.03);
          color: #475569;
          font-family: 'Syne', sans-serif;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          position: relative;
          overflow: hidden;
        }

        .brf-urgency-btn:hover:not(.brfu-active) {
          background: rgba(255,255,255,0.06);
          border-color: rgba(255,255,255,0.12);
          color: #94a3b8;
        }

        /* Low */
        .brfu-low.brfu-active {
          background: rgba(34, 197, 94, 0.1);
          border-color: rgba(34, 197, 94, 0.3);
          color: #22c55e;
        }
        /* Medium */
        .brfu-medium.brfu-active {
          background: rgba(251, 146, 60, 0.1);
          border-color: rgba(251, 146, 60, 0.3);
          color: #fb923c;
        }
        /* High */
        .brfu-high.brfu-active {
          background: rgba(220, 38, 38, 0.12);
          border-color: rgba(220, 38, 38, 0.35);
          color: #dc2626;
          box-shadow: 0 0 16px rgba(220, 38, 38, 0.12);
        }

        .brfu-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: currentColor;
        }
        .brfu-high.brfu-active .brfu-dot {
          animation: live-ping 1.2s ease-out infinite;
          box-shadow: 0 0 8px rgba(220, 38, 38, 0.6);
        }

        /* ── Messages ── */
        .brf-msg {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 13px 16px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.5;
          margin-bottom: 18px;
        }
        .brf-msg-icon { flex-shrink: 0; margin-top: 1px; }

        .brf-msg-error {
          background: rgba(220, 38, 38, 0.08);
          border: 1px solid rgba(220, 38, 38, 0.2);
          color: #fca5a5;
        }
        .brf-msg-warning {
          background: rgba(251, 146, 60, 0.08);
          border: 1px solid rgba(251, 146, 60, 0.2);
          color: #fdba74;
        }
        .brf-msg-success {
          background: rgba(34, 197, 94, 0.08);
          border: 1px solid rgba(34, 197, 94, 0.2);
          color: #86efac;
        }

        /* ── Submit button ── */
        .brf-submit {
          width: 100%;
          background: #dc2626;
          color: white;
          border: none;
          border-radius: 12px;
          padding: 17px 24px;
          font-family: 'Syne', sans-serif;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 0.2s ease;
          box-shadow: 0 4px 24px rgba(220, 38, 38, 0.3);
          position: relative;
          overflow: hidden;
        }
        .brf-submit::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 60%);
          pointer-events: none;
        }
        .brf-submit:hover:not(:disabled) {
          background: #b91c1c;
          box-shadow: 0 6px 32px rgba(220, 38, 38, 0.45);
          transform: translateY(-1px);
        }
        .brf-submit:active:not(:disabled) { transform: translateY(0); }
        .brf-submit:focus-visible {
          outline: 3px solid rgba(220,38,38,0.5);
          outline-offset: 3px;
        }
        .brf-submit:disabled {
          opacity: 0.45;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        /* ── Footer ── */
        .brf-form-footer {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 16px;
          font-size: 11px;
          color: #1e293b;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          font-weight: 600;
        }

        /* ── Section separator ── */
        .brf-sep {
          height: 1px;
          background: rgba(255,255,255,0.05);
          margin: 24px 0;
        }

        /* ── GPS status ── */
        .brf-gps-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: #334155;
          margin-top: -8px;
          margin-bottom: 20px;
        }
        .brf-gps-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #22c55e;
          flex-shrink: 0;
          box-shadow: 0 0 8px rgba(34,197,94,0.6);
        }
        .brf-gps-dot.loading {
          background: #f59e0b;
          animation: glow-pulse 1s ease-in-out infinite;
          box-shadow: 0 0 8px rgba(245,158,11,0.6);
        }

        /* ── Responsive ── */
        @media (max-width: 1024px) {
          .brf-main {
            grid-template-columns: 1fr;
            padding: 40px 24px;
            gap: 40px;
          }
          .brf-info { position: static; }
          .brf-stats { grid-template-columns: repeat(4, 1fr); }
        }

        @media (max-width: 640px) {
          .brf-header { padding: 16px 20px; }
          .brf-logo-text { display: none; }
          .brf-main { padding: 28px 16px; }
          .brf-form-card { padding: 28px 22px; border-radius: 18px; }
          .brf-stats { grid-template-columns: repeat(2, 1fr); }
          .brf-row-2 { grid-template-columns: 1fr; }
          .brf-hero-title { font-size: 32px; }
        }

        /* select option colors */
        option { background: #0f141e; color: #e2e8f0; }

        /* ── GPS location row ── */
        .brf-loc-status {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 8px 14px;
          background: rgba(34, 197, 94, 0.06);
          border: 1px solid rgba(34, 197, 94, 0.15);
          border-radius: 8px;
          font-size: 12px;
          color: #4ade80;
          font-weight: 500;
        }
        .brf-loc-status.syncing {
          background: rgba(245, 158, 11, 0.06);
          border-color: rgba(245, 158, 11, 0.15);
          color: #fbbf24;
        }
      `}</style>

      {/* ── Background ── */}
      <div className="brf-bg-grid" aria-hidden="true" />
      <div className="brf-glow-red" aria-hidden="true" />
      <div className="brf-glow-blue" aria-hidden="true" />

      <div className="brf-page">
        {/* ── Header ── */}
        <header className="brf-header">
          <button
            onClick={() => navigate('/')}
            className="brf-back-btn"
            aria-label="Go back to dashboard"
          >
            <ChevronLeft size={15} />
            Dashboard
          </button>

          <div className="brf-logo" onClick={() => navigate('/')} role="link" tabIndex={0}
            onKeyDown={e => e.key === 'Enter' && navigate('/')}>
            <div className="brf-logo-icon">
              <Droplets size={18} color="white" />
            </div>
            <span className="brf-logo-text">Rescue<span>Blood</span></span>
          </div>

          <div className="brf-header-right">
            <div className="brf-live-badge" role="status" aria-label="System active">
              <div className="brf-live-dot" />
              <span className="brf-live-text">System Active</span>
            </div>
          </div>
        </header>

        {/* ── Main ── */}
        <main className="brf-main">

          {/* ── LEFT: Info panel ── */}
          <motion.div
            className="brf-info"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          >
            <div>
              <div className="brf-eyebrow">
                <span className="brf-eyebrow-line" />
                Emergency Broadcast
              </div>
              <h1 className="brf-hero-title">
                Broadcast
                <span className="brf-title-accent">Blood Request</span>
              </h1>
              <p className="brf-hero-sub">
                Your urgent request is instantly transmitted to all available donors within a <strong style={{ color: '#dc2626' }}>5km radius</strong> through our real-time alert network.
              </p>
            </div>

            {/* Stats */}
            <div className="brf-stats">
              {[
                {
                  icon: <Activity size={17} color="#dc2626" />,
                  iconBg: 'rgba(220,38,38,0.1)',
                  val: 'Real-time',
                  label: 'Notification'
                },
                {
                  icon: <Users size={17} color="#3b82f6" />,
                  iconBg: 'rgba(59,130,246,0.1)',
                  val: '5 km',
                  label: 'Coverage Radius'
                },
                {
                  icon: <Clock size={17} color="#f59e0b" />,
                  iconBg: 'rgba(245,158,11,0.1)',
                  val: '<2 min',
                  label: 'Avg. Response'
                },
                {
                  icon: <Shield size={17} color="#22c55e" />,
                  iconBg: 'rgba(34,197,94,0.1)',
                  val: 'Secure',
                  label: 'Encrypted'
                },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  className="brf-stat"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.08, duration: 0.4 }}
                >
                  <div className="brf-stat-icon" style={{ background: s.iconBg }}>
                    {s.icon}
                  </div>
                  <div className="brf-stat-val">{s.val}</div>
                  <div className="brf-stat-label">{s.label}</div>
                </motion.div>
              ))}
            </div>

            <div className="brf-divider" />

            <div className="brf-coverage">
              <MapPin size={16} className="brf-coverage-icon" />
              <p className="brf-coverage-text">
                <strong>GPS-verified location</strong> ensures your request reaches nearby donors precisely. Donor eligibility and blood type matching happens automatically in the background.
              </p>
            </div>
          </motion.div>

          {/* ── RIGHT: Form ── */}
          <motion.div
            className="brf-form-wrap"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="brf-form-card">
              {/* Form header */}
              <div className="brf-form-header">
                <div className="brf-form-icon-row">
                  <div className="brf-form-icon">
                    <Droplets size={22} color="white" />
                  </div>
                  <div>
                    <h2 className="brf-form-title">Request Details</h2>
                  </div>
                </div>
                <p className="brf-form-sub">Fill in the emergency information below to dispatch an alert</p>
              </div>

              <form onSubmit={handleSubmit} noValidate>

                {/* Blood Group + Units */}
                <div className="brf-row-2">
                  <div className="brf-field">
                    <label className="brf-label" htmlFor="brf-blood-group">Blood Group</label>
                    <div className="brf-select-wrap">
                      <select
                        id="brf-blood-group"
                        name="bloodGroup"
                        required
                        value={requestData.bloodGroup}
                        onChange={(e) => handleInputChange('bloodGroup', e.target.value)}
                        className="brf-input"
                        style={{ cursor: 'pointer', paddingRight: '44px' }}
                      >
                        <option value="">Select type</option>
                        {["A+", "O+", "B+", "AB+", "A-", "O-", "B-", "AB-"].map(bg =>
                          <option key={bg} value={bg}>{bg}</option>
                        )}
                      </select>
                      <div className="brf-select-caret">
                        <Droplets size={16} />
                      </div>
                    </div>
                  </div>

                  <div className="brf-field">
                    <label className="brf-label" htmlFor="brf-units">Units (ml)</label>
                    <input
                      id="brf-units"
                      type="number"
                      name="units"
                      required
                      min="1"
                      placeholder="450"
                      value={requestData.units}
                      onChange={(e) => handleInputChange('units', e.target.value)}
                      className="brf-input"
                    />
                  </div>
                </div>

                {/* Urgency */}
                <div className="brf-field">
                  <label className="brf-label">Urgency Level</label>
                  <div className="brf-urgency-group" role="group" aria-label="Select urgency level">
                    {[
                      { level: 'low', label: 'Low', icon: '●' },
                      { level: 'medium', label: 'Medium', icon: '●' },
                      { level: 'high', label: 'Critical', icon: '●' },
                    ].map(({ level, label }) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => handleInputChange('urgency', level)}
                        className={`brf-urgency-btn brfu-${level} ${requestData.urgency === level ? 'brfu-active' : ''}`}
                        aria-pressed={requestData.urgency === level}
                      >
                        <div className="brfu-dot" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Ward / address */}
                <div className="brf-field">
                  <label className="brf-label" htmlFor="brf-address">Ward / Department Details</label>
                  <div className="brf-input-icon-wrap">
                    <MapPin size={17} className="brf-input-leading-icon" />
                    <input
                      id="brf-address"
                      name="address"
                      required
                      placeholder="e.g. ICU, Wing B, Room 402"
                      value={requestData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      className="brf-input brf-input-with-icon"
                    />
                  </div>
                </div>

                {/* GPS status */}
                <div style={{ marginBottom: 20, marginTop: -4 }}>
                  <div className={`brf-loc-status ${locationLoading ? 'syncing' : ''}`}>
                    {locationLoading ? (
                      <>
                        <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} />
                        Acquiring GPS location…
                      </>
                    ) : (
                      <>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px rgba(34,197,94,0.6)' }} />
                        Location acquired — request is ready to broadcast
                      </>
                    )}
                  </div>
                </div>

                <div className="brf-sep" />

                {/* Feedback messages */}
                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div
                      key="error"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="brf-msg brf-msg-error"
                      role="alert"
                    >
                      <AlertCircle size={16} className="brf-msg-icon" />
                      <span>{error}</span>
                    </motion.div>
                  )}

                  {rateLimitWarning && (
                    <motion.div
                      key="rateLimit"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="brf-msg brf-msg-warning"
                      role="status"
                    >
                      <Info size={16} className="brf-msg-icon" />
                      <span>
                        Rate limit: {rateLimitWarning.totalRequests}/5 requests used. {rateLimitWarning.message}
                      </span>
                    </motion.div>
                  )}

                  {success && (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="brf-msg brf-msg-success"
                      role="status"
                    >
                      <Send size={16} className="brf-msg-icon" />
                      <span>Broadcast dispatched successfully — redirecting…</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit */}
                <button
                  type="submit"
                  className="brf-submit"
                  disabled={loading || locationLoading}
                  aria-busy={loading}
                >
                  {loading || locationLoading ? (
                    <>
                      <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                      {locationLoading ? 'Syncing GPS…' : 'Notifying Donors…'}
                    </>
                  ) : (
                    <>
                      <Zap size={18} />
                      Send Emergency Request
                    </>
                  )}
                </button>

                <div className="brf-form-footer">
                  <Shield size={12} />
                  End-to-end encrypted
                </div>
              </form>
            </div>
          </motion.div>

        </main>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default BloodRequestForm;