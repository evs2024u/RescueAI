import React, { useState, useEffect } from "react";
import {
  Heart,
  Droplets,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  MapPin,
  Loader2,
  Hospital as HospitalIcon,
  Sparkles
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const RescueBloodAuth = () => {
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState("donor");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    bloodGroup: "",
    city: "",
    lat: null,
    lng: null,
  });

  // 1. Initialize GPS as soon as the component loads
  useEffect(() => {
    const getInitialCoords = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setFormData(prev => ({ ...prev, lat: latitude, lng: longitude }));
            localStorage.setItem("userLat", latitude);
            localStorage.setItem("userLng", longitude);
          },
          (error) => {
            console.warn("Location access denied. Using fallback.", error);
            const fallback = { lat: 27.8974, lng: 78.0880 };
            setFormData(prev => ({ ...prev, ...fallback }));
            localStorage.setItem("userLat", fallback.lat);
            localStorage.setItem("userLng", fallback.lng);
          }
        );
      }
    };
    getInitialCoords();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    if (!isLogin && (!formData.lat || !formData.lng)) {
      setMessage({ type: "error", text: "Acquiring location... Please try again in a second." });
      setLoading(false);
      return;
    }

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";

    const payload = isLogin
      ? { email: formData.email, password: formData.password }
      : {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: userType,
        bloodGroup: userType === "donor" ? formData.bloodGroup : undefined,
        location: {
          address: formData.city,
          coordinates: [Number(formData.lng), Number(formData.lat)],
        },
      };

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        if (isLogin) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("role", data.user.role);
          localStorage.setItem("userName", data.user.name);

          setMessage({ type: "success", text: "Login successful! Redirecting..." });
          setTimeout(() => navigate("/"), 800);
        } else {
          localStorage.setItem("userLat", formData.lat);
          localStorage.setItem("role", userType);

          setMessage({ type: "success", text: "Account created! Please log in." });
          setIsLogin(true);
        }
      } else {
        setMessage({ type: "error", text: data.message || "Operation failed." });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Backend unreachable. Please try again later." });
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="rb-auth-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .rb-auth-root {
          min-height: 100vh;
          display: flex;
          font-family: 'IBM Plex Sans', sans-serif;
          background: #0a0d12;
          overflow: hidden;
          position: relative;
        }

        /* ── Grid bg ── */
        .rb-bg-grid {
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(220,38,38,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(220,38,38,0.04) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
          z-index: 0;
        }

        /* ── Glow orbs ── */
        .rb-glow-1 {
          position: fixed;
          top: -180px; left: -120px;
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(220,38,38,0.14) 0%, transparent 70%);
          pointer-events: none; z-index: 0;
          animation: rb-orb-pulse 9s ease-in-out infinite;
        }
        .rb-glow-2 {
          position: fixed;
          bottom: -180px; right: -80px;
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(30,64,175,0.09) 0%, transparent 70%);
          pointer-events: none; z-index: 0;
          animation: rb-orb-pulse 12s ease-in-out infinite reverse;
        }
        @keyframes rb-orb-pulse {
          0%,100% { opacity:1; transform:scale(1); }
          50% { opacity:0.6; transform:scale(1.12); }
        }

        /* ── Split layout ── */
        .rb-split {
          position: relative;
          z-index: 10;
          display: flex;
          width: 100%;
          min-height: 100vh;
        }

        /* ── LEFT hero panel ── */
        .rb-hero {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 48px 56px;
          border-right: 1px solid rgba(220,38,38,0.1);
          position: relative;
          overflow: hidden;
        }

        /* Vertical red accent line */
        .rb-hero::after {
          content: '';
          position: absolute;
          top: 0; right: -1px;
          width: 1px; height: 100%;
          background: linear-gradient(180deg, transparent, rgba(220,38,38,0.35) 40%, rgba(220,38,38,0.35) 60%, transparent);
        }

        .rb-hero-logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .rb-logo-icon {
          width: 38px; height: 38px;
          background: #dc2626;
          border-radius: 11px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 0 22px rgba(220,38,38,0.4);
          flex-shrink: 0;
        }
        .rb-logo-name {
          font-family: 'Syne', sans-serif;
          font-size: 19px;
          font-weight: 800;
          color: #f8fafc;
          letter-spacing: -0.02em;
        }
        .rb-logo-name span { color: #dc2626; }

        .rb-hero-body {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 40px 0;
        }

        .rb-eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 700;
          color: #dc2626;
          text-transform: uppercase;
          letter-spacing: 0.22em;
          margin-bottom: 22px;
        }
        .rb-eyebrow-bar {
          width: 22px; height: 1px;
          background: #dc2626;
        }

        .rb-hero-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(38px, 4.5vw, 62px);
          font-weight: 800;
          color: #f1f5f9;
          line-height: 1.02;
          letter-spacing: -0.035em;
          margin-bottom: 22px;
        }
        .rb-hero-title .rb-red { color: #dc2626; display: block; }

        .rb-hero-desc {
          font-size: 15px;
          font-weight: 400;
          color: #475569;
          line-height: 1.75;
          max-width: 380px;
          margin-bottom: 44px;
        }
        .rb-hero-desc strong { color: #64748b; font-weight: 600; }



        /* ── Live badge hero ── */
        .rb-hero-footer {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .rb-live-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 14px;
          background: rgba(220,38,38,0.08);
          border: 1px solid rgba(220,38,38,0.2);
          border-radius: 8px;
        }
        .rb-live-dot {
          width: 7px; height: 7px;
          background: #dc2626;
          border-radius: 50%;
          flex-shrink: 0;
          position: relative;
        }
        .rb-live-dot::before {
          content: '';
          position: absolute;
          inset: -3px;
          background: rgba(220,38,38,0.3);
          border-radius: 50%;
          animation: rb-ping 1.4s ease-out infinite;
        }
        @keyframes rb-ping {
          0% { transform:scale(1); opacity:1; }
          100% { transform:scale(2.4); opacity:0; }
        }
        .rb-live-text {
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 700;
          color: #dc2626;
          text-transform: uppercase;
          letter-spacing: 0.14em;
        }

        /* ── Blood compatibility chart ── */
        .rb-chart-wrap {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 10px;
          padding: 16px 0;
        }

        .rb-chart-title {
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 700;
          color: #334155;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          margin-bottom: 4px;
        }

        .rb-chart-grid {
          display: grid;
          grid-template-columns: 52px repeat(8, 1fr);
          gap: 4px;
        }

        .rb-ch-corner { /* empty top-left */ }

        .rb-ch-col-label {
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 800;
          color: #475569;
          text-align: center;
          padding: 4px 0;
          letter-spacing: -0.01em;
        }

        .rb-ch-row-label {
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 800;
          color: #475569;
          display: flex;
          align-items: center;
          padding-right: 6px;
          letter-spacing: -0.01em;
          white-space: nowrap;
        }

        .rb-ch-cell {
          aspect-ratio: 1;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          transition: transform 0.18s ease, box-shadow 0.18s ease;
          cursor: default;
          position: relative;
          overflow: hidden;
        }

        .rb-ch-cell::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 60%);
          pointer-events: none;
        }

        .rb-ch-cell:hover {
          transform: scale(1.12);
          z-index: 2;
        }

        .rb-ch-yes {
          background: rgba(220,38,38,0.18);
          border: 1px solid rgba(220,38,38,0.3);
          color: #dc2626;
          box-shadow: 0 0 10px rgba(220,38,38,0.1);
          animation: rb-cell-in var(--delay, 0s) both;
        }
        .rb-ch-yes:hover {
          background: rgba(220,38,38,0.28);
          box-shadow: 0 0 18px rgba(220,38,38,0.25);
        }

        .rb-ch-no {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.05);
          color: #1e293b;
        }

        .rb-ch-self {
          background: rgba(220,38,38,0.3);
          border: 1px solid rgba(220,38,38,0.5);
          color: #f87171;
          box-shadow: 0 0 12px rgba(220,38,38,0.2);
        }

        @keyframes rb-cell-in {
          from { opacity:0; transform:scale(0.5); }
          to { opacity:1; transform:scale(1); }
        }

        .rb-legend {
          display: flex;
          align-items: center;
          gap: 18px;
          margin-top: 8px;
        }
        .rb-legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: #334155;
          font-weight: 500;
        }
        .rb-legend-dot {
          width: 10px; height: 10px;
          border-radius: 3px;
          flex-shrink: 0;
        }

        .rb-chart-sub {
          font-size: 12px;
          color: #1e293b;
          line-height: 1.6;
          margin-top: 4px;
        }
        .rb-chart-sub strong { color: #334155; font-weight: 600; }

        /* ── RIGHT form panel ── */
        .rb-form-panel {
          width: 620px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 44px;
          background: rgba(10,13,18,0.6);
          backdrop-filter: blur(24px);
        }

        .rb-form-inner {
          width: 100%;
          max-width: 400px;
        }

        /* ── Mode toggle ── */
        .rb-toggle {
          display: flex;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 12px;
          padding: 4px;
          margin-bottom: 32px;
        }
        .rb-toggle-btn {
          flex: 1;
          padding: 10px;
          border-radius: 9px;
          border: none;
          background: transparent;
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #475569;
          cursor: pointer;
          transition: all 0.2s ease;
          letter-spacing: 0.04em;
        }
        .rb-toggle-btn.rb-active {
          background: #dc2626;
          color: #fff;
          box-shadow: 0 4px 16px rgba(220,38,38,0.3);
        }
        .rb-toggle-btn:hover:not(.rb-active) {
          color: #94a3b8;
          background: rgba(255,255,255,0.05);
        }
        .rb-toggle-btn:focus-visible {
          outline: 2px solid rgba(220,38,38,0.5);
          outline-offset: 2px;
        }

        /* Form title */
        .rb-form-title {
          font-family: 'Syne', sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #f1f5f9;
          letter-spacing: -0.025em;
          margin-bottom: 6px;
        }
        .rb-form-sub {
          font-size: 13px;
          color: #475569;
          margin-bottom: 28px;
          line-height: 1.5;
        }

        /* ── Role selector ── */
        .rb-role-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 22px;
        }
        .rb-role-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.03);
          color: #475569;
          font-family: 'Syne', sans-serif;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .rb-role-btn:hover:not(.rb-role-active) {
          background: rgba(255,255,255,0.06);
          border-color: rgba(255,255,255,0.12);
          color: #64748b;
        }
        .rb-role-btn.rb-role-active {
          background: rgba(220,38,38,0.1);
          border-color: rgba(220,38,38,0.3);
          color: #dc2626;
          box-shadow: 0 0 16px rgba(220,38,38,0.08);
        }
        .rb-role-btn:focus-visible {
          outline: 2px solid rgba(220,38,38,0.5);
          outline-offset: 2px;
        }

        /* ── Field ── */
        .rb-field {
          margin-bottom: 16px;
        }
        .rb-label {
          display: block;
          font-family: 'Syne', sans-serif;
          font-size: 10px;
          font-weight: 700;
          color: #334155;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          margin-bottom: 7px;
        }
        .rb-input-wrap { position: relative; }
        .rb-input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #334155;
          pointer-events: none;
          transition: color 0.2s ease;
        }
        .rb-input {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          padding: 12px 14px 12px 42px;
          font-family: 'IBM Plex Sans', sans-serif;
          font-size: 14px;
          font-weight: 500;
          color: #e2e8f0;
          outline: none;
          transition: all 0.18s ease;
          appearance: none;
          -webkit-appearance: none;
        }
        .rb-input::placeholder { color: #1e293b; }
        .rb-input:hover {
          border-color: rgba(255,255,255,0.13);
          background: rgba(255,255,255,0.05);
        }
        .rb-input:focus {
          border-color: rgba(220,38,38,0.5);
          background: rgba(220,38,38,0.04);
          box-shadow: 0 0 0 3px rgba(220,38,38,0.1);
        }
        .rb-input:focus-visible { outline: none; }
        .rb-input:focus ~ .rb-input-icon,
        .rb-input-wrap:focus-within .rb-input-icon { color: #dc2626; }

        /* Select */
        .rb-select {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          padding: 12px 42px 12px 14px;
          font-family: 'IBM Plex Sans', sans-serif;
          font-size: 14px;
          font-weight: 500;
          color: #e2e8f0;
          outline: none;
          transition: all 0.18s ease;
          appearance: none;
          -webkit-appearance: none;
          cursor: pointer;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23475569' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          background-size: 16px;
        }
        .rb-select:hover {
          border-color: rgba(255,255,255,0.13);
          background-color: rgba(255,255,255,0.05);
        }
        .rb-select:focus {
          border-color: rgba(220,38,38,0.5);
          background-color: rgba(220,38,38,0.04);
          box-shadow: 0 0 0 3px rgba(220,38,38,0.1);
        }
        .rb-select option { background: #0f141e; color: #e2e8f0; }

        /* Password toggle */
        .rb-pw-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #334155;
          cursor: pointer;
          padding: 4px;
          transition: color 0.18s ease;
          display: flex; align-items: center;
          z-index: 2;
        }
        .rb-pw-toggle:hover { color: #dc2626; }
        .rb-pw-toggle:focus-visible {
          outline: 2px solid rgba(220,38,38,0.5);
          outline-offset: 2px;
          border-radius: 4px;
        }

        /* ── Message ── */
        .rb-msg {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 12px 14px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.5;
          margin-bottom: 18px;
          animation: rb-slide-in 0.2s ease;
        }
        @keyframes rb-slide-in {
          from { opacity:0; transform:translateY(-6px); }
          to { opacity:1; transform:translateY(0); }
        }
        .rb-msg-success {
          background: rgba(34,197,94,0.08);
          border: 1px solid rgba(34,197,94,0.2);
          color: #86efac;
        }
        .rb-msg-error {
          background: rgba(220,38,38,0.08);
          border: 1px solid rgba(220,38,38,0.2);
          color: #fca5a5;
        }

        /* ── Submit ── */
        .rb-submit {
          width: 100%;
          background: #dc2626;
          color: #fff;
          border: none;
          border-radius: 11px;
          padding: 15px 20px;
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          transition: all 0.2s ease;
          box-shadow: 0 4px 24px rgba(220,38,38,0.28);
          position: relative;
          overflow: hidden;
          margin-top: 6px;
        }
        .rb-submit::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 60%);
          pointer-events: none;
        }
        .rb-submit:hover:not(:disabled) {
          background: #b91c1c;
          transform: translateY(-1px);
          box-shadow: 0 6px 32px rgba(220,38,38,0.4);
        }
        .rb-submit:active:not(:disabled) { transform: translateY(0); }
        .rb-submit:disabled {
          opacity: 0.45;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        .rb-submit:focus-visible {
          outline: 3px solid rgba(220,38,38,0.5);
          outline-offset: 3px;
        }

        /* ── Footer switch ── */
        .rb-switch-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 20px;
          font-size: 12px;
          color: #334155;
        }
        .rb-switch-btn {
          background: none;
          border: none;
          color: #dc2626;
          font-family: 'Syne', sans-serif;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          text-decoration: underline;
          text-underline-offset: 3px;
          padding: 0;
          transition: color 0.18s ease;
        }
        .rb-switch-btn:hover { color: #b91c1c; }
        .rb-switch-btn:focus-visible {
          outline: 2px solid rgba(220,38,38,0.5);
          outline-offset: 2px;
          border-radius: 3px;
        }

        /* ── Field sep ── */
        .rb-sep {
          height: 1px;
          background: rgba(255,255,255,0.05);
          margin: 20px 0 18px;
        }

        /* ── Responsive ── */
        @media (max-width: 1024px) {
          .rb-hero { display: none; }
          .rb-form-panel {
            width: 100%;
            min-height: 100vh;
            padding: 40px 28px;
          }
        }
        @media (max-width: 480px) {
          .rb-form-panel { padding: 32px 20px; }
          .rb-form-inner { max-width: 100%; }
        }

        @keyframes rb-spin { to { transform: rotate(360deg); } }
        .rb-spin { animation: rb-spin 1s linear infinite; }
      `}</style>

      {/* Ambient backgrounds */}
      <div className="rb-bg-grid" aria-hidden="true" />
      <div className="rb-glow-1" aria-hidden="true" />
      <div className="rb-glow-2" aria-hidden="true" />

      <div className="rb-split">

        {/* ══════════ LEFT HERO ══════════ */}
        <aside className="rb-hero" aria-hidden="true">

          {/* Logo */}
          <div className="rb-hero-logo">
            <div className="rb-logo-icon">
              <Droplets size={19} color="white" />
            </div>
            <span className="rb-logo-name">Rescue<span>Blood</span></span>
          </div>

          {/* Hero body */}
          <div className="rb-hero-body">
            <div className="rb-eyebrow">
              <span className="rb-eyebrow-bar" />
              Trusted Network
            </div>

            <h1 className="rb-hero-title">
              Every Second
              <span className="rb-red">Saves Lives</span>
            </h1>

            <p className="rb-hero-desc">
              A real-time blood dispatch platform connecting verified donors with hospitals — precise GPS matching, sub-2-minute response times.
            </p>

            {/* Testimonial card */}
            <div style={{
              marginTop: 32,
              padding: '24px 28px',
              background: 'rgba(220,38,38,0.06)',
              border: '1px solid rgba(220,38,38,0.15)',
              borderLeft: '3px solid #dc2626',
              borderRadius: '0 12px 12px 0',
            }}>
              <p style={{
                fontFamily: "'IBM Plex Sans', sans-serif",
                fontSize: 15,
                fontStyle: 'italic',
                color: '#94a3b8',
                lineHeight: 1.75,
                marginBottom: 16,
              }}>
               " Your blood type is someone's lifeline"
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #dc2626, #7f1d1d)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, fontWeight: 700, color: 'white',
                  fontFamily: "'Syne', sans-serif",
                  flexShrink: 0,
                }}>
                  BY
                </div>
                <div>
                  <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 12, fontWeight: 700, color: '#e2e8f0', letterSpacing: '0.04em' }}>
                    Rescue Blood 
                  </p>
                  <p style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>
                    Team
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="rb-hero-footer">
            <div className="rb-live-badge">
              <div className="rb-live-dot" />
              <span className="rb-live-text">Network Live</span>
            </div>
          </div>
        </aside>

        {/* ══════════ RIGHT FORM ══════════ */}
        <section className="rb-form-panel">
          <div className="rb-form-inner">

            {/* Mobile logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}
              className="rb-mobile-logo">
              <style>{`.rb-mobile-logo { display:none; } @media(max-width:1024px){.rb-mobile-logo{display:flex;}}`}</style>
              <div className="rb-logo-icon"><Droplets size={17} color="white" /></div>
              <span className="rb-logo-name">Rescue<span>Blood</span></span>
            </div>

            {/* Toggle */}
            <div className="rb-toggle" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={isLogin}
                onClick={() => setIsLogin(true)}
                className={`rb-toggle-btn ${isLogin ? 'rb-active' : ''}`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isLogin}
                onClick={() => setIsLogin(false)}
                className={`rb-toggle-btn ${!isLogin ? 'rb-active' : ''}`}
              >
                Register
              </button>
            </div>

            {/* Heading */}
            <h2 className="rb-form-title">
              {isLogin ? 'Welcome back' : 'Create account'}
            </h2>
            <p className="rb-form-sub">
              {isLogin
                ? 'Sign in to access the RescueBlood network.'
                : 'Join the network — donors and hospitals save lives together.'}
            </p>

            {/* Message */}
            {message.text && (
              <div
                className={`rb-msg ${message.type === 'success' ? 'rb-msg-success' : 'rb-msg-error'}`}
                role="alert"
              >
                {message.text}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate>

              {!isLogin && (
                <>
                  {/* Role selector */}
                  <div className="rb-field">
                    <span className="rb-label">I am a</span>
                    <div className="rb-role-row">
                      <button
                        type="button"
                        onClick={() => setUserType("donor")}
                        className={`rb-role-btn ${userType === 'donor' ? 'rb-role-active' : ''}`}
                        aria-pressed={userType === 'donor'}
                      >
                        <Heart size={15} />
                        Donor
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserType("hospital")}
                        className={`rb-role-btn ${userType === 'hospital' ? 'rb-role-active' : ''}`}
                        aria-pressed={userType === 'hospital'}
                      >
                        <HospitalIcon size={15} />
                        Hospital
                      </button>
                    </div>
                  </div>

                  {/* Name */}
                  <div className="rb-field">
                    <label className="rb-label" htmlFor="rb-name">
                      {userType === 'donor' ? 'Full Name' : 'Hospital Name'}
                    </label>
                    <div className="rb-input-wrap">
                      <User size={16} className="rb-input-icon" />
                      <input
                        id="rb-name"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder={userType === 'donor' ? 'Full name' : 'Hospital name'}
                        className="rb-input"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="rb-field">
                    <label className="rb-label" htmlFor="rb-phone">Phone</label>
                    <div className="rb-input-wrap">
                      <Phone size={16} className="rb-input-icon" />
                      <input
                        id="rb-phone"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+91 XXXXX XXXXX"
                        className="rb-input"
                      />
                    </div>
                  </div>

                  {/* Blood Group (donor only) */}
                  {userType === 'donor' && (
                    <div className="rb-field">
                      <label className="rb-label" htmlFor="rb-blood">Blood Group</label>
                      <select
                        id="rb-blood"
                        name="bloodGroup"
                        required
                        value={formData.bloodGroup}
                        onChange={handleChange}
                        className="rb-select"
                      >
                        <option value="">Select blood group</option>
                        {["A+", "O+", "B+", "AB+", "A-", "O-", "B-", "AB-"].map(bg =>
                          <option key={bg} value={bg}>{bg}</option>
                        )}
                      </select>
                    </div>
                  )}

                  {/* City */}
                  <div className="rb-field">
                    <label className="rb-label" htmlFor="rb-city">City</label>
                    <div className="rb-input-wrap">
                      <MapPin size={16} className="rb-input-icon" />
                      <input
                        id="rb-city"
                        name="city"
                        required
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="Mumbai, Delhi, Bangalore…"
                        className="rb-input"
                      />
                    </div>
                  </div>

                  <div className="rb-sep" />
                </>
              )}

              {/* Email */}
              <div className="rb-field">
                <label className="rb-label" htmlFor="rb-email">Email</label>
                <div className="rb-input-wrap">
                  <Mail size={16} className="rb-input-icon" />
                  <input
                    id="rb-email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="rb-input"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="rb-field">
                <label className="rb-label" htmlFor="rb-password">Password</label>
                <div className="rb-input-wrap">
                  <Lock size={16} className="rb-input-icon" />
                  <input
                    id="rb-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="rb-input"
                    style={{ paddingRight: 42 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="rb-pw-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="rb-submit"
                disabled={loading}
                aria-busy={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="rb-spin" />
                    Processing…
                  </>
                ) : (
                  <>
                    <Droplets size={16} />
                    {isLogin ? 'Sign In' : 'Create Account'}
                  </>
                )}
              </button>
            </form>

            {/* Switch mode */}
            <div className="rb-switch-row">
              <span>{isLogin ? "Don't have an account?" : "Already a member?"}</span>
              <button
                type="button"
                className="rb-switch-btn"
                onClick={() => setIsLogin(!isLogin)}
              >
                {isLogin ? 'Register' : 'Sign In'}
              </button>
            </div>

          </div>
        </section>
      </div>
    </div>
  );
};

// Blood type compatibility matrix
// Rows = donor, Cols = recipient
// compatibility[donor][recipient] = true/false
const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const COMPAT = {
  "A+":  { "A+": true,  "A-": false, "B+": false, "B-": false, "AB+": true,  "AB-": false, "O+": false, "O-": false },
  "A-":  { "A+": true,  "A-": true,  "B+": false, "B-": false, "AB+": true,  "AB-": true,  "O+": false, "O-": false },
  "B+":  { "A+": false, "A-": false, "B+": true,  "B-": false, "AB+": true,  "AB-": false, "O+": false, "O-": false },
  "B-":  { "A+": false, "A-": false, "B+": true,  "B-": true,  "AB+": true,  "AB-": true,  "O+": false, "O-": false },
  "AB+": { "A+": false, "A-": false, "B+": false, "B-": false, "AB+": true,  "AB-": false, "O+": false, "O-": false },
  "AB-": { "A+": false, "A-": false, "B+": false, "B-": false, "AB+": true,  "AB-": true,  "O+": false, "O-": false },
  "O+":  { "A+": true,  "A-": false, "B+": true,  "B-": false, "AB+": true,  "AB-": false, "O+": true,  "O-": false },
  "O-":  { "A+": true,  "A-": true,  "B+": true,  "B-": true,  "AB+": true,  "AB-": true,  "O+": true,  "O-": true  },
};

const BloodCompatibilityChart = () => {
  const [hovered, setHovered] = useState(null); // { donor, recipient }

  return (
    <div className="rb-chart-wrap">
      <p className="rb-chart-title">Donor → Recipient</p>

      <div className="rb-chart-grid">
        {/* Top-left corner */}
        <div className="rb-ch-corner" />

        {/* Column headers (recipients) */}
        {BLOOD_TYPES.map(t => (
          <div
            key={t}
            className="rb-ch-col-label"
            style={{ color: hovered?.recipient === t ? '#dc2626' : undefined, transition: 'color 0.15s' }}
          >
            {t}
          </div>
        ))}

        {/* Rows */}
        {BLOOD_TYPES.map((donor, di) => (
          <React.Fragment key={donor}>
            {/* Row label */}
            <div
              className="rb-ch-row-label"
              style={{ color: hovered?.donor === donor ? '#dc2626' : undefined, transition: 'color 0.15s' }}
            >
              {donor}
            </div>

            {/* Cells */}
            {BLOOD_TYPES.map((recipient, ri) => {
              const canDonate = COMPAT[donor][recipient];
              const isSelf = donor === recipient;
              const isHighlighted = hovered && (hovered.donor === donor || hovered.recipient === recipient);
              const isActive = hovered && hovered.donor === donor && hovered.recipient === recipient;

              let cellClass = canDonate
                ? (isSelf ? 'rb-ch-self' : 'rb-ch-yes')
                : 'rb-ch-no';

              const delayMs = (di * 8 + ri) * 18;

              return (
                <div
                  key={recipient}
                  className={`rb-ch-cell ${cellClass}`}
                  style={{
                    '--delay': `${delayMs}ms`,
                    opacity: hovered && !isHighlighted ? 0.35 : 1,
                    transition: 'opacity 0.15s ease, transform 0.18s ease, box-shadow 0.18s ease',
                    outline: isActive ? '2px solid rgba(220,38,38,0.8)' : 'none',
                    outlineOffset: '1px',
                  }}
                  onMouseEnter={() => setHovered({ donor, recipient })}
                  onMouseLeave={() => setHovered(null)}
                  title={`${donor} → ${recipient}: ${canDonate ? 'Compatible ✓' : 'Incompatible ✗'}`}
                >
                  {canDonate ? '✓' : ''}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      {/* Legend */}
      <div className="rb-legend">
        <div className="rb-legend-item">
          <div className="rb-legend-dot" style={{ background: 'rgba(220,38,38,0.4)', border: '1px solid rgba(220,38,38,0.5)' }} />
          Compatible
        </div>
        <div className="rb-legend-item">
          <div className="rb-legend-dot" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }} />
          Incompatible
        </div>
      </div>

      <p className="rb-chart-sub">
        Hover any cell to highlight a donor–recipient pair. <strong>O- is the universal donor.</strong>
      </p>
    </div>
  );
};

export default RescueBloodAuth;