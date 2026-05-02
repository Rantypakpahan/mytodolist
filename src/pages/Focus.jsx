import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

function Focus() {
  const [duration, setDuration] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [taskTitle, setTaskTitle] = useState('Complete Project Presentation');

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      clearInterval(interval);
      saveFocusTime();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const saveFocusTime = async () => {
    // 1. Fetch current minutes
    const { data: profile } = await supabase
      .from('profiles')
      .select('focus_minutes')
      .eq('id', 1)
      .single();

    const currentMinutes = profile?.focus_minutes || 0;
    
    // 2. Add new minutes
    const { error } = await supabase
      .from('profiles')
      .update({ focus_minutes: currentMinutes + duration })
      .eq('id', 1);

    if (!error) {
      alert(`Great job! You've added ${duration} minutes to your focus time.`);
    }
  };

  useEffect(() => {
    const totalTime = duration * 60;
    const currentProgress = ((totalTime - timeLeft) / totalTime) * 880;
    setProgress(currentProgress);
  }, [timeLeft, duration]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(duration * 60);
  };

  const handleDurationChange = (newDuration) => {
    setDuration(newDuration);
    setTimeLeft(newDuration * 60);
    setIsActive(false);
  };

  return (
    <main className="flex-grow flex flex-col items-center justify-start p-6 md:p-12 pb-32 w-full transition-all duration-500">
      <div className="w-full max-w-2xl flex flex-col items-center gap-10">
        <div className="text-center">
          <h1 className="text-3xl md:text-5xl font-bold text-on-surface mb-3 tracking-tight">Focus Session</h1>
          <p className="text-on-surface-variant text-lg">Stay dedicated and complete your task with focused energy.</p>
        </div>

        {/* Duration Selection */}
        <div className="flex gap-3 bg-surface-container rounded-2xl p-1.5 shadow-sm border border-outline-variant">
          {[15, 25, 45, 60].map((m) => (
            <button
              key={m}
              onClick={() => handleDurationChange(m)}
              className={`px-5 py-2 rounded-xl font-label-medium text-label-medium transition-all ${
                duration === m 
                  ? 'bg-primary text-on-primary shadow-md' 
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              {m}m
            </button>
          ))}
        </div>

        {/* Timer Section */}
        <div className="relative w-72 h-72 md:w-96 md:h-96 flex items-center justify-center mb-xl">
          <div className="absolute inset-0 bg-primary-container rounded-[100%] blur-3xl opacity-20 -z-10"></div>
          
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 300 300">
            <circle 
              className="stroke-surface-container-high" 
              cx="150" cy="150" fill="none" r="140" strokeWidth="8" 
            />
            <circle 
              className="stroke-primary transition-all duration-1000 linear" 
              cx="150" cy="150" fill="none" r="140" strokeLinecap="round" strokeWidth="12"
              strokeDasharray="880"
              strokeDashoffset={880 - progress}
            />
          </svg>

          <div className="absolute flex flex-col items-center justify-center">
            <span className="font-bold text-6xl md:text-8xl text-on-surface tracking-tighter" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {formatTime(timeLeft)}
            </span>
            <span className="font-label-medium text-label-medium text-on-surface-variant uppercase tracking-widest mt-sm">Focusing</span>
          </div>
        </div>

        <div className="flex items-center gap-md mb-xl w-full max-w-md justify-center">
          <button 
            onClick={resetTimer}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-container-high active:scale-95 transition-all shadow-sm"
          >
            <span className="material-symbols-outlined">replay</span>
            <span className="font-label-medium text-label-medium">Reset</span>
          </button>
          
          <button 
            onClick={() => setIsActive(!isActive)}
            className={`flex items-center justify-center gap-2 px-10 py-4 rounded-full transition-all shadow-lg active:scale-95 ${
              isActive ? 'bg-secondary text-on-secondary' : 'bg-primary text-on-primary hover:opacity-90'
            }`}
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              {isActive ? 'pause' : 'play_arrow'}
            </span>
            <span className="font-heading text-heading font-bold">{isActive ? 'Pause' : 'Start Session'}</span>
          </button>
        </div>

        <div className="w-full max-w-[450px] bg-surface-container-lowest rounded-2xl p-6 shadow-xl border border-surface-container-high flex flex-col gap-5 relative overflow-hidden mt-4">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-secondary to-primary"></div>
          
          <div className="flex flex-col gap-1">
            <h3 className="font-heading text-heading text-on-surface">Focus Goal</h3>
            <p className="font-label-medium text-on-surface-variant">What are you working on right now?</p>
          </div>
          
          <div className="relative group">
            <input 
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Enter your task title..."
              className="w-full pl-12 pr-4 py-4 border border-outline-variant rounded-xl bg-surface focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all duration-300 font-body text-on-surface"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px] text-primary">target</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3 px-1 mt-1">
            <div className="p-1 rounded-full bg-primary/10">
              <span className="material-symbols-outlined text-[16px] text-primary">info</span>
            </div>
            <p className="font-body text-[12px] text-on-surface-variant leading-tight">
              Giving your task a name helps your brain stay committed to a single goal.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Focus;
