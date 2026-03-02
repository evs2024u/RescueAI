import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  MapPin,
  Droplets,
  Check,
  ChevronLeft,
  ChevronRight,
  Hospital,
  User,
  X,
  Sparkles,
  ShieldCheck,
  Zap,
  Navigation,
  Star
} from 'lucide-react';

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

const AppointmentScheduler = ({ isOpen, onClose }) => {
  const token = localStorage.getItem("token");
  const userLat = localStorage.getItem("userLat");
  const userLng = localStorage.getItem("userLng");
  const userBloodGroup = localStorage.getItem("bloodGroup");
  const userName = localStorage.getItem("userName") || "Valued Donor";

  const [step, setStep] = useState(1);
  const [mode, setMode] = useState('bloodBank'); // 'bloodBank' or 'hospital'
  const [bloodBanks, setBloodBanks] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [selectedBank, setSelectedBank] = useState(null);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [appointment, setAppointment] = useState(null);

  useEffect(() => {
    if (isOpen && userLat && userLng) {
      if (mode === 'bloodBank') fetchBloodBanks();
      else fetchHospitals();
    }
  }, [isOpen, userLat, userLng, mode]);

  useEffect(() => {
    if ((selectedBank || selectedHospital) && selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedBank, selectedHospital, selectedDate]);

  const fetchBloodBanks = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${apiUrl}/api/appointments/nearest-blood-banks?lat=${userLat}&lng=${userLng}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      if (data.success) {
        setBloodBanks(data.bloodBanks);
        setHospitals([]);
      }
    } catch (err) {
      console.error("Failed to fetch blood banks", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHospitals = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${apiUrl}/api/appointments/nearest-hospitals?lat=${userLat}&lng=${userLng}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      if (data.success) {
        setHospitals(data.hospitals);
        setBloodBanks([]);
      }
    } catch (err) {
      console.error("Failed to fetch hospitals", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableSlots = async () => {
    setLoading(true);
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const targetId = selectedBank?._id || selectedHospital?._id;
      const res = await fetch(
        `${apiUrl}/api/appointments/available-slots?${selectedBank ? 'bloodBankId' : 'hospitalId'}=${targetId}&date=${dateStr}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      if (data.success) setAvailableSlots(data.slots);
    } catch (err) {
      console.error("Failed to fetch slots", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async () => {
    if ((!selectedBank && !selectedHospital) || !selectedDate || !selectedTime) return;

    setLoading(true);
    try {
      const body = {
        bloodGroup: userBloodGroup,
        scheduledDate: selectedDate.toISOString(),
        scheduledTime: selectedTime,
      };
      if (selectedBank) body.bloodBankId = selectedBank._id;
      if (selectedHospital) body.hospitalId = selectedHospital._id;

      const res = await fetch(`${apiUrl}/api/appointments/schedule`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        setAppointment(data.appointment);
        setSuccess(true);
      }
    } catch (err) {
      console.error("Failed to schedule", err);
    } finally {
      setLoading(false);
    }
  };

  const getNext7Days = () => {
    const days = [];
    for (let i = 1; i <= 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      if (date.getDay() !== 0) days.push(date);
    }
    return days;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[110] flex items-center justify-center p-4 lg:p-8"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 40 }}
          className="bg-white rounded-[3rem] max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Custom Header */}
          <div className="bg-gradient-to-r from-red-600 to-red-800 px-10 py-8 flex items-center justify-between text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-1">
                <Calendar className="text-white/80" size={18} />
                <span className="text-[10px] font-black tracking-widest uppercase opacity-80">Scheduling Protocol</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight">Register Donation</h2>
            </div>
            <button
              onClick={onClose}
              className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all relative z-10"
            >
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
            {success ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-12"
              >
                <div className="w-24 h-24 bg-emerald-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 relative">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 bg-emerald-500/10 rounded-full blur-xl"
                  />
                  <ShieldCheck className="text-emerald-500 relative z-10" size={48} />
                </div>
                <h3 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Heroism Confirmed</h3>
                <p className="text-slate-500 font-medium mb-10 max-w-sm mx-auto">
                  Your appointment is successfully logged. We've sent a digital verification to your email.
                </p>
                <div className="bg-slate-50 rounded-[2rem] p-8 text-left border-2 border-slate-100 shadow-inner">
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Scheduled Date</p>
                      <p className="font-bold text-slate-900">{appointment && new Date(appointment.scheduledDate).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Arrival Time</p>
                      <p className="font-bold text-slate-900">{appointment?.scheduledTime}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Location Site</p>
                      <p className="font-bold text-slate-900">{selectedBank?.name || selectedHospital?.name}</p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="mt-10 w-full py-5 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-xl active:scale-95"
                >
                  Return to Dashboard
                </button>
              </motion.div>
            ) : (
              <>
                {/* Step Progress Bar */}
                <div className="flex items-center justify-between mb-12 relative">
                  <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-100 -translate-y-1/2 z-0"></div>
                  {[1, 2, 3].map((s) => (
                    <div key={s} className="relative z-10 flex flex-col items-center">
                      <motion.div
                        animate={step >= s ? { scale: [1, 1.1, 1] } : {}}
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-lg ${step >= s ? 'bg-red-600 text-white' : 'bg-white border-2 border-slate-100 text-slate-300'
                          }`}
                      >
                        {step > s ? <Check size={22} strokeWidth={3} /> : <span className="font-black">{s}</span>}
                      </motion.div>
                    </div>
                  ))}
                  <div className="absolute top-1/2 left-0 h-1 bg-red-600 transition-all duration-700 -translate-y-1/2 z-0" style={{ width: `${(step - 1) * 50}%` }}></div>
                </div>

                {step === 1 && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                      <div>
                        <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Select Site</h3>
                        <p className="text-slate-400 text-sm font-medium">Choose your preferred donation center</p>
                      </div>
                      <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                        <button
                          onClick={() => { setMode('bloodBank'); setSelectedHospital(null); }}
                          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'bloodBank' ? 'bg-white shadow-xl text-red-600' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                          <Droplets size={14} /> Banks
                        </button>
                        <button
                          onClick={() => { setMode('hospital'); setSelectedBank(null); }}
                          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'hospital' ? 'bg-white shadow-xl text-red-600' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                          <Hospital size={14} /> Hospitals
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                      {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                          <div className="w-12 h-12 border-4 border-slate-100 border-t-red-600 rounded-full animate-spin mb-4"></div>
                          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Scanning Nearest Facilities...</p>
                        </div>
                      ) : (mode === 'bloodBank' ? bloodBanks : hospitals).length > 0 ? (
                        (mode === 'bloodBank' ? bloodBanks : hospitals).map((item) => (
                          <button
                            key={item._id}
                            onClick={() => mode === 'bloodBank' ? setSelectedBank(item) : setSelectedHospital(item)}
                            className={`w-full p-6 rounded-[2rem] border-2 text-left transition-all group ${(selectedBank?._id === item._id || selectedHospital?._id === item._id)
                                ? 'border-red-600 bg-red-50/30 ring-4 ring-red-600/5'
                                : 'border-slate-100 hover:border-red-300 hover:bg-slate-50/50'
                              }`}
                          >
                            <div className="flex items-center gap-5">
                              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all ${(selectedBank?._id === item._id || selectedHospital?._id === item._id) ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-100 text-slate-400 group-hover:bg-red-100 group-hover:text-red-600'
                                }`}>
                                {mode === 'bloodBank' ? <Droplets size={28} /> : <Hospital size={28} />}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-black text-slate-800 tracking-tight">{item.name}</h4>
                                  {item.isVerified !== false && <ShieldCheck size={14} className="text-red-500" />}
                                </div>
                                <p className="text-sm text-slate-500 font-medium flex items-center gap-1.5">
                                  <MapPin size={14} className="text-slate-400" />
                                  {item.address || item.location?.address}
                                </p>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                {(selectedBank?._id === item._id || selectedHospital?._id === item._id) && (
                                  <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center shadow-lg">
                                    <Check className="text-white" size={18} strokeWidth={3} />
                                  </div>
                                )}
                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                  {item.distance ? `${(item.distance / 1000).toFixed(1)}km` : 'Nearby'}
                                </span>
                              </div>
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                          <MapPin className="text-slate-200 mx-auto mb-4" size={48} />
                          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">No Facilities in Range</p>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => setStep(2)}
                      disabled={!selectedBank && !selectedHospital}
                      className="w-full mt-10 py-5 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 shadow-2xl transition-all disabled:opacity-20 disabled:cursor-not-allowed active:scale-95 flex items-center justify-center gap-3"
                    >
                      Continue to Schedule <ChevronRight size={20} />
                    </button>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <div className="mb-8">
                      <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Temporal Choice</h3>
                      <p className="text-slate-400 text-sm font-medium">Select your arrival window</p>
                    </div>

                    <div className="mb-10">
                      <div className="flex items-center gap-2 mb-4">
                        <Calendar size={16} className="text-red-500" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Available Calendar</span>
                      </div>
                      <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                        {getNext7Days().map((date) => (
                          <button
                            key={date.toISOString()}
                            onClick={() => setSelectedDate(date)}
                            className={`flex flex-col items-center justify-center min-w-[100px] h-[120px] rounded-[2rem] border-2 transition-all p-4 ${selectedDate?.toDateString() === date.toDateString()
                                ? 'border-red-600 bg-red-50/50 ring-4 ring-red-600/5'
                                : 'border-slate-100 hover:border-red-200 bg-white'
                              }`}
                          >
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                              {date.toLocaleDateString('en-US', { weekday: 'short' })}
                            </span>
                            <span className="text-3xl font-black text-slate-900">{date.getDate()}</span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">{date.toLocaleDateString('en-US', { month: 'short' })}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {selectedDate && (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="flex items-center gap-2 mb-4">
                          <Clock size={16} className="text-red-500" />
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Time Windows</span>
                        </div>
                        {loading ? (
                          <div className="flex items-center gap-3 py-6">
                            <div className="w-5 h-5 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">Refreshing Slots...</span>
                          </div>
                        ) : availableSlots.length > 0 ? (
                          <div className="grid grid-cols-3 md:grid-cols-4 gap-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                            {availableSlots.map((slot) => (
                              <button
                                key={slot.time}
                                onClick={() => setSelectedTime(slot.time)}
                                className={`py-4 rounded-2xl border-2 text-sm font-black tracking-tight transition-all ${selectedTime === slot.time
                                    ? 'border-red-600 bg-slate-900 text-white shadow-xl'
                                    : 'border-slate-100 hover:border-red-300 text-slate-600 bg-white shadow-sm'
                                  }`}
                              >
                                {slot.time}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="p-8 text-center bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">No Windows Available</p>
                          </div>
                        )}
                      </motion.div>
                    )}

                    <div className="flex gap-4 mt-12">
                      <button
                        onClick={() => setStep(1)}
                        className="w-16 h-16 rounded-2xl flex items-center justify-center border-2 border-slate-100 text-slate-400 hover:bg-slate-50 transition-all"
                      >
                        <ChevronLeft size={28} />
                      </button>
                      <button
                        onClick={() => setStep(3)}
                        disabled={!selectedDate || !selectedTime}
                        className="flex-1 h-16 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 shadow-xl transition-all disabled:opacity-20 active:scale-95 flex items-center justify-center gap-3"
                      >
                        Review Logistics <ChevronRight size={20} />
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <div className="mb-8">
                      <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Final Verification</h3>
                      <p className="text-slate-400 text-sm font-medium">Review your life-saving appointment</p>
                    </div>

                    <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl mb-8">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-16 -mt-16"></div>

                      <div className="space-y-8 relative z-10">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20">
                            <User size={24} className="text-white/60" />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Impact Origin</p>
                            <p className="text-lg font-bold">{userName}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20">
                              <Droplets size={24} className="text-red-400" />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Legacy Type</p>
                              <p className="text-lg font-bold">{userBloodGroup}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20">
                              <Zap size={24} className="text-teal-400" />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Status</p>
                              <p className="text-lg font-bold uppercase tracking-tighter">Verified</p>
                            </div>
                          </div>
                        </div>

                        <div className="h-px bg-white/10 w-full"></div>

                        <div className="space-y-6">
                          <div className="flex items-start gap-4">
                            <MapPin size={20} className="text-white/40 mt-1" />
                            <div>
                              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Destination Facility</p>
                              <p className="text-lg font-bold leading-tight mb-1">{selectedBank?.name || selectedHospital?.name}</p>
                              <p className="text-xs text-white/60 font-medium">{selectedBank?.address || selectedHospital?.location?.address}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-8">
                            <div className="flex items-center gap-4">
                              <Calendar size={20} className="text-white/40" />
                              <div>
                                <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Date</p>
                                <p className="font-bold">{selectedDate && formatDate(selectedDate)}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <Clock size={20} className="text-white/40" />
                              <div>
                                <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Time</p>
                                <p className="font-bold">{selectedTime}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="absolute -bottom-10 -left-10 opacity-10 pointer-events-none">
                        <Droplets size={200} className="text-white" />
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <button
                        onClick={() => setStep(2)}
                        className="w-16 h-16 rounded-2xl flex items-center justify-center border-2 border-slate-100 text-slate-400 hover:bg-slate-50 transition-all"
                      >
                        <ChevronLeft size={28} />
                      </button>
                      <button
                        onClick={handleSchedule}
                        disabled={loading}
                        className="flex-1 h-16 bg-red-600 text-white font-black rounded-2xl hover:bg-red-700 shadow-xl shadow-red-600/20 transition-all active:scale-95 flex items-center justify-center gap-3"
                      >
                        {loading ? (
                          <>Loging Impact... <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div></>
                        ) : (
                          <>Authorize Appointment <Zap size={20} /></>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AppointmentScheduler;
