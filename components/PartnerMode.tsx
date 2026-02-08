
import React, { useState, useEffect } from 'react';
import { AppData, CyclePhase } from '../types';
import { Lock, Heart, CheckSquare, MessageSquare, Send, Plus, ShieldCheck, Info, ShoppingBag } from 'lucide-react';
import { getPartnerTip } from '../services/geminiService';
import { addPartnerNote, calculateCycleStats } from '../services/storageService';

interface PartnerModeProps {
  data: AppData;
  refreshData?: () => void;
}

const PartnerMode: React.FC<PartnerModeProps> = ({ data, refreshData }) => {
  const [pin, setPin] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [error, setError] = useState('');
  const [partnerTip, setPartnerTip] = useState('Anvi ki health analyze kar raha hoon...');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [checkedItems, setCheckedItems] = useState<string[]>([]);

  const { currentPhase, currentCycleDay } = calculateCycleStats(data);

  useEffect(() => {
    if (isUnlocked) {
        getPartnerTip(currentPhase).then(setPartnerTip);
    }
  }, [isUnlocked, currentPhase]);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === data.settings.partnerPin) {
      setIsUnlocked(true);
      setError('');
    } else {
      setError('Arey access denied! PIN galat hai.');
      setPin('');
    }
  };

  const handleAddNote = () => {
      if (!newNoteText.trim()) return;
      addPartnerNote(newNoteText);
      setNewNoteText('');
      setIsAddingNote(false);
      if(refreshData) refreshData();
  };

  const toggleCheck = (item: string) => {
    if (checkedItems.includes(item)) {
        setCheckedItems(checkedItems.filter(i => i !== item));
    } else {
        setCheckedItems([...checkedItems, item]);
    }
  };

  const phaseRecommendations = {
    [CyclePhase.Menstrual]: ["Heating Pad", "Dark Chocolate", "Warm Herbal Tea", "Pads/Tampons", "Comfort Food"],
    [CyclePhase.Follicular]: ["Fresh Berries", "Yoga Mats", "Light Snacks", "Inspirational Books"],
    [CyclePhase.Ovulation]: ["Date Night Out", "Flowers", "Fresh Salads", "Active Adventure gear"],
    [CyclePhase.Luteal]: ["Magnesium Supplements", "Epsom Salts", "Hydrating Serums", "Cozy Blankets"]
  };

  if (!isUnlocked) {
    return (
      <div className="max-w-md mx-auto mt-20 px-4 animate-in fade-in zoom-in duration-500">
        <div className="bg-white dark:bg-dark-800 rounded-[3rem] p-12 shadow-2xl border border-slate-100 dark:border-white/5 text-center transition-colors">
          <div className="w-20 h-20 bg-slate-900 dark:bg-primary-600 rounded-3xl flex items-center justify-center mx-auto mb-10 shadow-xl rotate-6">
            <Lock className="text-white" size={32} />
          </div>
          
          <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-3">Zeeshan's Entry</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-10 text-sm font-medium tracking-wide">Enter the private PIN to sync with Anvi.</p>
          
          <form onSubmit={handlePinSubmit} className="space-y-8">
            <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full text-center text-5xl tracking-[0.8em] py-4 border-b-2 border-slate-200 dark:border-white/10 focus:border-primary-500 outline-none font-mono text-slate-900 dark:text-white transition-all bg-transparent placeholder:tracking-normal"
                placeholder="••••"
                maxLength={4}
                autoFocus
            />
            {error && <p className="text-rose-500 text-[10px] font-bold uppercase tracking-widest">{error}</p>}
            
            <button type="submit" className="w-full bg-slate-900 dark:bg-primary-600 text-white py-5 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-black dark:hover:bg-primary-500 transition-all shadow-xl flex items-center justify-center gap-3">
              <ShieldCheck size={18} /> Initialize Sync
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-20 animate-in fade-in duration-1000">
       {/* Dashboard Header */}
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 dark:border-white/5 pb-10">
          <div className="flex items-center gap-6">
             <div className="w-16 h-16 rounded-[1.5rem] bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 shadow-inner">
                <Heart size={32} />
             </div>
             <div>
                <h2 className="text-4xl font-display font-bold text-slate-900 dark:text-white">Partner Sync</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1 font-bold text-[10px] uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Connected to Anvi's Biological Aura
                </p>
             </div>
          </div>
          <div className="flex gap-4">
             <div className="glass-premium px-8 py-4 rounded-3xl flex flex-col items-center shadow-lg">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Current Focus</span>
                <span className="text-lg font-bold text-slate-800 dark:text-slate-200">{currentPhase} Phase</span>
             </div>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
         
         {/* INSIGHTS */}
         <div className="lg:col-span-8 space-y-10">
            <div className="bg-white dark:bg-dark-800 p-12 rounded-[3.5rem] border border-slate-100 dark:border-white/5 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-2 h-full bg-primary-500"></div>
                <h3 className="font-bold text-[10px] text-slate-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                   <Info className="text-primary-500" size={16} /> Biological Intelligence
                </h3>
                <p className="text-2xl md:text-3xl text-slate-800 dark:text-slate-100 font-display leading-relaxed italic">
                   "{partnerTip}"
                </p>
                <div className="mt-10 pt-10 border-t border-slate-50 dark:border-white/5 flex items-center gap-6 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                   <span className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-primary-500"></div> Day {currentCycleDay}</span>
                   <span className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-emerald-500"></div> Harmony: Stable</span>
                </div>
            </div>

            {/* Tactical Shopping List */}
            <div className="glass-premium rounded-[3.5rem] p-10 shadow-xl">
               <h3 className="font-bold text-[10px] text-slate-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                   <ShoppingBag className="text-primary-500" size={16} /> Protocol Shopping List
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {phaseRecommendations[currentPhase].map((item, i) => (
                     <div 
                        key={i}
                        onClick={() => toggleCheck(item)}
                        className={`flex items-center gap-4 p-5 rounded-3xl border transition-all cursor-pointer ${
                           checkedItems.includes(item) 
                           ? 'bg-emerald-50 border-emerald-100 opacity-60' 
                           : 'bg-white dark:bg-white/5 border-slate-100 dark:border-white/5 hover:border-primary-200 shadow-sm'
                        }`}
                     >
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                           checkedItems.includes(item) ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200'
                        }`}>
                           {checkedItems.includes(item) && <CheckSquare size={14} />}
                        </div>
                        <span className={`text-sm font-bold ${checkedItems.includes(item) ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-200'}`}>{item}</span>
                     </div>
                  ))}
               </div>
            </div>
         </div>

         {/* MESSAGES */}
         <div className="lg:col-span-4 h-full">
            <div className="bg-white dark:bg-dark-800 rounded-[3.5rem] border border-slate-100 dark:border-white/5 shadow-2xl h-full flex flex-col">
                <div className="p-10 border-b border-slate-50 dark:border-white/5 flex justify-between items-center">
                    <h3 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <MessageSquare className="text-primary-500" size={16} /> Private Board
                    </h3>
                    <button 
                        onClick={() => setIsAddingNote(!isAddingNote)} 
                        className="p-3 bg-slate-50 dark:bg-white/5 rounded-2xl text-primary-500 hover:scale-110 transition-transform"
                    >
                        <Plus size={20} />
                    </button>
                </div>

                <div className="flex-1 p-8 overflow-y-auto max-h-[600px] space-y-6 custom-scrollbar">
                    {isAddingNote && (
                        <div className="bg-slate-50 dark:bg-dark-700 p-6 rounded-[2rem] shadow-xl border border-primary-100 dark:border-primary-500 animate-in slide-in-from-top-4 duration-500">
                            <textarea
                                className="w-full text-sm text-slate-800 dark:text-white placeholder:text-slate-400 bg-transparent border-none focus:ring-0 resize-none p-0 mb-4"
                                placeholder="Write something sweet for Anvi..."
                                rows={4}
                                autoFocus
                                value={newNoteText}
                                onChange={(e) => setNewNoteText(e.target.value)}
                            />
                            <button 
                                onClick={handleAddNote}
                                className="w-full bg-slate-900 dark:bg-primary-600 text-white py-3 rounded-xl text-xs font-bold hover:bg-black dark:hover:bg-primary-500 flex items-center justify-center gap-2 shadow-lg"
                            >
                                Send Message <Send size={12} />
                            </button>
                        </div>
                    )}

                    {data.partnerNotes.map((note) => (
                        <div key={note.id} className="bg-white dark:bg-dark-700 p-6 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-sm relative hover:shadow-md transition-shadow">
                            <p className="text-slate-700 dark:text-slate-200 text-sm font-medium leading-relaxed italic mb-4">"{note.content}"</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest border-t border-slate-50 dark:border-white/5 pt-4">
                                {new Date(note.date).toLocaleDateString()} • {new Date(note.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </p>
                        </div>
                    ))}
                </div>
                
                <div className="p-8 bg-slate-50 dark:bg-dark-900 rounded-b-[3.5rem] border-t border-slate-50 dark:border-white/5">
                    <p className="text-[10px] text-center text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
                        Messages are shared only with Anvi.
                    </p>
                </div>
            </div>
         </div>
       </div>
    </div>
  );
};

export default PartnerMode;
