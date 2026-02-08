
import React, { useState } from 'react';
import { AppData, Symptom, Mood, Flow } from '../types';
import { ChevronLeft, ChevronRight, Save, X, Calendar as CalIcon } from 'lucide-react';
import { updateLog, calculateCycleStats } from '../services/storageService';

interface CalendarViewProps {
  data: AppData;
  refreshData: () => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ data, refreshData }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isLogOpen, setIsLogOpen] = useState(false);

  // Form state
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [moods, setMoods] = useState<Mood[]>([]);
  const [flow, setFlow] = useState<Flow>(Flow.None);
  const [notes, setNotes] = useState('');

  const cycleStats = calculateCycleStats(data);
  const currentCycleStartDate = new Date(cycleStats.startDate);

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDateClick = (day: number) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(newDate);
    
    const dateStr = newDate.toISOString().split('T')[0];
    const log = data.logs[dateStr];
    if (log) {
      setSymptoms(log.symptoms);
      setMoods(log.moods);
      setFlow(log.flow);
      setNotes(log.notes);
    } else {
      setSymptoms([]);
      setMoods([]);
      setFlow(Flow.None);
      setNotes('');
    }
    setIsLogOpen(true);
  };

  const saveLog = () => {
    const dateStr = selectedDate.toISOString().split('T')[0];
    updateLog(dateStr, {
      symptoms,
      moods,
      flow,
      notes,
      waterIntake: data.logs[dateStr]?.waterIntake || 0,
      medicationsTaken: data.logs[dateStr]?.medicationsTaken || false
    });
    refreshData();
    setIsLogOpen(false);
  };

  const toggleItem = <T,>(item: T, list: T[], setList: (l: T[]) => void) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const renderDays = () => {
    const days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="aspect-square w-full"></div>);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      const dayDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      const dateStr = dayDate.toISOString().split('T')[0];
      const log = data.logs[dateStr];
      
      const diffTime = dayDate.getTime() - currentCycleStartDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      let cycleDay = ((diffDays % data.settings.averageCycleLength) + data.settings.averageCycleLength) % data.settings.averageCycleLength;
      if (cycleDay === 0) cycleDay = data.settings.averageCycleLength;
      if (diffDays >= 0 && diffDays < 1) cycleDay = 1;

      let baseClasses = "w-full aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-medium transition-all duration-200 relative border border-transparent";
      let statusClasses = "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-700 hover:border-slate-200 dark:hover:border-dark-600";

      if (log?.flow && log.flow !== Flow.None) {
         statusClasses = "bg-rose-500 text-white shadow-md shadow-rose-200 dark:shadow-none hover:bg-rose-600";
      } 
      else {
         if (cycleDay >= 1 && cycleDay <= data.settings.averagePeriodLength) {
            statusClasses = "bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-300 border-rose-100 dark:border-rose-800 opacity-70";
         } 
         else if (cycleDay >= data.settings.averageCycleLength - 15 && cycleDay <= data.settings.averageCycleLength - 13) {
            statusClasses = "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-300 border-primary-100 dark:border-primary-800 opacity-70";
         }
      }

      const isSelected = selectedDate.getDate() === i && selectedDate.getMonth() === currentDate.getMonth();
      if (isSelected) {
        statusClasses = "ring-2 ring-slate-900 dark:ring-white bg-white dark:bg-dark-700 z-10";
      }

      days.push(
        <button 
          key={i} 
          onClick={() => handleDateClick(i)}
          className={`${baseClasses} ${statusClasses}`}
        >
          <span>{i}</span>
          {log && (!log.flow || log.flow === Flow.None) && (log.moods.length > 0 || log.symptoms.length > 0) && (
             <div className="w-1 h-1 bg-primary-400 rounded-full mt-1"></div>
          )}
        </button>
      );
    }
    return days;
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="bg-white dark:bg-dark-800 rounded-3xl p-6 md:p-10 shadow-soft border border-slate-100 dark:border-dark-700 transition-colors">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-50 dark:bg-dark-700 rounded-xl text-slate-800 dark:text-slate-200">
                <CalIcon size={24} />
            </div>
            <div>
                <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                    {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Manage your cycle history</p>
            </div>
          </div>
          <div className="flex gap-2">
              <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 dark:hover:bg-dark-700 rounded-lg transition-colors text-slate-600 dark:text-slate-400"><ChevronLeft size={20} /></button>
              <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 dark:hover:bg-dark-700 rounded-lg transition-colors text-slate-600 dark:text-slate-400"><ChevronRight size={20} /></button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2 md:gap-4 text-center mb-4">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
             <span key={d} className="text-xs font-bold text-slate-400 uppercase tracking-widest py-2">{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2 md:gap-4 place-items-center w-full">
          {renderDays()}
        </div>

        {/* Legend */}
        <div className="mt-8 flex flex-wrap gap-6 justify-center text-xs font-medium text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-dark-700 pt-6">
            <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-rose-500"></div> Period</div>
            <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-rose-50 dark:bg-rose-900/50 border border-rose-100 dark:border-rose-800"></div> Predicted</div>
            <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-primary-50 dark:bg-primary-900/50 border border-primary-100 dark:border-primary-800"></div> Fertile</div>
        </div>
      </div>

      {/* Log Modal */}
      {isLogOpen && (
        <div className="fixed inset-0 bg-slate-900/20 dark:bg-black/50 backdrop-blur-sm z-[100] flex items-end md:items-center justify-center md:justify-end p-0 md:p-4" onClick={() => setIsLogOpen(false)}>
          <div 
            className="bg-white dark:bg-dark-900 w-full md:w-[480px] h-[90vh] md:h-full md:rounded-3xl shadow-2xl animate-in slide-in-from-bottom md:slide-in-from-right duration-300 flex flex-col border-l border-slate-100 dark:border-dark-700" 
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-dark-700">
              <div>
                  <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">Daily Log</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
              </div>
              <button onClick={() => setIsLogOpen(false)} className="p-2 hover:bg-slate-50 dark:hover:bg-dark-800 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition">
                  <X size={24} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                
                {/* Flow Section */}
                <section>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Flow Intensity</h4>
                    <div className="grid grid-cols-4 gap-3">
                        {Object.values(Flow).map(f => (
                        <button
                            key={f}
                            onClick={() => setFlow(f)}
                            className={`py-3 rounded-xl text-sm font-medium transition-all ${
                                flow === f 
                                ? 'bg-slate-900 dark:bg-primary-600 text-white shadow-lg' 
                                : 'bg-slate-50 dark:bg-dark-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-dark-700'
                            }`}
                        >
                            {f}
                        </button>
                        ))}
                    </div>
                </section>

                {/* Mood Section */}
                <section>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Mood</h4>
                    <div className="flex flex-wrap gap-2">
                        {Object.values(Mood).map(m => (
                        <button
                            key={m}
                            onClick={() => toggleItem(m, moods, setMoods)}
                            className={`px-4 py-2 rounded-full text-sm border transition-all ${
                                moods.includes(m) 
                                ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-500 text-primary-700 dark:text-primary-300' 
                                : 'bg-white dark:bg-dark-800 border-slate-200 dark:border-dark-600 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                            }`}
                        >
                            {m}
                        </button>
                        ))}
                    </div>
                </section>

                {/* Symptoms Section */}
                <section>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Symptoms</h4>
                    <div className="flex flex-wrap gap-2">
                        {Object.values(Symptom).map(s => (
                        <button
                            key={s}
                            onClick={() => toggleItem(s, symptoms, setSymptoms)}
                            className={`px-4 py-2 rounded-full text-sm border transition-all ${
                                symptoms.includes(s) 
                                ? 'bg-rose-50 dark:bg-rose-900/30 border-rose-500 text-rose-700 dark:text-rose-300' 
                                : 'bg-white dark:bg-dark-800 border-slate-200 dark:border-dark-600 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                            }`}
                        >
                            {s}
                        </button>
                        ))}
                    </div>
                </section>

                {/* Note Section */}
                <section>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Journal</h4>
                    <textarea 
                        className="w-full bg-slate-50 dark:bg-dark-800 border border-slate-100 dark:border-dark-700 rounded-xl p-4 text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all resize-none text-sm leading-relaxed placeholder:text-slate-400"
                        rows={5}
                        placeholder="Any notes about today?"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                    />
                </section>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-100 dark:border-dark-700 bg-white dark:bg-dark-900">
                 <button onClick={saveLog} className="w-full bg-slate-900 dark:bg-primary-600 hover:bg-slate-800 dark:hover:bg-primary-500 text-white py-4 rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2">
                    <Save size={20} /> Save Entry
                 </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;
