
import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Coffee, Activity, Zap, Thermometer, Sparkles, Timer, RefreshCw, X, AlertCircle, Wind, Waves } from 'lucide-react';

interface ReliefCenterProps {
    onBack: () => void;
}

const ReliefCenter: React.FC<ReliefCenterProps> = ({ onBack }) => {
    const [activeCategory, setActiveCategory] = useState('immediate');
    const [timerActive, setTimerActive] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0);
    const [isSOS, setIsSOS] = useState(false);
    const timerRef = useRef<number | null>(null);

    const categories = [
        { id: 'immediate', label: 'Rescue', icon: Zap },
        { id: 'movement', label: 'Flow', icon: Activity },
        { id: 'ritual', label: 'Ritual', icon: Coffee },
        { id: 'pressure', label: 'Point', icon: Sparkles },
    ];

    const contentData: any = {
        immediate: [
            { id: 'heat', title: "Thermal Sanctuary", duration: 1200, steps: ["Apply direct heat to pelvic region.", "Relaxes myometrium layers.", "Blocks pain signals."], icon: Thermometer, color: "text-orange-500" },
            { id: 'breathing', title: "Box Breathing", duration: 300, steps: ["Inhale 4s", "Hold 4s", "Exhale 4s", "Hold 4s"], icon: Wind, color: "text-blue-500" }
        ],
        movement: [
            { id: 'cat-cow', title: "Lumbar Release", duration: 180, steps: ["Gentle spine arching.", "Relieves lower back tension.", "Increases pelvic blood flow."], icon: Activity, color: "text-emerald-500" },
            { id: 'childs', title: "Restorative Child's Pose", duration: 300, steps: ["Knees wide, toes together.", "Forehead to ground.", "Focus on belly breaths."], icon: Activity, color: "text-rose-500" }
        ],
        ritual: [
            { id: 'tea', title: "Anti-Cramp Elixir", duration: 600, steps: ["Brew fresh ginger and cinnamon.", "Add honey for anti-inflammatory boost.", "Sip slowly in a quiet space."], icon: Coffee, color: "text-amber-500" },
            { id: 'bath', title: "Epsom Soak", duration: 1200, steps: ["Warm water with 2 cups Epsom salt.", "Add lavender drops for neural calm.", "Soak for at least 20 minutes."], icon: Waves, color: "text-blue-400" }
        ],
        pressure: [
            { id: 'spleen6', title: "Spleen 6 Point", duration: 180, steps: ["Inside leg, 4 fingers above ankle.", "Apply firm circular pressure.", "Hold while breathing deeply."], icon: Sparkles, color: "text-violet-500" },
            { id: 'lowerback', title: "Sacrum Massage", duration: 300, steps: ["Locate the flat bone at spine base.", "Use knuckles for deep massage.", "Releases pelvic nerve tension."], icon: Activity, color: "text-indigo-400" }
        ]
    };

    const startTimer = (seconds: number) => {
        setTimeLeft(seconds);
        setTimerActive(true);
        setIsSOS(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const triggerSOS = () => {
        setIsSOS(true);
        setTimeLeft(60);
        setTimerActive(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    useEffect(() => {
        if (timerActive && timeLeft > 0) {
            timerRef.current = window.setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setTimerActive(false);
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [timerActive, timeLeft]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    return (
        <div className="pb-20 max-w-5xl mx-auto animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 border-b border-slate-200 dark:border-white/5 pb-8">
                <div className="flex items-center gap-6">
                    <button onClick={onBack} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white dark:bg-dark-800 border border-slate-200 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-dark-700 transition shadow-sm">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h2 className="text-4xl font-display font-bold text-slate-900 dark:text-white">Rescue Protocols</h2>
                        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm font-medium uppercase tracking-widest italic">Personalized Relief for Anvi</p>
                    </div>
                </div>
                <button 
                    onClick={triggerSOS}
                    className="bg-rose-600 hover:bg-rose-700 text-white px-8 py-4 rounded-2xl font-bold uppercase tracking-widest text-xs flex items-center gap-3 shadow-xl shadow-rose-900/20 active:scale-95 transition-all"
                >
                    <AlertCircle size={18} /> Panic SOS Mode
                </button>
            </div>

            {/* Functional Timer Overlay */}
            {timerActive && (
                <div className={`mb-12 p-12 glass-premium rounded-[4rem] text-center border shadow-2xl animate-in slide-in-from-top duration-700 ${isSOS ? 'border-rose-500/50 bg-rose-500/5' : 'border-primary-200 dark:border-white/10'}`}>
                    <div className="flex items-center justify-center gap-2 mb-6">
                        <span className={`w-2 h-2 rounded-full animate-ping ${isSOS ? 'bg-rose-500' : 'bg-primary-500'}`}></span>
                        <span className={`text-xs font-bold uppercase tracking-[0.4em] ${isSOS ? 'text-rose-500' : 'text-primary-500'}`}>
                            {isSOS ? 'CRISIS RELIEF IN PROGRESS' : 'PROTOCOL IN SESSION'}
                        </span>
                    </div>
                    
                    <div className="text-[10rem] font-display font-bold text-slate-900 dark:text-white mb-8 tabular-nums tracking-tighter leading-none">
                        {formatTime(timeLeft)}
                    </div>
                    
                    <div className="flex justify-center gap-6">
                        <button onClick={() => setTimerActive(false)} className="p-5 bg-slate-100 dark:bg-white/10 rounded-full text-slate-600 dark:text-slate-300 hover:scale-110 transition shadow-md"><RefreshCw size={24}/></button>
                        <button onClick={() => { setTimerActive(false); setTimeLeft(0); }} className="p-5 bg-slate-900 dark:bg-white/10 rounded-full text-white hover:bg-black dark:hover:bg-rose-600 transition shadow-md"><X size={24}/></button>
                    </div>
                    
                    {isSOS && (
                        <p className="mt-8 text-rose-500 font-bold uppercase tracking-widest animate-pulse text-xs">Aankhein band karo aur Anvi baby, mere saath saans lo.</p>
                    )}
                </div>
            )}

            {/* Categories */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                {categories.map(category => (
                    <button
                        key={category.id}
                        onClick={() => setActiveCategory(category.id)}
                        className={`flex flex-col items-center justify-center gap-4 p-8 rounded-[2.5rem] border transition-all duration-300 ${
                            activeCategory === category.id 
                            ? 'bg-slate-900 dark:bg-primary-600 text-white shadow-2xl scale-105 border-transparent' 
                            : 'bg-white dark:bg-dark-800 border-slate-100 dark:border-white/5 text-slate-500 hover:border-primary-100'
                        }`}
                    >
                        <category.icon size={28} />
                        <span className="font-bold text-[10px] uppercase tracking-[0.2em] text-center">{category.label}</span>
                    </button>
                ))}
            </div>

            {/* Protocol Lists */}
            <div className="grid gap-8">
                {(contentData[activeCategory] || []).map((item: any) => (
                    <div key={item.id} className="glass-premium rounded-[3.5rem] p-10 border border-white/40 dark:border-white/5 shadow-xl hover:shadow-2xl transition-all group">
                        <div className="flex flex-col md:flex-row items-center gap-10">
                            <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center bg-slate-50 dark:bg-dark-900 ${item.color} shadow-inner group-hover:scale-110 transition-transform`}>
                                <item.icon size={40} />
                            </div>
                            <div className="flex-1 text-center md:text-left">
                                <h4 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-3">{item.title}</h4>
                                <div className="flex flex-wrap justify-center md:justify-start gap-4">
                                    {item.steps.map((s: string, i: number) => (
                                        <span key={i} className="px-4 py-2 bg-slate-50 dark:bg-white/5 rounded-full text-xs font-bold text-slate-500 dark:text-slate-400 border border-transparent hover:border-primary-100 transition-colors">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <button 
                                onClick={() => startTimer(item.duration)}
                                className="bg-slate-900 dark:bg-primary-600 text-white px-10 py-5 rounded-[2rem] font-bold uppercase tracking-widest text-xs flex items-center gap-3 hover:scale-105 active:scale-95 transition shadow-xl"
                            >
                                <Timer size={18}/> {item.duration / 60}m Session
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ReliefCenter;
