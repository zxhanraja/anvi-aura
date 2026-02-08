
import React, { useState, useEffect } from 'react';
import { addGameScore } from '../services/storageService';
import { Play, Trophy, ArrowLeft, Gamepad2, Target, Check, X } from 'lucide-react';

const BubblePopGame = ({ onComplete, onExit }: { onComplete: (score: number) => void, onExit: () => void }) => {
  const [bubbles, setBubbles] = useState<{ id: number; x: number; y: number; color: string; size: number }[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    const initialBubbles = Array.from({ length: 15 }).map((_, i) => createBubble(i));
    setBubbles(initialBubbles);

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onComplete(score);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []); 

  const createBubble = (id: number) => ({
    id,
    x: Math.random() * 80 + 5, 
    y: Math.random() * 80 + 10, 
    color: ['bg-rose-400', 'bg-violet-400', 'bg-blue-400', 'bg-emerald-400'][Math.floor(Math.random() * 4)],
    size: Math.random() * 30 + 50, // Slightly larger for touch
  });

  const popBubble = (id: number) => {
    setScore(s => s + 10);
    setBubbles(prev => prev.map(b => b.id === id ? createBubble(id) : b));
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[600px] bg-white dark:bg-dark-800 rounded-2xl shadow-xl overflow-hidden border border-slate-200 dark:border-dark-700 select-none">
      <div className="bg-slate-50 dark:bg-dark-900 p-4 flex justify-between items-center border-b border-slate-100 dark:border-dark-700 shrink-0">
        <button onClick={onExit} className="text-slate-600 dark:text-slate-300 font-medium hover:text-slate-900 dark:hover:text-white flex items-center gap-2 text-sm px-2 py-1 rounded-lg active:bg-slate-200 dark:active:bg-dark-700 transition-colors"><ArrowLeft size={16}/> Exit Game</button>
        <div className="flex gap-4 text-sm font-bold font-mono">
           <div className="text-slate-900 dark:text-white">SCORE: {score}</div>
           <div className="text-rose-500">TIME: {timeLeft}s</div>
        </div>
      </div>
      
      {/* Touch-none prevents scrolling while playing */}
      <div className="relative flex-1 bg-slate-50/50 dark:bg-dark-900/50 overflow-hidden cursor-crosshair touch-none">
        {bubbles.map(bubble => (
          <button
            key={bubble.id}
            onMouseDown={() => popBubble(bubble.id)}
            onTouchStart={(e) => { e.preventDefault(); popBubble(bubble.id); }}
            className={`absolute rounded-full ${bubble.color} shadow-lg active:scale-90 transition-transform opacity-90 hover:opacity-100 border-2 border-white/20`}
            style={{
              left: `${bubble.x}%`,
              top: `${bubble.y}%`,
              width: `${bubble.size}px`,
              height: `${bubble.size}px`,
              transition: 'left 3s ease-in-out, top 3s ease-in-out',
            }}
          />
        ))}
      </div>
    </div>
  );
};

const BreathingGame = ({ onComplete, onExit }: { onComplete: (score: number) => void, onExit: () => void }) => {
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [count, setCount] = useState(4);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCount((prev) => {
        if (prev === 1) {
          setPhase((p) => {
            if (p === 'Inhale') return 'Hold';
            if (p === 'Hold') return 'Exhale';
            return 'Inhale';
          });
          return 4;
        }
        return prev - 1;
      });
    }, 1000);
    
    const timeout = setTimeout(() => onComplete(100), 60000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[600px] bg-slate-900 dark:bg-black rounded-2xl shadow-xl overflow-hidden text-white relative select-none">
       <button onClick={onExit} className="absolute top-6 left-6 z-20 flex items-center gap-2 text-white/50 hover:text-white text-sm px-4 py-2 rounded-full bg-black/20 backdrop-blur-sm"><ArrowLeft size={16}/> End Session</button>
       
       <div className="flex-1 flex flex-col items-center justify-center relative p-8">
          <div className={`absolute inset-0 bg-primary-500/20 transition-all duration-[4000ms] ease-in-out ${phase === 'Inhale' ? 'scale-150 opacity-30' : phase === 'Exhale' ? 'scale-50 opacity-10' : 'scale-100 opacity-20'} rounded-full blur-3xl`}></div>
          
          <div 
            className={`w-48 h-48 md:w-64 md:h-64 rounded-full border border-white/10 flex items-center justify-center transition-all duration-[4000ms] ease-in-out mb-12 z-10 backdrop-blur-sm
            ${phase === 'Inhale' ? 'scale-110 bg-primary-500/20 shadow-[0_0_60px_rgba(216,139,119,0.3)]' : phase === 'Exhale' ? 'scale-75 bg-primary-500/5' : 'scale-100 bg-primary-500/10'}
            `}
          >
            <span className="text-6xl font-display font-light">{count}</span>
          </div>
          
          <h3 className="text-2xl font-light tracking-[0.2em] uppercase text-white/90">{phase}</h3>
      </div>
    </div>
  );
};

