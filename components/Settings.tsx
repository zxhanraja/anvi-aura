
import React, { useState, useRef } from 'react';
import { AppData } from '../types';
import { updateSettings, uploadAvatar } from '../services/storageService';
import { Save, User, Calendar, Lock, Camera, Loader2, Trash2 } from 'lucide-react';

interface SettingsProps {
  data: AppData;
  refreshData: () => void;
}

const SettingsPage: React.FC<SettingsProps> = ({ data, refreshData }) => {
  const [name, setName] = useState(data.settings.name);
  const [cycleLen, setCycleLen] = useState(data.settings.averageCycleLength.toString());
  const [periodLen, setPeriodLen] = useState(data.settings.averagePeriodLength.toString());
  const [partnerPin, setPartnerPin] = useState(data.settings.partnerPin);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
      updateSettings({
          name,
          averageCycleLength: parseInt(cycleLen) || 28,
          averagePeriodLength: parseInt(periodLen) || 5,
          partnerPin
      });
      refreshData();
      alert('Settings Updated');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          if (file.size > 2 * 1024 * 1024) {
              alert("File is too large. Max 2MB.");
              return;
          }
          
          setIsUploading(true);
          const url = await uploadAvatar(file);
          setIsUploading(false);
          
          if (url) {
              refreshData();
          }
      }
  };

  return (
    <div className="max-w-2xl mx-auto pb-20">
       <div className="mb-8">
          <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Settings</h2>
          <p className="text-slate-500 dark:text-slate-400">Manage your preferences</p>
       </div>

       <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-slate-100 dark:border-dark-700 divide-y divide-slate-100 dark:divide-dark-700 transition-colors">
          
          {/* Profile Section */}
          <div className="p-8">
             <div className="flex items-center gap-6">
                <div className="relative group shrink-0">
                    <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-100 dark:bg-dark-700 flex items-center justify-center text-2xl font-bold text-slate-300 dark:text-slate-500 border-4 border-white dark:border-dark-600 shadow-sm">
                        {data.settings.avatarUrl ? (
                            <img src={data.settings.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            name.charAt(0)
                        )}
                    </div>
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute bottom-0 right-0 bg-slate-800 dark:bg-primary-600 text-white p-2 rounded-full shadow-md hover:bg-black dark:hover:bg-primary-500 transition"
                        disabled={isUploading}
                    >
                        {isUploading ? <Loader2 size={14} className="animate-spin"/> : <Camera size={14} />}
                    </button>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange}/>
                </div>
                <div className="flex-1">
                     <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Display Name</label>
                     <input 
                        type="text" 
                        value={name} 
                        onChange={e => setName(e.target.value)}
                        className="w-full text-xl font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-dark-600 py-1 focus:border-primary-500 focus:outline-none bg-transparent"
                     />
                </div>
             </div>
          </div>

          {/* Cycle Section */}
          <div className="p-8 space-y-6">
             <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"><Calendar size={16} /> Cycle Configuration</h3>
             <div className="grid grid-cols-2 gap-6">
                <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Cycle Length (Days)</label>
                    <input 
                        type="number" 
                        value={cycleLen} 
                        onChange={e => setCycleLen(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-lg p-3 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Period Duration (Days)</label>
                    <input 
                        type="number" 
                        value={periodLen} 
                        onChange={e => setPeriodLen(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-lg p-3 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                </div>
             </div>
          </div>

          {/* Security Section */}
          <div className="p-8 space-y-6">
             <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"><Lock size={16} /> Privacy & Security</h3>
             <div>
                 <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Partner Access PIN</label>
                 <input 
                    type="text" 
                    value={partnerPin} 
                    onChange={e => setPartnerPin(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-lg p-3 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-primary-500 outline-none tracking-widest"
                    maxLength={4}
                 />
                 <p className="text-xs text-slate-400 mt-2">Share this 4-digit code with your partner to allow access to Partner Mode.</p>
             </div>
          </div>

          {/* Action */}
          <div className="p-8 bg-slate-50 dark:bg-dark-900 rounded-b-2xl transition-colors">
             <button 
                onClick={handleSave}
                className="w-full bg-slate-900 dark:bg-primary-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-black dark:hover:bg-primary-500 transition-transform active:scale-[0.99] flex items-center justify-center gap-2"
             >
                <Save size={18} /> Save Changes
             </button>
          </div>
       </div>
    </div>
  );
};

export default SettingsPage;
