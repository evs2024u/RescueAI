import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bell,
    BellRing,
    X,
    Check,
    CheckCheck,
    Trash2,
    Droplets,
    Heart,
    Calendar,
    Award,
    ShieldCheck,
    Clock,
    MapPin,
    AlertTriangle,
    Zap,
    ChevronRight,
    Settings,
    Volume2,
    VolumeX
} from 'lucide-react';

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

const NOTIFICATION_CONFIG = {
    blood_request: {
        icon: Heart,
        color: "bg-red-500",
        lightColor: "bg-red-50",
        textColor: "text-red-600",
        borderColor: "border-red-200",
        label: "Emergency Request",
    },
    donation_confirmed: {
        icon: ShieldCheck,
        color: "bg-emerald-500",
        lightColor: "bg-emerald-50",
        textColor: "text-emerald-600",
        borderColor: "border-emerald-200",
        label: "Donation Confirmed",
    },
    appointment_reminder: {
        icon: Clock,
        color: "bg-amber-500",
        lightColor: "bg-amber-50",
        textColor: "text-amber-600",
        borderColor: "border-amber-200",
        label: "Reminder",
    },
    appointment_confirmed: {
        icon: Calendar,
        color: "bg-blue-500",
        lightColor: "bg-blue-50",
        textColor: "text-blue-600",
        borderColor: "border-blue-200",
        label: "Appointment",
    },
    appointment_cancelled: {
        icon: AlertTriangle,
        color: "bg-orange-500",
        lightColor: "bg-orange-50",
        textColor: "text-orange-600",
        borderColor: "border-orange-200",
        label: "Cancelled",
    },
    certificate_ready: {
        icon: Award,
        color: "bg-purple-500",
        lightColor: "bg-purple-50",
        textColor: "text-purple-600",
        borderColor: "border-purple-200",
        label: "Certificate",
    },
    donation_completed: {
        icon: Droplets,
        color: "bg-rose-500",
        lightColor: "bg-rose-50",
        textColor: "text-rose-600",
        borderColor: "border-rose-200",
        label: "Impact Logged",
    },
    system: {
        icon: Zap,
        color: "bg-slate-500",
        lightColor: "bg-slate-50",
        textColor: "text-slate-600",
        borderColor: "border-slate-200",
        label: "System",
    },
    general: {
        icon: Bell,
        color: "bg-indigo-500",
        lightColor: "bg-indigo-50",
        textColor: "text-indigo-600",
        borderColor: "border-indigo-200",
        label: "Update",
    },
};