const ColorMatchGame = ({ onComplete, onExit }: { onComplete: (score: number) => void, onExit: () => void }) => {
  const colors = ['RED', 'BLUE', 'GREEN', 'YELLOW'];
  const cssColors = {
    'RED': 'text-red-500',
    'BLUE': 'text-blue-500',
    'GREEN': 'text-green-500',
    'YELLOW': 'text-yellow-500'
  };

  const [score, setScore] = useState(0);
  const [word, setWord] = useState('');
  const [color, setColor] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);

  const generateRound = () => {
    setWord(colors[Math.floor(Math.random() * colors.length)]);
    setColor(colors[Math.floor(Math.random() * colors.length)]);
  };

  useEffect(() => {
    generateRound();
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onComplete(score);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleChoice = (chosenColor: string) => {
    if (chosenColor === color) {
      setScore(s => s + 10);
    } else {
      setScore(s => Math.max(0, s - 5));
    }
    generateRound();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[600px] bg-white dark:bg-dark-800 rounded-2xl shadow-xl overflow-hidden border border-slate-200 dark:border-dark-700 select-none">
       <div className="bg-amber-50 dark:bg-amber-900/20 p-4 flex justify-between items-center border-b border-amber-100 dark:border-amber-900/30 shrink-0">
        <button onClick={onExit} className="text-amber-900 dark:text-amber-100 font-medium hover:text-amber-700 flex items-center gap-2 text-sm px-2 py-1 rounded-lg active:bg-amber-100 dark:active:bg-amber-900/50 transition-colors"><ArrowLeft size={16}/> Exit</button>
        <div className="flex gap-4 text-sm font-bold font-mono text-amber-900 dark:text-amber-100">
           <div>SCORE: {score}</div>
           <div>TIME: {timeLeft}s</div>
        </div>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-6 touch-none">
         <p className="text-slate-400 mb-4 md:mb-8 text-xs md:text-sm uppercase tracking-widest text-center">Match the COLOR, not the word!</p>
         <div className={`text-6xl md:text-8xl font-black mb-8 md:mb-12 ${cssColors[color as keyof typeof cssColors]} drop-shadow-sm`}>
            {word}
         </div>
         <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            {colors.map(c => (
              <button 
                key={c} 
                onMouseDown={() => handleChoice(c)}
                onTouchStart={(e) => { e.preventDefault(); handleChoice(c); }}
                className="bg-slate-100 dark:bg-dark-700 active:bg-slate-200 dark:active:bg-dark-600 active:scale-95 text-slate-800 dark:text-white font-bold py-6 md:py-8 rounded-2xl transition-all text-lg shadow-sm border border-slate-200 dark:border-dark-600 touch-manipulation"
              >
                {c}
              </button>
            ))}
         </div>
      </div>
    </div>
  )
}

const WhackGame = ({ onComplete, onExit }: { onComplete: (score: number) => void, onExit: () => void }) => {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [activeHole, setActiveHole] = useState<number | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timer);
          onComplete(score);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const moleTimer = setInterval(() => {
      const randomHole = Math.floor(Math.random() * 9);
      setActiveHole(randomHole);
    }, 800);

    return () => {
      clearInterval(timer);
      clearInterval(moleTimer);
    }
  }, [score]);

  const handleHit = () => {
    setScore(s => s + 100);
    // Haptic feedback if available
    if (navigator.vibrate) navigator.vibrate(50);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[600px] bg-slate-800 dark:bg-black rounded-2xl shadow-xl overflow-hidden border border-slate-700 select-none">
       <div className="bg-slate-900 dark:bg-dark-950 p-4 flex justify-between items-center border-b border-slate-700 text-white shrink-0">
        <button onClick={onExit} className="text-slate-400 font-medium hover:text-white flex items-center gap-2 text-sm px-2 py-1 rounded-lg active:bg-slate-800 transition-colors"><ArrowLeft size={16}/> Exit</button>
        <div className="flex gap-4 text-sm font-bold font-mono">
           <div>SCORE: {score}</div>
           <div>TIME: {timeLeft}s</div>
        </div>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-6 touch-none">
        <p className="text-slate-400 mb-6 text-sm">Tap the monsters!</p>
        <div className="grid grid-cols-3 gap-3 md:gap-6 w-full max-w-sm aspect-square">
          {Array.from({length: 9}).map((_, idx) => (
            <div key={idx} className="bg-slate-700 dark:bg-dark-800 rounded-full relative overflow-hidden border-4 border-slate-600 dark:border-dark-700 shadow-inner w-full h-full">
               {activeHole === idx && (
                 <button 
                   onMouseDown={handleHit}
                   onTouchStart={(e) => { e.preventDefault(); handleHit(); }}
                   className="absolute inset-0 flex items-center justify-center animate-in slide-in-from-bottom duration-200 cursor-pointer active:scale-90 transition-transform touch-manipulation"
                 >
                   <span className="text-5xl md:text-6xl filter drop-shadow-lg">👾</span>
                 </button>
               )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const GamingHub: React.FC = () => {
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [lastScore, setLastScore] = useState<number | null>(null);

  const handleGameComplete = (score: number) => {
    if (activeGame) {
      addGameScore(activeGame, score);
      setLastScore(score);
      setActiveGame(null);
      window.scrollTo(0,0);
    }
  };

  const games = [
    { id: 'bubble', name: 'Bubble Pop', icon: '🫧', bg: 'bg-rose-50 dark:bg-rose-900/20', text: 'text-rose-600 dark:text-rose-300', border: 'border-rose-100 dark:border-rose-800', desc: 'Interactive stress relief' },
    { id: 'breathe', name: 'Zen Breath', icon: '🧘‍♀️', bg: 'bg-primary-50 dark:bg-primary-900/20', text: 'text-primary-600 dark:text-primary-300', border: 'border-primary-100 dark:border-primary-800', desc: 'Guided breathing' },
    { id: 'match', name: 'Color Match', icon: '🎨', bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-300', border: 'border-amber-100 dark:border-amber-800', desc: 'Cognitive focus' }, 
    { id: 'whack', name: 'Whack-a-Cramp', icon: '🥊', bg: 'bg-slate-50 dark:bg-dark-800', text: 'text-slate-600 dark:text-slate-300', border: 'border-slate-200 dark:border-dark-700', desc: 'Reflex challenge' },
  ];

  if (activeGame) {
    return (
      <div className="max-w-4xl mx-auto">
         {activeGame === 'bubble' && <BubblePopGame onComplete={handleGameComplete} onExit={() => setActiveGame(null)} />}
         {activeGame === 'breathe' && <BreathingGame onComplete={handleGameComplete} onExit={() => setActiveGame(null)} />}
         {activeGame === 'match' && <ColorMatchGame onComplete={handleGameComplete} onExit={() => setActiveGame(null)} />}
         {activeGame === 'whack' && <WhackGame onComplete={handleGameComplete} onExit={() => setActiveGame(null)} />}
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20 max-w-6xl mx-auto">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-dark-700 pb-6 transition-colors">
        <div>
            <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Comfort Zone</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Curated digital experiences for relaxation.</p>
        </div>
      </div>

      {lastScore !== null && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200 p-4 rounded-xl flex items-center gap-3 text-sm font-medium animate-in slide-in-from-top-2">
          <Trophy size={18}/> 
          <span>Session Complete. Score recorded: {lastScore}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {games.map(game => (
          <button
            key={game.id}
            onClick={() => setActiveGame(game.id)}
            className={`group h-64 rounded-2xl border ${game.border} ${game.bg} p-8 text-left relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 active:scale-[0.98]`}
          >
            <div className="relative z-10 flex flex-col h-full">
              <div className="text-4xl mb-auto bg-white dark:bg-dark-700 w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm">{game.icon}</div>
              <div>
                <h3 className={`text-xl font-bold mb-1 ${game.text}`}>{game.name}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm opacity-80">{game.desc}</p>
              </div>
            </div>
            
            <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
               <div className="w-10 h-10 rounded-full bg-white dark:bg-dark-700 shadow-md flex items-center justify-center text-slate-900 dark:text-white">
                 <Play size={16} className="fill-current ml-0.5" />
               </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default GamingHub;
