
import React, { useEffect, useState } from 'react';
import { ChevronLeft, RefreshCw, Star, Check, Scroll } from 'lucide-react';
import { Mission, Language } from '../types';
import { TRANSLATIONS } from '../translations';
import { audioService } from '../services/audioService';

interface MissionsProps {
  onBack: () => void;
  stars: number;
  language: Language;
}

const Missions: React.FC<MissionsProps> = ({ onBack, stars, language }) => {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(false);
  const t = TRANSLATIONS[language];

  const handleBack = () => {
      audioService.playClick();
      onBack();
  }

  const fetchContent = async () => {
    audioService.playClick();
    setLoading(true);
    
    // Simulate loading briefly
    await new Promise(resolve => setTimeout(resolve, 300));

    // Hardcoded missions to replace AI generation
    const fallbackMissions: Mission[] = [
      { id: Date.now() + 1, description: language === 'ru' ? "Прыгнуть 50 раз" : (language === 'zh' ? "跳跃50次" : "Jump 50 times"), reward: 50, completed: false },
      { id: Date.now() + 2, description: language === 'ru' ? "Собрать 20 звезд" : (language === 'zh' ? "收集20颗星" : "Collect 20 Stars"), reward: 100, completed: false },
      { id: Date.now() + 3, description: language === 'ru' ? "Напугать птичку" : (language === 'zh' ? "吓跑小鸟" : "Scare a bird"), reward: 75, completed: false },
    ];
    
    setMissions(fallbackMissions);
    setLoading(false);
  };

  useEffect(() => {
    fetchContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(45,55,72,0.4),rgba(2,6,23,1))] pointer-events-none"></div>
      <div className="absolute top-0 w-full h-64 bg-gradient-to-b from-purple-900/20 to-transparent pointer-events-none"></div>
      
      {/* Decorative elements */}
      <div className="absolute -right-20 top-40 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
      
      {/* Header */}
      <div className="p-6 flex items-center justify-between z-10 relative">
        <button 
          onClick={handleBack} 
          className="p-3 bg-slate-800/50 backdrop-blur-md rounded-2xl hover:bg-slate-700 text-white border border-white/10 transition-all active:scale-95"
        >
          <ChevronLeft strokeWidth={3} />
        </button>
        
        <h2 className="text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-400 bubbly-font drop-shadow-sm">
            {t.funTasks}
        </h2>
        
        <button 
            onClick={fetchContent} 
            className="p-3 bg-indigo-600/80 hover:bg-indigo-500 text-white rounded-2xl transition-all shadow-lg shadow-indigo-900/30 border border-indigo-400/30 active:scale-95"
        >
          <RefreshCw size={20} strokeWidth={3} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 z-10 relative">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
             <div className="animate-bounce text-4xl mb-4 drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">🐱</div>
             <p className="font-bold text-sm tracking-wider uppercase">{t.loading}</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-1 mb-2">
                  <Scroll size={18} className="text-gray-400" />
                  <h3 className="text-lg font-black text-gray-200 tracking-wide">{t.todoList}</h3>
              </div>
              
              {missions.map(mission => (
                <div 
                    key={mission.id} 
                    onClick={() => audioService.playCollect()}
                    className="group bg-slate-900/60 backdrop-blur-sm p-4 rounded-2xl flex justify-between items-center shadow-sm border border-white/5 hover:border-amber-500/30 hover:bg-slate-800/80 transition-all cursor-pointer active:scale-[0.98]"
                >
                  <div>
                    <p className="font-bold text-sm text-gray-200 group-hover:text-white transition-colors">{mission.description}</p>
                    <div className="mt-2 flex items-center gap-1.5">
                         <div className="bg-slate-950/50 rounded-full px-2 py-0.5 border border-white/5 flex items-center gap-1">
                            <Star size={10} className="text-yellow-400" fill="currentColor" /> 
                            <span className="text-[10px] font-bold text-yellow-200">+{mission.reward} {t.stars}</span>
                         </div>
                    </div>
                  </div>
                  
                  <div className="w-10 h-10 rounded-full bg-slate-950 border-2 border-slate-700 group-hover:border-green-500 flex items-center justify-center text-transparent group-hover:text-green-400 transition-all shadow-inner">
                      <Check size={20} strokeWidth={4} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Missions;