const NotificationCenter = ({ isOpen, onClose, onUnreadCountChange }) => {
    const token = localStorage.getItem("token");
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState("all");
    const [soundEnabled, setSoundEnabled] = useState(
        localStorage.getItem("notifSound") !== "false"
    );

    const fetchNotifications = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const res = await fetch(`${apiUrl}/api/notifications`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (data.success) {
                setNotifications(data.notifications);
                setUnreadCount(data.unreadCount);
                onUnreadCountChange?.(data.unreadCount);
            }
        } catch (err) {
            console.error("Failed to fetch notifications", err);
        } finally {
            setLoading(false);
        }
    }, [token, onUnreadCountChange]);

    useEffect(() => {
        if (isOpen) {
            fetchNotifications();
        }
    }, [isOpen, fetchNotifications]);

    // Poll for new notifications every 30s
    useEffect(() => {
        if (!token) return;
        const interval = setInterval(async () => {
            try {
                const res = await fetch(`${apiUrl}/api/notifications/unread-count`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (data.success) {
                    setUnreadCount(data.count);
                    onUnreadCountChange?.(data.count);
                }
            } catch (e) { /* silent */ }
        }, 30000);
        return () => clearInterval(interval);
    }, [token, onUnreadCountChange]);

    const markAsRead = async (id) => {
        try {
            await fetch(`${apiUrl}/api/notifications/${id}/read`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` },
            });
            setNotifications((prev) =>
                prev.map((n) => (n._id === id ? { ...n, isRead: true, readAt: new Date() } : n))
            );
            setUnreadCount((c) => Math.max(0, c - 1));
            onUnreadCountChange?.(Math.max(0, unreadCount - 1));
        } catch (err) {
            console.error("Failed to mark as read", err);
        }
    };

    const markAllAsRead = async () => {
        try {
            await fetch(`${apiUrl}/api/notifications/read-all`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` },
            });
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
            setUnreadCount(0);
            onUnreadCountChange?.(0);
        } catch (err) {
            console.error("Failed to mark all as read", err);
        }
    };

    const deleteNotification = async (id) => {
        try {
            await fetch(`${apiUrl}/api/notifications/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            const deleted = notifications.find((n) => n._id === id);
            setNotifications((prev) => prev.filter((n) => n._id !== id));
            if (deleted && !deleted.isRead) {
                setUnreadCount((c) => Math.max(0, c - 1));
                onUnreadCountChange?.(Math.max(0, unreadCount - 1));
            }
        } catch (err) {
            console.error("Failed to delete notification", err);
        }
    };

    const toggleSound = () => {
        const newVal = !soundEnabled;
        setSoundEnabled(newVal);
        localStorage.setItem("notifSound", newVal.toString());
    };

    const formatTime = (dateStr) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "Just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };

    const filteredNotifications = notifications.filter((n) => {
        if (activeFilter === "all") return true;
        if (activeFilter === "unread") return !n.isRead;
        return n.type === activeFilter;
    });

    const filters = [
        { key: "all", label: "All" },
        { key: "unread", label: "Unread", count: unreadCount },
        { key: "blood_request", label: "Emergencies" },
        { key: "appointment_reminder", label: "Reminders" },
        { key: "certificate_ready", label: "Certificates" },
    ];

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/30 backdrop-blur-md z-[130] flex items-start justify-end p-4 lg:p-8"
                onClick={onClose}
            >
                <motion.div
                    initial={{ x: 400, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 400, opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="bg-white rounded-[2.5rem] w-full max-w-lg h-[90vh] overflow-hidden flex flex-col shadow-[0_32px_64px_rgba(0,0,0,0.15)]"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="px-8 py-6 border-b border-slate-100">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center relative">
                                    <Bell size={22} className="text-white" />
                                    {unreadCount > 0 && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                                        >
                                            <span className="text-[9px] font-black text-white">{unreadCount > 99 ? "99+" : unreadCount}</span>
                                        </motion.div>
                                    )}
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900 tracking-tight">Notifications</h2>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={toggleSound}
                                    className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all"
                                    title={soundEnabled ? "Mute" : "Unmute"}
                                >
                                    {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                                </button>
                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllAsRead}
                                        className="px-3 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-all flex items-center gap-1.5"
                                    >
                                        <CheckCheck size={14} /> Read All
                                    </button>
                                )}
                                <button
                                    onClick={onClose}
                                    className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-xl transition-all"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Filter Pills */}
                        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                            {filters.map((f) => (
                                <button
                                    key={f.key}
                                    onClick={() => setActiveFilter(f.key)}
                                    className={`flex-shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeFilter === f.key
                                            ? "bg-slate-900 text-white shadow-lg"
                                            : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                                        }`}
                                >
                                    {f.label}
                                    {f.count > 0 && (
                                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black ${activeFilter === f.key ? "bg-red-500 text-white" : "bg-red-100 text-red-600"
                                            }`}>
                                            {f.count}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Notification List */}
                    <div className="flex-1 overflow-y-auto px-4 py-4 custom-scrollbar">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <div className="w-10 h-10 border-4 border-slate-100 border-t-slate-900 rounded-full animate-spin mb-4"></div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loading Intelligence...</p>
                            </div>
                        ) : filteredNotifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
                                <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-6">
                                    <Bell size={40} className="text-slate-200" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-2 tracking-tight">
                                    {activeFilter === "unread" ? "All Clear" : "No Notifications"}
                                </h3>
                                <p className="text-slate-400 text-sm font-medium">
                                    {activeFilter === "unread"
                                        ? "You've read all your notifications. Great job staying informed!"
                                        : "When something important happens, you'll see it here."}
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <AnimatePresence>
                                    {filteredNotifications.map((notification, index) => {
                                        const config = NOTIFICATION_CONFIG[notification.type] || NOTIFICATION_CONFIG.general;
                                        const IconComponent = config.icon;

                                        return (
                                            <motion.div
                                                key={notification._id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, x: -100, height: 0 }}
                                                transition={{ delay: index * 0.03 }}
                                                className={`group relative p-5 rounded-[1.5rem] border-2 transition-all cursor-pointer ${notification.isRead
                                                        ? "border-transparent bg-white hover:bg-slate-50/50"
                                                        : `${config.lightColor} ${config.borderColor} hover:shadow-lg`
                                                    }`}
                                                onClick={() => !notification.isRead && markAsRead(notification._id)}
                                            >
                                                <div className="flex items-start gap-4">
                                                    {/* Icon */}
                                                    <div className={`w-11 h-11 ${notification.isRead ? 'bg-slate-100' : config.color} rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm`}>
                                                        <IconComponent size={20} className={notification.isRead ? 'text-slate-400' : 'text-white'} />
                                                    </div>

                                                    {/* Content */}
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-start justify-between gap-2 mb-1">
                                                            <div className="flex items-center gap-2">
                                                                <span className={`text-[9px] font-black uppercase tracking-[0.15em] ${notification.isRead ? 'text-slate-400' : config.textColor}`}>
                                                                    {config.label}
                                                                </span>
                                                                {!notification.isRead && (
                                                                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                                                )}
                                                            </div>
                                                            <span className="text-[10px] font-bold text-slate-300 flex-shrink-0 tracking-wide">
                                                                {formatTime(notification.createdAt)}
                                                            </span>
                                                        </div>

                                                        <h4 className={`font-bold text-sm leading-tight mb-1 ${notification.isRead ? 'text-slate-500' : 'text-slate-900'}`}>
                                                            {notification.title || "Notification"}
                                                        </h4>

                                                        <p className={`text-xs leading-relaxed ${notification.isRead ? 'text-slate-400' : 'text-slate-600'} line-clamp-2`}>
                                                            {notification.message}
                                                        </p>

                                                        {/* Extra metadata badges */}
                                                        {(notification.bloodGroup || notification.hospital?.name) && (
                                                            <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                                                                {notification.bloodGroup && (
                                                                    <span className="px-2.5 py-1 bg-red-50 text-red-600 rounded-lg text-[10px] font-black">
                                                                        {notification.bloodGroup}
                                                                    </span>
                                                                )}
                                                                {notification.hospital?.name && (
                                                                    <span className="px-2.5 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold flex items-center gap-1">
                                                                        <MapPin size={10} /> {notification.hospital.name}
                                                                    </span>
                                                                )}
                                                                {notification.urgency === "critical" && (
                                                                    <span className="px-2.5 py-1 bg-red-600 text-white rounded-lg text-[10px] font-black uppercase animate-pulse">
                                                                        Critical
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Actions */}
                                                    <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {!notification.isRead && (
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); markAsRead(notification._id); }}
                                                                className="p-1.5 rounded-lg text-slate-400 hover:bg-emerald-50 hover:text-emerald-500 transition-all"
                                                                title="Mark as read"
                                                            >
                                                                <Check size={14} />
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); deleteNotification(notification._id); }}
                                                            className="p-1.5 rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 transition-all"
                                                            title="Delete"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                        <div className="px-8 py-4 border-t border-slate-100 bg-slate-50/50">
                            <div className="flex items-center justify-between">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    {notifications.length} total • {notifications.filter(n => !n.isRead).length} unread
                                </p>
                                <button
                                    onClick={() => setActiveFilter(activeFilter === "unread" ? "all" : "unread")}
                                    className="text-xs font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors"
                                >
                                    {activeFilter === "unread" ? "Show All" : "Show Unread Only"}
                                    <ChevronRight size={14} />
                                </button>
                            </div>
                        </div>
                    )}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

/**
 * Floating Notification Bell Button
 * Drop-in component for the navbar
 */
export const NotificationBell = ({ onClick, unreadCount = 0 }) => {
    return (
        <button
            onClick={onClick}
            className="relative p-3 rounded-2xl hover:bg-stone-100 transition-all group"
            title="Notifications"
        >
            {unreadCount > 0 ? (
                <BellRing size={22} className="text-red-500 group-hover:text-red-600 animate-bounce" />
            ) : (
                <Bell size={22} className="text-stone-500 group-hover:text-stone-700" />
            )}
            {unreadCount > 0 && (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 bg-red-500 rounded-full flex items-center justify-center px-1 shadow-lg shadow-red-500/30"
                >
                    <span className="text-[9px] font-black text-white leading-none">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                </motion.div>
            )}
        </button>
    );
};

export default NotificationCenter;
