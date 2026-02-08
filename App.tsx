
import React, { useState, useEffect, useCallback } from 'react';
import { getLocalAppData, syncWithCloud, updateSettings } from './services/storageService';
import { AppData } from './types';
import Dashboard from './components/Dashboard';
import CalendarView from './components/CalendarView';
import GamingHub from './components/GamingHub';
import SettingsPage from './components/Settings';
import ReliefCenter from './components/ReliefCenter';
import ChatBot from './components/ChatBot';
import { 
  LayoutGrid, 
  Calendar, 
  Gamepad2, 
  Menu, 
  Settings,
  Search,
  Loader2,
  Coffee,
  User,
  X,
  Sparkles,
  Sun,
  Moon,
  ShieldCheck
} from 'lucide-react';

const App: React.FC = () => {
  const [data, setData] = useState<AppData>(getLocalAppData());
  const [currentPage, setCurrentPage] = useState('home');
  const [showWelcome, setShowWelcome] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showFullAvatar, setShowFullAvatar] = useState(false);

  useEffect(() => {
    const init = async () => {
      const cloudData = await syncWithCloud();
      setData(cloudData);
      setShowWelcome(!cloudData.settings.welcomeSeen);
      setIsLoading(false);
    };
    init();
  }, []);

  useEffect(() => {
    if (data.settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [data.settings.theme]);

  const refreshData = useCallback(() => {
    setData(getLocalAppData());
  }, []);

  const toggleTheme = () => {
    const newTheme = data.settings.theme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: newTheme });
    setData(prev => ({ ...prev, settings: { ...prev.settings, theme: newTheme } }));
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const Sidebar = () => (
    <div className="h-full flex flex-col bg-aura-dark text-white py-10 px-6 border-r border-white/5 overflow-y-auto no-scrollbar">
      <div className="flex items-center gap-4 mb-14">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-500 to-rose-700 flex items-center justify-center shadow-lg shadow-primary-900/20">
           <Sparkles className="text-white" size={20} />
        </div>
        <span className="font-display font-bold text-2xl tracking-tight text-white">Aura</span>
      </div>

      <nav className="flex-1 space-y-2">
        {[
          { id: 'home', label: 'Space', icon: LayoutGrid },
          { id: 'calendar', label: 'Insights', icon: Calendar },
          { id: 'games', label: 'Comfort', icon: Gamepad2 },
          { id: 'relief', label: 'Rescue', icon: Coffee },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavigate(item.id)}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300
              ${currentPage === item.id 
                ? 'bg-primary-600 text-white shadow-xl shadow-primary-900/40' 
                : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
          >
            <item.icon size={20} className={currentPage === item.id ? 'text-white' : 'text-slate-600'} />
            <span className="text-sm font-bold tracking-wide uppercase">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-10 pt-10 border-t border-white/5 space-y-4">
        <button 
            type="button"
            onClick={() => handleNavigate('settings')}
            className={`w-full flex items-center gap-4 px-5 py-3 rounded-2xl transition-all ${currentPage === 'settings' ? 'text-white bg-white/5' : 'text-slate-500 hover:text-white'}`}
        >
          <Settings size={18}/>
          <span className="text-xs font-bold uppercase">Preferences</span>
        </button>
        
        <div className="p-4 bg-white/5 rounded-3xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border border-white/10 overflow-hidden shrink-0">
             {data.settings.avatarUrl ? (
                <img src={data.settings.avatarUrl} alt="Identity" className="w-full h-full object-cover" />
             ) : (
                <div className="w-full h-full flex items-center justify-center font-bold text-primary-400">{data.settings.name.charAt(0)}</div>
             )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold truncate">{data.settings.name}</p>
            <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold uppercase">
               <ShieldCheck size={10}/> Private Aura
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
      return (
          <div className="h-screen w-screen flex flex-col items-center justify-center bg-aura-dark">
              <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-6" />
              <p className="text-primary-200/50 text-xs font-bold uppercase tracking-widest animate-pulse">Initializing Private Aura...</p>
          </div>
      )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-aura-dark font-sans text-slate-900 dark:text-white transition-colors duration-500">
      
      <div className="hidden lg:block w-72 h-full shrink-0 z-20">
        <Sidebar />
      </div>

      <div className={`lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-md transition-opacity duration-500 ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsMobileMenuOpen(false)}>
        <div className={`w-72 h-full transition-transform duration-500 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`} onClick={e => e.stopPropagation()}>
          <Sidebar />
        </div>
      </div>

      <div className="flex-1 h-full flex flex-col overflow-hidden relative w-full">
        
        <header className="bg-white/50 dark:bg-aura-dark/50 backdrop-blur-xl border-b border-slate-100 dark:border-white/5 px-8 py-5 flex justify-between items-center shrink-0 z-30 transition-all">
          <div className="flex items-center gap-6">
             <button type="button" onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 text-slate-500 dark:text-slate-400 hover:bg-white/10 rounded-xl">
               <Menu size={20} />
             </button>
             <div className="hidden md:flex items-center gap-3 text-slate-400 bg-slate-100/50 dark:bg-white/5 px-4 py-2 rounded-2xl w-80 border border-transparent focus-within:border-primary-100 dark:focus-within:border-white/10 transition-all">
               <Search size={16} />
               <input type="text" placeholder="Search my history..." className="bg-transparent outline-none text-sm w-full font-medium" />
             </div>
          </div>
          
          <div className="flex items-center gap-6">
             <button type="button" onClick={toggleTheme} className="p-2.5 rounded-full text-slate-400 hover:text-primary-500 transition-colors">
               {data.settings.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
             </button>
             
             <div className="relative">
                 <div 
                    className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-white/5 cursor-pointer overflow-hidden border border-white/10 hover:scale-105 transition-all" 
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                 >
                    {data.settings.avatarUrl ? (
                        <img src={data.settings.avatarUrl} alt="Identity" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-sm font-bold text-primary-500">{data.settings.name.charAt(0)}</div>
                    )}
                 </div>

                 {showProfileMenu && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)}></div>
                        <div className="absolute right-0 top-14 w-56 glass-premium rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-300">
                            <button 
                                type="button"
                                onClick={() => { setShowFullAvatar(true); setShowProfileMenu(false); }}
                                className="w-full text-left px-5 py-4 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-primary-50 dark:hover:bg-white/5 flex items-center gap-3 transition-colors"
                            >
                                <User size={16} className="text-slate-400" /> View Identity
                            </button>
                        </div>
                    </>
                 )}
             </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-6 md:px-12 py-10 custom-scrollbar">
          <div className="max-w-7xl mx-auto w-full">
            {currentPage === 'home' && <Dashboard data={data} onNavigate={handleNavigate} refreshData={refreshData} />}
            {currentPage === 'calendar' && <CalendarView data={data} refreshData={refreshData} />}
            {currentPage === 'games' && <GamingHub />}
            {currentPage === 'settings' && <SettingsPage data={data} refreshData={refreshData} />}
            {currentPage === 'relief' && <ReliefCenter onBack={() => handleNavigate('home')} />}
          </div>
        </main>
        
        <ChatBot />
      </div>

      {showFullAvatar && (
        <div className="fixed inset-0 z-[80] bg-aura-dark/95 backdrop-blur-2xl flex items-center justify-center p-6 animate-in fade-in duration-500" onClick={() => setShowFullAvatar(false)}>
            <button className="absolute top-8 right-8 text-white/40 hover:text-white transition-colors bg-white/5 p-3 rounded-full">
                <X size={28} />
            </button>
            <div className="relative w-full max-w-lg aspect-square rounded-[3.5rem] overflow-hidden shadow-2xl border-2 border-white/5 animate-in zoom-in-95 duration-500">
                {data.settings.avatarUrl ? (
                    <img src={data.settings.avatarUrl} alt="Identity" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10rem] font-display font-bold text-primary-900 bg-primary-100">
                        {data.settings.name.charAt(0)}
                    </div>
                )}
            </div>
        </div>
      )}

      {showWelcome && (
        <div className="fixed inset-0 z-[60] bg-aura-dark/80 backdrop-blur-xl flex items-center justify-center p-6">
          <div className="glass-premium p-12 rounded-[3.5rem] shadow-2xl max-w-lg w-full text-center animate-in zoom-in duration-500 border border-white/5">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-rose-700 rounded-3xl flex items-center justify-center mx-auto mb-8 rotate-12 shadow-2xl shadow-primary-500/20">
               <Sparkles className="text-white" size={36} />
            </div>
            <h1 className="text-4xl font-display font-bold text-slate-900 dark:text-white mb-4">Welcome, {data.settings.name}</h1>
            <p className="text-slate-500 dark:text-slate-400 mb-10 leading-relaxed font-medium">
              Your elite private wellness sanctum is ready. Designed specifically for Anvi's biological harmony.
            </p>
            <button 
              type="button"
              onClick={() => {
                setShowWelcome(false);
                updateSettings({ welcomeSeen: true });
                refreshData();
              }}
              className="w-full bg-slate-900 dark:bg-primary-600 text-white py-5 rounded-2xl font-bold uppercase tracking-widest text-sm hover:bg-black dark:hover:bg-primary-500 transition-all shadow-xl active:scale-95"
            >
              Initialize My Aura
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
