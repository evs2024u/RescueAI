import React, { useState, useEffect } from "react";
import {
  Droplets, MapPin, AlertCircle, Loader2, Send,
  ChevronLeft, Zap, Shield, Users, Calendar, Clock,
  FileText, CheckCircle, RefreshCcw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

const BloodDonationCampForm = () => {
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // My Camps state
  const [myCamps, setMyCamps] = useState([]);
  const [campsLoading, setCampsLoading] = useState(true);

  const [formData, setFormData] = useState({
    campName: "",
    description: "",
    date: "",
    time: "",
    address: "",
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  // Fetch hospital's own camps
  const fetchMyCamps = async () => {
    setCampsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/camps/my-camps`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await res.json();
      if (data.success) setMyCamps(data.camps);
    } catch (err) {
      console.error("Failed to fetch camps:", err);
    } finally {
      setCampsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyCamps();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { campName, date, time, address } = formData;

    if (!campName || !date || !time || !address) {
      setError("Please fill in all required fields.");
      return;
    }

    if (new Date(date) < new Date()) {
      setError("Camp date must be in the future.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/camps/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(true);
        setFormData({ campName: "", description: "", date: "", time: "", address: "" });
        fetchMyCamps(); // refresh camps list instantly
        setTimeout(() => setSuccess(false), 4000);
      } else {
        setError(data.message || "Failed to create camp.");
      }
    } catch (err) {
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "short", month: "short", day: "numeric", year: "numeric",
    });

  const formatTime = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":");
    const hr = parseInt(h);
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? "PM" : "AM"}`;
  };

  const statusConfig = {
    upcoming:  { color: "#5A7A6B", bg: "rgba(90,122,107,0.12)",  label: "Upcoming"  },
    ongoing:   { color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  label: "Ongoing"   },
    completed: { color: "#475569", bg: "rgba(71,85,105,0.12)",   label: "Completed" },
    cancelled: { color: "#ef4444", bg: "rgba(239,68,68,0.12)",   label: "Cancelled" },
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div style={{ fontFamily: "'IBM Plex Sans', sans-serif" }} className="brf-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        .brf-root { min-height: 100vh; background: #0a0d12; color: #e2e8f0; font-family: 'IBM Plex Sans', sans-serif; position: relative; overflow-x: hidden; }
        .brf-bg-grid { position: fixed; inset: 0; background-image: linear-gradient(rgba(193,64,61,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(193,64,61,0.04) 1px, transparent 1px); background-size: 48px 48px; pointer-events: none; z-index: 0; }
        .brf-glow-red { position: fixed; top: -200px; left: -100px; width: 700px; height: 700px; background: radial-gradient(circle, rgba(193,64,61,0.12) 0%, transparent 70%); pointer-events: none; z-index: 0; animation: glow-pulse 8s ease-in-out infinite; }
        .brf-glow-blue { position: fixed; bottom: -200px; right: -100px; width: 600px; height: 600px; background: radial-gradient(circle, rgba(90,122,107,0.1) 0%, transparent 70%); pointer-events: none; z-index: 0; animation: glow-pulse 10s ease-in-out infinite reverse; }
        @keyframes glow-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.6; transform: scale(1.1); } }
        .brf-page { position: relative; z-index: 10; min-height: 100vh; display: flex; flex-direction: column; }
        .brf-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 40px; border-bottom: 1px solid rgba(193,64,61,0.12); background: rgba(10,13,18,0.8); backdrop-filter: blur(20px); position: sticky; top: 0; z-index: 50; }
        .brf-logo { display: flex; align-items: center; gap: 12px; cursor: pointer; }
        .brf-logo-icon { width: 36px; height: 36px; background: #C1403D; border-radius: 10px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 20px rgba(193,64,61,0.4); flex-shrink: 0; }
        .brf-logo-text { font-family: 'Syne', sans-serif; font-size: 18px; font-weight: 800; color: #f8fafc; letter-spacing: -0.02em; }
        .brf-logo-text span { color: #C1403D; }
        .brf-back-btn { display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); color: #94a3b8; padding: 9px 18px; border-radius: 10px; font-family: 'IBM Plex Sans', sans-serif; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s ease; }
        .brf-back-btn:hover { background: rgba(255,255,255,0.07); color: #e2e8f0; transform: translateX(-2px); }
        .brf-live-badge { display: flex; align-items: center; gap: 8px; padding: 7px 14px; background: rgba(90,122,107,0.08); border: 1px solid rgba(90,122,107,0.2); border-radius: 8px; }
        .brf-live-dot { width: 7px; height: 7px; background: #5A7A6B; border-radius: 50%; position: relative; flex-shrink: 0; }
        .brf-live-dot::before { content: ''; position: absolute; inset: -3px; background: rgba(90,122,107,0.3); border-radius: 50%; animation: live-ping 2s ease-out infinite; }
        @keyframes live-ping { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(2.4); opacity: 0; } }
        .brf-live-text { font-family: 'Syne', sans-serif; font-size: 11px; font-weight: 700; color: #5A7A6B; text-transform: uppercase; letter-spacing: 0.12em; }
        .brf-main { flex: 1; display: grid; grid-template-columns: 1fr 1.1fr; gap: 64px; max-width: 1400px; margin: 0 auto; width: 100%; padding: 60px 40px 0; align-items: start; }
        .brf-info { display: flex; flex-direction: column; gap: 40px; position: sticky; top: 100px; }
        .brf-eyebrow { display: inline-flex; align-items: center; gap: 8px; font-family: 'Syne', sans-serif; font-size: 11px; font-weight: 700; color: #C1403D; text-transform: uppercase; letter-spacing: 0.2em; margin-bottom: 16px; }
        .brf-eyebrow-line { width: 24px; height: 1px; background: #C1403D; display: inline-block; }
        .brf-hero-title { font-family: 'Syne', sans-serif; font-size: clamp(36px, 4vw, 54px); font-weight: 800; color: #f8fafc; line-height: 1.05; letter-spacing: -0.03em; margin-bottom: 20px; }
        .brf-title-accent { color: #C1403D; display: block; }
        .brf-hero-sub { font-size: 15px; color: #64748b; line-height: 1.75; max-width: 420px; }
        .brf-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .brf-stat { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 20px; transition: all 0.2s ease; }
        .brf-stat:hover { background: rgba(255,255,255,0.05); border-color: rgba(193,64,61,0.2); transform: translateY(-2px); }
        .brf-stat-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; margin-bottom: 14px; }
        .brf-stat-val { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800; color: #f1f5f9; line-height: 1; margin-bottom: 5px; letter-spacing: -0.02em; }
        .brf-stat-label { font-size: 11px; font-weight: 500; color: #475569; text-transform: uppercase; letter-spacing: 0.12em; }
        .brf-divider { height: 1px; background: linear-gradient(90deg, rgba(193,64,61,0.3), transparent); }
        .brf-coverage { display: flex; align-items: flex-start; gap: 12px; padding: 16px; background: rgba(193,64,61,0.05); border: 1px solid rgba(193,64,61,0.1); border-radius: 12px; }
        .brf-coverage-icon { flex-shrink: 0; color: #C1403D; margin-top: 1px; }
        .brf-coverage-text { font-size: 13px; color: #64748b; line-height: 1.6; }
        .brf-coverage-text strong { color: #94a3b8; font-weight: 600; }
        .brf-form-wrap { position: relative; }
        .brf-form-card { background: rgba(15,20,30,0.9); border: 1px solid rgba(255,255,255,0.07); border-radius: 24px; padding: 44px; backdrop-filter: blur(40px); box-shadow: 0 0 0 1px rgba(255,255,255,0.03) inset, 0 40px 80px rgba(0,0,0,0.5); position: relative; overflow: hidden; }
        .brf-form-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, #C1403D, rgba(193,64,61,0.1)); }
        .brf-form-header { margin-bottom: 36px; }
        .brf-form-icon-row { display: flex; align-items: center; gap: 14px; margin-bottom: 6px; }
        .brf-form-icon { width: 44px; height: 44px; background: #C1403D; border-radius: 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 24px rgba(193,64,61,0.35); flex-shrink: 0; }
        .brf-form-title { font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800; color: #f8fafc; letter-spacing: -0.02em; }
        .brf-form-sub { font-size: 13px; color: #475569; margin-top: 4px; padding-left: 58px; }
        .brf-field { margin-bottom: 20px; }
        .brf-label { display: block; font-family: 'Syne', sans-serif; font-size: 10px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.18em; margin-bottom: 8px; }
        .brf-input { width: 100%; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 14px 18px; font-family: 'IBM Plex Sans', sans-serif; font-size: 15px; font-weight: 500; color: #e2e8f0; outline: none; transition: all 0.2s ease; }
        .brf-input::placeholder { color: #334155; }
        .brf-input:hover { border-color: rgba(255,255,255,0.13); background: rgba(255,255,255,0.05); }
        .brf-input:focus { border-color: rgba(193,64,61,0.5); background: rgba(193,64,61,0.04); box-shadow: 0 0 0 3px rgba(193,64,61,0.1); }
        .brf-input-icon-wrap { position: relative; }
        .brf-input-leading-icon { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: #C1403D; pointer-events: none; opacity: 0.7; }
        .brf-input-with-icon { padding-left: 48px; }
        .brf-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .brf-msg { display: flex; align-items: flex-start; gap: 10px; padding: 13px 16px; border-radius: 10px; font-size: 13px; font-weight: 500; line-height: 1.5; margin-bottom: 18px; }
        .brf-msg-icon { flex-shrink: 0; margin-top: 1px; }
        .brf-msg-error { background: rgba(220,38,38,0.08); border: 1px solid rgba(220,38,38,0.2); color: #fca5a5; }
        .brf-msg-success { background: rgba(34,197,94,0.08); border: 1px solid rgba(34,197,94,0.2); color: #86efac; }
        .brf-submit { width: 100%; background: #C1403D; color: white; border: none; border-radius: 12px; padding: 17px 24px; font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; transition: all 0.2s ease; box-shadow: 0 4px 24px rgba(193,64,61,0.3); position: relative; overflow: hidden; }
        .brf-submit::before { content: ''; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 60%); pointer-events: none; }
        .brf-submit:hover:not(:disabled) { background: #a63634; box-shadow: 0 6px 32px rgba(193,64,61,0.45); transform: translateY(-1px); }
        .brf-submit:disabled { opacity: 0.45; cursor: not-allowed; transform: none; box-shadow: none; }
        .brf-sep { height: 1px; background: rgba(255,255,255,0.05); margin: 24px 0; }
        .brf-form-footer { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 16px; font-size: 11px; color: #1e293b; text-transform: uppercase; letter-spacing: 0.15em; font-weight: 600; }

        /* ── My Camps ── */
        .mc-wrap { max-width: 1400px; margin: 56px auto 64px; padding: 0 40px; }
        .mc-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
        .mc-title { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800; color: #f1f5f9; }
        .mc-sub { font-size: 12px; color: #475569; margin-top: 3px; }
        .mc-refresh { width: 36px; height: 36px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #475569; transition: all 0.2s; }
        .mc-refresh:hover { color: #C1403D; border-color: rgba(193,64,61,0.3); background: rgba(193,64,61,0.05); }
        .mc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
        .mc-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 18px; padding: 24px; transition: all 0.25s ease; }
        .mc-card:hover { background: rgba(255,255,255,0.05); border-color: rgba(193,64,61,0.2); transform: translateY(-3px); box-shadow: 0 16px 40px rgba(0,0,0,0.3); }
        .mc-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 18px; }
        .mc-card-name { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; color: #f1f5f9; line-height: 1.35; }
        .mc-pill { padding: 4px 11px; border-radius: 20px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; white-space: nowrap; flex-shrink: 0; }
        .mc-rows { display: flex; flex-direction: column; gap: 10px; }
        .mc-row { display: flex; align-items: flex-start; gap: 9px; font-size: 12px; color: #64748b; font-weight: 500; line-height: 1.5; }
        .mc-row-icon { flex-shrink: 0; color: #C1403D; opacity: 0.7; margin-top: 1px; }
        .mc-desc { font-size: 12px; color: #475569; margin-top: 14px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.05); line-height: 1.6; font-style: italic; }
        .mc-empty { text-align: center; padding: 52px 24px; background: rgba(255,255,255,0.02); border: 1px dashed rgba(255,255,255,0.06); border-radius: 18px; }
        .mc-empty-icon { width: 52px; height: 52px; background: rgba(255,255,255,0.03); border-radius: 16px; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; }
        .mc-empty p { font-size: 14px; color: #475569; }
        .mc-loading { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 48px; color: #475569; font-size: 13px; }

        @media (max-width: 1024px) {
          .brf-main { grid-template-columns: 1fr; padding: 40px 24px 0; gap: 40px; }
          .brf-info { position: static; }
          .brf-stats { grid-template-columns: repeat(4,1fr); }
          .mc-wrap { padding: 0 24px; margin-top: 40px; }
        }
        @media (max-width: 640px) {
          .brf-header { padding: 16px 20px; }
          .brf-main { padding: 28px 16px 0; }
          .brf-form-card { padding: 28px 22px; border-radius: 18px; }
          .brf-stats { grid-template-columns: repeat(2,1fr); }
          .brf-row-2 { grid-template-columns: 1fr; }
          .mc-wrap { padding: 0 16px; margin-top: 32px; }
          .mc-grid { grid-template-columns: 1fr; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(1); opacity: 0.4; cursor: pointer; }
        input[type="time"]::-webkit-calendar-picker-indicator { filter: invert(1); opacity: 0.4; cursor: pointer; }
        option { background: #0f141e; color: #e2e8f0; }
      `}</style>

      <div className="brf-bg-grid" />
      <div className="brf-glow-red" />
      <div className="brf-glow-blue" />

      <div className="brf-page">
        {/* Header */}
        <header className="brf-header">
          <button onClick={() => navigate("/")} className="brf-back-btn">
            <ChevronLeft size={15} /> Dashboard
          </button>
          <div className="brf-logo" onClick={() => navigate("/")}>
            <div className="brf-logo-icon"><Droplets size={18} color="white" /></div>
            <span className="brf-logo-text">Rescue<span>AI</span></span>
          </div>
          <div className="brf-live-badge">
            <div className="brf-live-dot" />
            <span className="brf-live-text">Camp Mode</span>
          </div>
        </header>

        {/* ── Form ── */}
        <main className="brf-main">
          <motion.div className="brf-info"
            initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}>
            <div>
              <div className="brf-eyebrow"><span className="brf-eyebrow-line" />Community Initiative</div>
              <h1 className="brf-hero-title">Organise a<span className="brf-title-accent">Donation Camp</span></h1>
              <p className="brf-hero-sub">
                Set up a blood donation camp and instantly notify all available donors within a{" "}
                <strong style={{ color: "#C1403D" }}>5km radius</strong> through email and real-time alerts.
              </p>
            </div>
            <div className="brf-stats">
              {[
                { icon: <Users size={17} color="#C1403D" />, iconBg: "rgba(193,64,61,0.1)", val: "5 km", label: "Alert Radius" },
                { icon: <Send size={17} color="#3b82f6" />, iconBg: "rgba(59,130,246,0.1)", val: "Email", label: "Notification" },
                { icon: <Calendar size={17} color="#f59e0b" />, iconBg: "rgba(245,158,11,0.1)", val: "Instant", label: "Broadcast" },
                { icon: <Shield size={17} color="#22c55e" />, iconBg: "rgba(34,197,94,0.1)", val: "Free", label: "No Cost" },
              ].map((s, i) => (
                <motion.div key={s.label} className="brf-stat"
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.08, duration: 0.4 }}>
                  <div className="brf-stat-icon" style={{ background: s.iconBg }}>{s.icon}</div>
                  <div className="brf-stat-val">{s.val}</div>
                  <div className="brf-stat-label">{s.label}</div>
                </motion.div>
              ))}
            </div>
            <div className="brf-divider" />
            <div className="brf-coverage">
              <MapPin size={16} className="brf-coverage-icon" />
              <p className="brf-coverage-text">
                <strong>Address-based geocoding</strong> pinpoints your camp on the map automatically.
                All available donors within 5km receive an email invite with directions.
              </p>
            </div>
          </motion.div>

          <motion.div className="brf-form-wrap"
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}>
            <div className="brf-form-card">
              <div className="brf-form-header">
                <div className="brf-form-icon-row">
                  <div className="brf-form-icon"><Calendar size={22} color="white" /></div>
                  <div><h2 className="brf-form-title">Camp Details</h2></div>
                </div>
                <p className="brf-form-sub">Fill in the details to create and broadcast your camp</p>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="brf-field">
                  <label className="brf-label">Camp Name *</label>
                  <div className="brf-input-icon-wrap">
                    <FileText size={17} className="brf-input-leading-icon" />
                    <input type="text" placeholder="e.g. City Hospital Annual Blood Drive"
                      value={formData.campName} onChange={(e) => handleChange("campName", e.target.value)}
                      className="brf-input brf-input-with-icon" required />
                  </div>
                </div>

                <div className="brf-field">
                  <label className="brf-label">Description (optional)</label>
                  <textarea placeholder="Any additional details about the camp, refreshments, requirements..."
                    value={formData.description} onChange={(e) => handleChange("description", e.target.value)}
                    className="brf-input" rows={3} style={{ resize: "vertical", minHeight: 90 }} />
                </div>

                <div className="brf-row-2">
                  <div className="brf-field">
                    <label className="brf-label">Date *</label>
                    <div className="brf-input-icon-wrap">
                      <Calendar size={17} className="brf-input-leading-icon" />
                      <input type="date" min={today} value={formData.date}
                        onChange={(e) => handleChange("date", e.target.value)}
                        className="brf-input brf-input-with-icon" required />
                    </div>
                  </div>
                  <div className="brf-field">
                    <label className="brf-label">Time *</label>
                    <div className="brf-input-icon-wrap">
                      <Clock size={17} className="brf-input-leading-icon" />
                      <input type="time" value={formData.time}
                        onChange={(e) => handleChange("time", e.target.value)}
                        className="brf-input brf-input-with-icon" required />
                    </div>
                  </div>
                </div>

                <div className="brf-field">
                  <label className="brf-label">Camp Address *</label>
                  <div className="brf-input-icon-wrap">
                    <MapPin size={17} className="brf-input-leading-icon" />
                    <input type="text" placeholder="e.g. City Hospital, MG Road, Mumbai, Maharashtra"
                      value={formData.address} onChange={(e) => handleChange("address", e.target.value)}
                      className="brf-input brf-input-with-icon" required />
                  </div>
                  <p style={{ color: "#334155", fontSize: 12, marginTop: 6 }}>
                    Be specific — city + landmark helps geocoding accuracy
                  </p>
                </div>

                <div className="brf-sep" />

                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div key="error" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }} className="brf-msg brf-msg-error">
                      <AlertCircle size={16} className="brf-msg-icon" /><span>{error}</span>
                    </motion.div>
                  )}
                  {success && (
                    <motion.div key="success" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }} className="brf-msg brf-msg-success">
                      <CheckCircle size={16} className="brf-msg-icon" />
                      {/* ✅ FIXED: simple message, no donor count */}
                      <span>Camp created successfully!</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button type="submit" className="brf-submit" disabled={loading || success}>
                  {loading ? (
                    <><Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />Creating Camp…</>
                  ) : (
                    <><Zap size={18} />Create Camp & Notify Donors</>
                  )}
                </button>
                <div className="brf-form-footer">
                  <Shield size={12} /> Donors within 5km will be emailed instantly
                </div>
              </form>
            </div>
          </motion.div>
        </main>

        {/* ── My Camps ── */}
        <div className="mc-wrap">
          <div className="mc-header">
            <div>
              <h2 className="mc-title">My Camps</h2>
              <p className="mc-sub">Upcoming and past camps you have organised</p>
            </div>
            <button className="mc-refresh" onClick={fetchMyCamps} title="Refresh">
              <RefreshCcw size={15} />
            </button>
          </div>

          {campsLoading ? (
            <div className="mc-loading">
              <Loader2 size={20} style={{ animation: "spin 1s linear infinite", color: "#C1403D" }} />
              <span>Loading camps…</span>
            </div>
          ) : myCamps.length === 0 ? (
            <div className="mc-empty">
              <div className="mc-empty-icon"><Calendar size={24} style={{ color: "#475569" }} /></div>
              <p>No camps organised yet. Create your first one above!</p>
            </div>
          ) : (
            <div className="mc-grid">
              {myCamps.map((camp, i) => {
                const st = statusConfig[camp.status] || statusConfig.upcoming;
                return (
                  <motion.div key={camp._id} className="mc-card"
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06, duration: 0.35 }}>
                    <div className="mc-card-top">
                      <p className="mc-card-name">{camp.campName}</p>
                      <span className="mc-pill" style={{ background: st.bg, color: st.color }}>
                        {st.label}
                      </span>
                    </div>
                    <div className="mc-rows">
                      <div className="mc-row">
                        <Calendar size={13} className="mc-row-icon" />
                        <span>{formatDate(camp.date)}</span>
                      </div>
                      <div className="mc-row">
                        <Clock size={13} className="mc-row-icon" />
                        <span>{formatTime(camp.time)}</span>
                      </div>
                      <div className="mc-row">
                        <MapPin size={13} className="mc-row-icon" />
                        <span>{camp.location.address}</span>
                      </div>
                    </div>
                    {camp.description && (
                      <p className="mc-desc">{camp.description}</p>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default BloodDonationCampForm;