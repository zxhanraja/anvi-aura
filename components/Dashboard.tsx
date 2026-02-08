
import React, { useState, useEffect } from 'react';
import { AppData, CyclePhase, Symptom, Mood } from '../types';
import { getDailyFortune, getWellnessTip } from '../services/geminiService';
import { calculateCycleStats, updateLog, toggleDashboardSymptom } from '../services/storageService';
import { Droplet, Sparkles, Calendar, Zap, Wind, Coffee, Activity, Moon, CheckCircle2, Pill, Smile } from 'lucide-react';

interface DashboardProps {
  data: AppData;
  onNavigate: (page: string) => void;
  refreshData: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ data, onNavigate, refreshData }) => {
  const [fortune, setFortune] = useState<string>('Sitara align ho rahe hain...');
  const [tip, setTip] = useState<string>('Wellness ritual taiyaar hai...');
  
  const stats = calculateCycleStats(data);
  const { currentCycleDay, currentPhase, daysUntil } = stats;

  const todayStr = new Date().toISOString().split('T')[0];
  // Sync local state with global data prop
  const localLog = data.logs[todayStr];

  useEffect(() => {
    getDailyFortune(data.settings.name).then(setFortune);
    const symptoms = localLog ? localLog.symptoms : [];
    getWellnessTip(currentPhase, symptoms).then(setTip);
  }, [currentPhase, data.settings.name]);

  const handleAddWater = (e: React.MouseEvent) => {
    e.preventDefault();
    const newCount = Math.min((localLog?.waterIntake || 0) + 1, 12);
    updateLog(todayStr, { waterIntake: newCount });
    refreshData();
  };

  const handleSleepChange = (val: number) => {
    updateLog(todayStr, { sleepHours: val });
    refreshData();
  };

  const toggleMeds = (e: React.MouseEvent) => {
    e.preventDefault();
    const newVal = !(localLog?.medicationsTaken || false);
    updateLog(todayStr, { medicationsTaken: newVal });
    refreshData();
  };

  const handleToggleSymptom = (e: React.MouseEvent, s: Symptom) => {
    e.preventDefault();
    toggleDashboardSymptom(todayStr, s);
    refreshData();
  };

  const handleMoodSelect = (e: React.MouseEvent, m: Mood) => {
    e.preventDefault();
    const currentMoods = localLog?.moods || [];
    const newMoods = currentMoods.includes(m) ? currentMoods.filter(i => i !== m) : [...currentMoods, m];
    updateLog(todayStr, { moods: newMoods });
    refreshData();
  };

  return (
    <div className="space-y-12 pb-24 animate-in fade-in duration-1000">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl md:text-6xl font-display font-bold text-slate-900 dark:text-white leading-tight">
             Bonjour, <span className="text-gradient">{data.settings.name}</span>
          </h1>
          <p className="text-slate-400 dark:text-slate-500 mt-2 font-medium tracking-wide flex items-center gap-2">
            <span className="w-8 h-px bg-primary-300"></span>
            CYCLE DAY: <span className="text-primary-600 dark:text-primary-400 uppercase tracking-widest text-xs font-bold">{currentCycleDay} / {data.settings.averageCycleLength}</span>
          </p>
        </div>
        <div className="glass-premium px-8 py-4 rounded-3xl flex flex-col items-end shadow-sm">
           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Arrival Forecast</span>
           <span className="text-xl font-bold text-slate-800 dark:text-white">{daysUntil} Days</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Hero Card */}
        <div className="lg:col-span-8">
          <div className="glass-premium rounded-[3rem] p-12 relative overflow-hidden group shadow-2xl transition-all border border-white/40 dark:border-white/5">
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary-100 dark:bg-primary-900/10 rounded-full blur-[120px] opacity-60"></div>
            
            <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
              <div className="relative w-64 h-64 shrink-0 flex items-center justify-center">
                 <div className="absolute inset-0 border-[0.5px] border-slate-200 dark:border-white/5 rounded-full animate-breath"></div>
                 <svg className="w-full h-full transform -rotate-90">
                    <circle cx="50%" cy="50%" r="46%" className="stroke-slate-100 dark:stroke-white/5 fill-none" strokeWidth="4" />
                    <circle 
                      cx="50%" cy="50%" r="46%" 
                      className="fill-none transition-all duration-[2000ms] ease-out stroke-primary-600"
                      strokeWidth="6" 
                      strokeDasharray="289"
                      strokeDashoffset={289 - (289 * (currentCycleDay / data.settings.averageCycleLength))}
                      strokeLinecap="round"
                    />
                 </svg>
                 <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Phase</span>
                    <span className="text-2xl font-display font-bold text-slate-900 dark:text-white uppercase tracking-tighter">{currentPhase}</span>
                 </div>
              </div>

              <div className="flex-1 text-center md:text-left space-y-6">
                 <div>
                   <h2 className="text-2xl md:text-3xl font-display text-slate-900 dark:text-white mb-2 italic leading-snug">"{fortune}"</h2>
                   <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-sm font-medium">
                     {tip}
                   </p>
                 </div>
                 <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                    <button 
                       type="button"
                       onClick={() => onNavigate('calendar')}
                       className="bg-slate-900 dark:bg-primary-600 text-white px-8 py-4 rounded-full font-bold text-xs uppercase tracking-widest hover:scale-105 transition active:scale-95 shadow-xl"
                    >
                       Full History
                    </button>
                    <button 
                       type="button"
                       onClick={() => onNavigate('relief')}
                       className="glass-premium text-slate-700 dark:text-slate-200 px-8 py-4 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-white/5 transition"
                    >
                       Rescue Center
                    </button>
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Health Vitals Functional Panel */}
        <div className="lg:col-span-4 flex flex-col gap-8">
           <div className="glass-premium rounded-[2.5rem] p-8 shadow-xl border-white/40 dark:border-white/5">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Moon size={14} className="text-indigo-500"/> Sleep Hours
                 </h3>
                 <span className="text-lg font-bold text-slate-800 dark:text-white">{localLog?.sleepHours || 8}h</span>
              </div>
              <input 
                 type="range" min="4" max="12" step="0.5" 
                 value={localLog?.sleepHours || 8} 
                 onChange={(e) => handleSleepChange(parseFloat(e.target.value))}
                 className="w-full h-2 bg-slate-200 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
           </div>

           <div className="grid grid-cols-1 gap-6">
              <button 
                 type="button"
                 onClick={toggleMeds}
                 className={`flex items-center justify-between p-6 rounded-[2rem] border transition-all ${
                   localLog?.medicationsTaken ? 'bg-emerald-50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-900/30' : 'bg-white dark:bg-white/5 border-slate-100 dark:border-white/5'
                 }`}
              >
                 <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl ${localLog?.medicationsTaken ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-white/5 text-slate-400'}`}>
                       <Pill size={20} />
                    </div>
                    <span className={`text-sm font-bold uppercase tracking-widest ${localLog?.medicationsTaken ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'}`}>
                       Medications
                    </span>
                 </div>
                 {localLog?.medicationsTaken && <CheckCircle2 className="text-emerald-500" size={20}/>}
              </button>

              <button 
                 type="button"
                 onClick={handleAddWater}
                 className="flex items-center justify-between p-6 rounded-[2rem] bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100/30 dark:border-blue-900/20 group transition-all"
              >
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-500 text-white rounded-2xl group-active:scale-90 transition-transform shadow-lg shadow-blue-500/20">
                       <Droplet size={20} />
                    </div>
                    <div>
                       <span className="text-sm font-bold text-blue-700 dark:text-blue-400 block tracking-widest">{localLog?.waterIntake || 0}/8 Cups</span>
                       <span className="text-[10px] text-blue-400 font-bold uppercase">Water Intake</span>
                    </div>
                 </div>
              </button>
           </div>
        </div>

        {/* Mood Log Section */}
        <div className="lg:col-span-12">
            <div className="glass-premium rounded-[3rem] p-10 shadow-xl border-white/40 dark:border-white/5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2">
                 <Smile size={14} className="text-yellow-500"/> Daily Mood Check
              </h3>
              <div className="flex flex-wrap gap-4">
                 {Object.values(Mood).map(m => (
                   <button 
                    key={m}
                    type="button"
                    onClick={(e) => handleMoodSelect(e, m)}
                    className={`px-6 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest border transition-all ${
                        localLog?.moods?.includes(m)
                        ? 'bg-yellow-100 border-yellow-300 text-yellow-700 scale-105 shadow-sm'
                        : 'bg-white dark:bg-white/5 text-slate-400 border-slate-100 dark:border-white/10 hover:border-yellow-200'
                    }`}
                   >
                     {m}
                   </button>
                 ))}
              </div>
            </div>
        </div>

        {/* Quick Symptoms Log */}
        <div className="lg:col-span-12">
           <div className="glass-premium rounded-[3rem] p-10 shadow-xl border-white/40 dark:border-white/5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2">
                 <Zap size={14} className="text-primary-500"/> Functional Symptoms
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
                 {[
                   { id: Symptom.Cramps, label: 'Cramps', icon: Zap },
                   { id: Symptom.Fatigue, label: 'Fatigue', icon: Wind },
                   { id: Symptom.Bloating, label: 'Bloating', icon: Droplet },
                   { id: Symptom.Headache, label: 'Headache', icon: Activity },
                   { id: Symptom.Acne, label: 'Skin Flare', icon: Sparkles },
                   { id: Symptom.Cravings, label: 'Cravings', icon: Coffee },
                   { id: Symptom.BreastTenderness, label: 'Tension', icon: Wind }
                 ].map(s => (
                   <button 
                    key={s.id}
                    type="button"
                    onClick={(e) => handleToggleSymptom(e, s.id)}
                    className={`flex flex-col items-center gap-3 p-6 rounded-[2.5rem] border transition-all ${
                      localLog?.symptoms?.includes(s.id) 
                      ? 'bg-primary-600 text-white border-primary-600 shadow-lg scale-105' 
                      : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400 border-slate-100 dark:border-white/10 hover:border-primary-100'
                    }`}
                   >
                     <s.icon size={24} />
                     <span className="text-[10px] font-bold uppercase tracking-widest text-center">{s.label}</span>
                   </button>
                 ))}
              </div>
           </div>
        </div>

        {/* Action Grid */}
        <div className="lg:col-span-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
           <ActionCard 
              icon={<Calendar className="text-rose-500"/>} 
              title="Full Insights" 
              desc="Comprehensive history"
              onClick={() => onNavigate('calendar')}
           />
           <ActionCard 
              icon={<Coffee className="text-emerald-500"/>} 
              title="Rescue Protocols" 
              desc="Relief timers & yoga"
              onClick={() => onNavigate('relief')}
           />
        </div>
      </div>
    </div>
  );
};

const ActionCard = ({ icon, title, desc, onClick }: { icon: any, title: string, desc: string, onClick: any }) => (
  <div onClick={onClick} className="glass-premium p-10 rounded-[2.5rem] hover:-translate-y-2 transition-all duration-500 cursor-pointer border-white/40 dark:border-white/5 group shadow-lg text-center flex flex-col items-center">
    <div className="mb-6 p-5 bg-slate-50 dark:bg-white/5 rounded-3xl w-fit group-hover:bg-primary-600 group-hover:text-white transition-all shadow-sm">
       {React.cloneElement(icon as React.ReactElement, { size: 28, className: 'group-hover:text-white transition-colors' })}
    </div>
    <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{title}</h4>
    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">{desc}</p>
  </div>
);

export default Dashboard;
