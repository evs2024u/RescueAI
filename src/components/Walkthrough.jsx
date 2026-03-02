import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  ChevronLeft,
  X,
  Droplets,
  Heart,
  Bell,
  MapPin,
  Calendar,
  Award,
  Sparkles,
  ShieldCheck,
  Zap,
  Globe
} from 'lucide-react';

const walkthroughSteps = [
  {
    title: "The RescueAI Mission",
    subtitle: "Saving Lives, One Drop at a Time",
    description: "Welcome to a global movement of heroes. RescueAI connects life-saving donors with urgent needs in real-time.",
    icon: Droplets,
    color: "from-red-500 to-rose-600",
    illustration: (
      <div className="relative w-32 h-32 flex items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-red-400/20 rounded-full blur-2xl"
        />
        <Droplets size={64} className="text-white relative z-10" />
      </div>
    ),
  },
  {
    title: "Guardian Network",
    subtitle: "Real-time Emergency Feed",
    description: "View immediate blood requests from nearby hospitals. Your response could be the miracle someone is waiting for.",
    icon: Heart,
    color: "from-rose-500 to-purple-600",
    illustration: (
      <div className="relative w-32 h-32 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 border-2 border-dashed border-white/30 rounded-full"
        />
        <Heart size={64} className="text-white relative z-10" />
      </div>
    ),
  },
  {
    title: "Precision Scheduling",
    subtitle: "Convenience Meets Compassion",
    description: "Book donation slots at elite blood banks or partner hospitals at your preferred time. We'll handle the reminders.",
    icon: Calendar,
    color: "from-emerald-500 to-teal-600",
    illustration: (
      <div className="relative w-32 h-32 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-white/20 rounded-2xl"
        />
        <Calendar size={64} className="text-white relative z-10" />
      </div>
    ),
  },
  {
    title: "Hyper-Local Insight",
    subtitle: "Find the Nearest Lifeline",
    description: "Explore our interactive map to discover verified blood banks and hospitals with real-time stock availability.",
    icon: MapPin,
    color: "from-blue-500 to-indigo-600",
    illustration: (
      <div className="relative w-32 h-32 flex items-center justify-center">
        <MapPin size={64} className="text-white relative z-10" />
        <motion.div
          animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute w-12 h-12 bg-white rounded-full"
        />
      </div>
    ),
  },
  {
    title: "Legacy of Honor",
    subtitle: "Recognition of Excellence",
    description: "Every donation is immortalized with a premium digital certificate. Celebrate your impact and inspire others.",
    icon: Award,
    color: "from-amber-400 to-orange-600",
    illustration: (
      <div className="relative w-32 h-32 flex items-center justify-center">
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          <Award size={64} className="text-white relative z-10" />
        </motion.div>
        <Sparkles className="absolute top-0 right-0 text-white/50 animate-pulse" size={24} />
      </div>
    ),
  },
];

const Walkthrough = ({ isOpen, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleNext = () => {
    if (currentStep < walkthroughSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    setCompleted(true);
    localStorage.setItem("hasSeenWalkthrough", "true");
    setTimeout(() => {
      onComplete();
    }, 500);
  };

  if (!isOpen) return null;

  const step = walkthroughSteps[currentStep];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl z-[100] flex items-center justify-center p-4 lg:p-8"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 40 }}
          className="bg-white rounded-[3rem] max-w-4xl w-full overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.2)] flex flex-col md:flex-row h-[600px]"
        >
          {/* Visual Section */}
          <div className={`md:w-1/2 bg-gradient-to-br ${step.color} p-12 flex flex-col items-center justify-center relative overflow-hidden transition-all duration-700`}>
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
              <Globe size={400} className="absolute -bottom-20 -right-20 text-white" />
            </div>

            <motion.div
              key={currentStep}
              initial={{ x: 50, opacity: 0, scale: 0.8 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              transition={{ type: "spring", damping: 15 }}
              className="z-10"
            >
              {step.illustration}
            </motion.div>

            <motion.div
              className="absolute bottom-12 left-12 right-12 text-white/90"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <ShieldCheck size={20} className="text-white" />
                <span className="text-xs font-black tracking-[0.2em] uppercase">Verified Platform</span>
              </div>
              <p className="text-sm font-medium italic opacity-80">"Joining RescueAI was the best decision I made as a donor."</p>
            </motion.div>
          </div>

          {/* Content Section */}
          <div className="md:w-1/2 bg-white p-12 flex flex-col relative">
            <button
              onClick={handleComplete}
              className="absolute top-8 right-8 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-all"
            >
              <X size={24} />
            </button>

            <div className="flex-1 flex flex-col justify-center">
              <motion.div
                key={`content-${currentStep}`}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="mb-8">
                  <div className="flex gap-1 mb-4">
                    {walkthroughSteps.map((_, i) => (
                      <div
                        key={i}
                        className={`h-1 rounded-full transition-all duration-500 ${i === currentStep ? 'w-12 bg-rose-500' : 'w-4 bg-slate-100'}`}
                      />
                    ))}
                  </div>
                  <h3 className="text-rose-600 font-black text-xs uppercase tracking-[0.3em] mb-3">{step.subtitle}</h3>
                  <h2 className="text-4xl font-bold text-slate-900 leading-tight mb-6">{step.title}</h2>
                  <p className="text-slate-500 text-lg leading-relaxed font-medium">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            </div>

            <div className="flex items-center justify-between mt-8">
              <div className="flex gap-4">
                <button
                  onClick={handlePrev}
                  disabled={currentStep === 0}
                  className="w-14 h-14 rounded-2xl flex items-center justify-center border-2 border-slate-100 text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={28} />
                </button>
                <button
                  onClick={handleNext}
                  className="px-8 h-14 bg-slate-900 text-white font-bold rounded-2xl flex items-center gap-3 shadow-xl hover:bg-slate-800 transition-all group active:scale-95"
                >
                  {currentStep === walkthroughSteps.length - 1 ? (
                    <>Initialize <Zap size={20} className="text-teal-400" /></>
                  ) : (
                    <>Next Step <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" /></>
                  )}
                </button>
              </div>
              <span className="text-slate-300 font-bold tracking-widest text-sm">
                0{currentStep + 1} / 0{walkthroughSteps.length}
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default Walkthrough;
