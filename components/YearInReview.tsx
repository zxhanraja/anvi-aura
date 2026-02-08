
import React, { useState, useMemo } from 'react';
import { AppData, DailyLog } from '../types';
import { X, ChevronRight, ChevronLeft, Crown, Sparkles, Calendar, Activity, Gamepad2, Heart } from 'lucide-react';

interface YearInReviewProps {
  data: AppData;
  onClose: () => void;
}

const YearInReview: React.FC<YearInReviewProps> = ({ data, onClose }) => {
  const [slideIndex, setSlideIndex] = useState(0);

  // --- Statistics Calculation ---
  const stats = useMemo(() => {
    const logValues = Object.values(data.logs) as DailyLog[];
    const totalTrackedDays = logValues.length;
    
    const moodCounts: Record<string, number> = {};
    logValues.forEach(log => {
      log.moods.forEach(m => {
        moodCounts[m] = (moodCounts[m] || 0) + 1;
      });
    });
    const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Calm';

    const symptomCounts: Record<string, number> = {};
    logValues.forEach(log => {
      log.symptoms.forEach(s => {
        symptomCounts[s] = (symptomCounts[s] || 0) + 1;
      });
    });
    const topSymptom = Object.entries(symptomCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

    const totalGamesPlayed = data.gameScores.length;
    const gameCounts: Record<string, number> = {};
    let maxScore = 0;
    let maxScoreGame = '';

    data.gameScores.forEach(gs => {
      gameCounts[gs.gameId] = (gameCounts[gs.gameId] || 0) + 1;
      if (gs.score > maxScore) {
        maxScore = gs.score;
        maxScoreGame = gs.gameId;
      }
    });
    const favoriteGame = Object.entries(gameCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

    const gameNames: Record<string, string> = {
      bubble: 'Bubble Pop',
      breathe: 'Zen Breathing',
      match: 'Color Match',
      whack: 'Whack-a-Cramp'
    };

    return {
      totalTrackedDays,
      topMood,
      topSymptom,
      totalGamesPlayed,
      favoriteGame: gameNames[favoriteGame] || favoriteGame,
      maxScore,
      maxScoreGame: gameNames[maxScoreGame] || maxScoreGame
    };
  }, [data]);

  // --- Slides Configuration ---
  const slides = [
    {
      bg: 'bg-gradient-to-br from-rose-500 to-pink-600',
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center text-white p-8 animate-in fade-in zoom-in duration-700">
          <Sparkles size={64} className="mb-6 animate-pulse" />
          <h2 className="text-4xl font-display font-bold mb-4">Hi {data.settings.name}!</h2>
          <p className="text-xl opacity-90">Ready to see your wellness journey wrapped up?</p>
        </div>
      )
    },
    {
      bg: 'bg-gradient-to-br from-violet-600 to-indigo-700',
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center text-white p-8">
          <Calendar size={48} className="mb-6 text-violet-200" />
          <h3 className="text-2xl font-bold mb-8 uppercase tracking-widest opacity-80">The Consistency Queen</h3>
          
          <div className="mb-8">
            <span className="text-7xl font-display font-bold block mb-2">{stats.totalTrackedDays}</span>
            <span className="text-xl">Days Tracked</span>
          </div>

          <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm w-full">
             <p className="text-sm opacity-80 mb-1">Average Cycle Length</p>
             <p className="text-3xl font-bold">{data.settings.averageCycleLength} Days</p>
          </div>
        </div>
      )
    },
    {
      bg: 'bg-gradient-to-br from-orange-400 to-rose-500',
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center text-white p-8">
          <Activity size={48} className="mb-6 text-orange-100" />
          <h3 className="text-2xl font-bold mb-6 uppercase tracking-widest opacity-80">Vibe Check</h3>
          
          <div className="space-y-6 w-full">
            <div className="bg-white/20 p-6 rounded-3xl backdrop-blur-md transform -rotate-2">
              <p className="text-sm uppercase font-bold opacity-75 mb-2">Your Top Mood</p>
              <p className="text-4xl font-display font-bold">{stats.topMood}</p>
            </div>

            <div className="bg-white/20 p-6 rounded-3xl backdrop-blur-md transform rotate-2">
              <p className="text-sm uppercase font-bold opacity-75 mb-2">Common Symptom</p>
              <p className="text-3xl font-display font-bold">{stats.topSymptom}</p>
            </div>
          </div>
          <p className="mt-8 italic opacity-80">"You listened to your body."</p>
        </div>
      )
    },
    {
      bg: 'bg-black',
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center text-white p-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-400 via-transparent to-transparent"></div>
          
          <Gamepad2 size={56} className="mb-6 text-green-400 z-10" />
          <h3 className="text-3xl font-bold mb-8 font-display z-10 text-green-400">PLAYER 1</h3>
          
          <div className="grid grid-cols-2 gap-4 w-full z-10">
            <div className="bg-gray-900 border border-gray-700 p-4 rounded-2xl">
              <p className="text-gray-400 text-xs uppercase font-bold">Total Games</p>
              <p className="text-3xl font-bold text-white">{stats.totalGamesPlayed}</p>
            </div>
            <div className="bg-gray-900 border border-gray-700 p-4 rounded-2xl">
              <p className="text-gray-400 text-xs uppercase font-bold">Favorite</p>
              <p className="text-xl font-bold text-white truncate">{stats.favoriteGame}</p>
            </div>
          </div>

          <div className="mt-6 bg-gradient-to-r from-yellow-500 to-amber-600 p-6 rounded-2xl w-full z-10 shadow-xl shadow-yellow-500/20">
             <div className="flex items-center justify-center gap-2 mb-1 text-yellow-100">
               <Crown size={20} />
               <span className="text-xs font-bold uppercase">Highest Score</span>
             </div>
             <p className="text-5xl font-bold">{stats.maxScore}</p>
             <p className="text-sm mt-1 opacity-90">in {stats.maxScoreGame}</p>
          </div>
        </div>
      )
    },
    {
      bg: 'bg-gradient-to-br from-blue-500 to-cyan-400',
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center text-white p-8">
          <Heart size={64} className="mb-6 text-red-200 fill-current animate-pulse-slow" />
          <h2 className="text-4xl font-display font-bold mb-6">You're doing amazing.</h2>
          <p className="text-lg mb-8 opacity-90">
            Every cycle, every mood, every game score—it's all part of your beautiful journey.
          </p>
          <button 
            onClick={onClose}
            className="bg-white text-blue-500 px-8 py-3 rounded-full font-bold text-lg shadow-lg hover:scale-105 transition-transform"
          >
            Back to Dashboard
          </button>
        </div>
      )
    }
  ];

  const nextSlide = () => {
    if (slideIndex < slides.length - 1) setSlideIndex(slideIndex + 1);
    else onClose();
  };

  const prevSlide = () => {
    if (slideIndex > 0) setSlideIndex(slideIndex - 1);
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center">
      {/* Close Button Outside */}
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 z-50 text-white/60 hover:text-white transition-colors"
      >
        <X size={32} />
      </button>

      {/* Mobile Phone Container for Desktop */}
      <div className="w-full h-full md:w-[400px] md:h-[800px] md:max-h-[90vh] bg-black md:rounded-[3rem] overflow-hidden relative shadow-2xl border border-gray-800">
        
        {/* Progress Bar */}
        <div className="absolute top-6 left-4 right-4 flex gap-2 z-20">
          {slides.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${idx <= slideIndex ? 'bg-white' : 'bg-white/30'}`}
            />
          ))}
        </div>

        {/* Slide Content */}
        <div 
          className={`w-full h-full transition-colors duration-700 ease-in-out ${slides[slideIndex].bg}`}
          onClick={nextSlide} 
        >
          {slides[slideIndex].content}
        </div>

        {/* Navigation Controls */}
        <div className="absolute bottom-8 left-0 right-0 flex justify-between px-8 z-20 pointer-events-none">
           <button 
             onClick={(e) => { e.stopPropagation(); prevSlide(); }} 
             className={`pointer-events-auto p-3 rounded-full bg-black/20 hover:bg-black/40 text-white transition ${slideIndex === 0 ? 'opacity-0' : 'opacity-100'}`}
           >
             <ChevronLeft size={24} />
           </button>
           {slideIndex < slides.length - 1 && (
              <button 
                onClick={(e) => { e.stopPropagation(); nextSlide(); }} 
                className="pointer-events-auto p-3 rounded-full bg-black/20 hover:bg-black/40 text-white transition"
              >
                <ChevronRight size={24} />
              </button>
           )}
        </div>
      </div>
    </div>
  );
};

export default YearInReview;
