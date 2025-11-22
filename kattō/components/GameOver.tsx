
import React from 'react';
import { RefreshCw, Home } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../translations';
import { audioService } from '../services/audioService';

interface GameOverProps {
  score: number;
  starsCollected: number;
  onRestart: () => void;
  onHome: () => void;
  language: Language;
}

// Internal Cat Button Component for rectangular buttons with ears
const CatButton = ({ 
    onClick, 
    bgClass, 
    shadowColor, 
    icon: Icon, 
    label, 
    textColor = "text-white" 
}: {
    onClick: () => void;
    bgClass: string;
    shadowColor: string;
    icon: any;
    label: string;
    textColor?: string;
}) => (
  <div className="relative w-full group transition-transform hover:scale-[1.02] active:scale-95 mt-5">
      {/* Ears - Upright tabs style */}
      <div className={`absolute -top-2 left-6 w-6 h-6 rounded-t-xl ${bgClass} z-0`}></div>
      <div className={`absolute -top-2 right-6 w-6 h-6 rounded-t-xl ${bgClass} z-0`}></div>
      
      <button 
          onClick={onClick}
          className={`relative w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 active:translate-y-[4px] active:shadow-none transition-all border-b-4 border-black/20 z-10 ${bgClass} ${textColor}`}
          style={{ boxShadow: `0 4px 0 ${shadowColor}` }}
      >
          {Icon && <Icon strokeWidth={3} size={24} />}
          <span className="drop-shadow-sm uppercase tracking-wider">{label}</span>
      </button>
  </div>
);

const GameOver: React.FC<GameOverProps> = ({ score, starsCollected, onRestart, onHome, language }) => {
  const t = TRANSLATIONS[language];

  const handleRestart = () => {
      audioService.playClick();
      onRestart();
  }

  const handleHome = () => {
      audioService.playClick();
      onHome();
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#2d3436]/90 backdrop-blur-sm p-4 overflow-hidden">
      
      {/* Background Confetti (Monochrome) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(15)].map((_, i) => (
              <div 
                key={i}
                className="absolute w-3 h-3 rounded-sm animate-float"
                style={{
                    top: `${Math.random() * 100}%`,
                    left: `${Math.random() * 100}%`,
                    backgroundColor: ['#ffffff', '#000000', '#b2bec3', '#636e72'][Math.floor(Math.random() * 4)],
                    animationDuration: `${3 + Math.random() * 5}s`,
                    animationDelay: `${Math.random() * 2}s`,
                    transform: `rotate(${Math.random() * 360}deg)`
                }}
              ></div>
          ))}
      </div>

      <div className="w-full max-w-sm relative">
        
        {/* Main Card */}
        <div className="bg-white rounded-[40px] overflow-hidden shadow-2xl relative animate-in zoom-in duration-300 pb-6">
          
          {/* Top Banner - BLACK */}
          <div className="bg-black h-24 w-full flex items-center justify-center mb-0 relative overflow-hidden pt-4">
              <div className="w-20 h-2 bg-white/20 rounded-full absolute top-3"></div>
              <h2 className="text-2xl font-black text-white uppercase tracking-widest z-10">
                {t.goodEffort}
              </h2>
          </div>

          <div className="px-6 text-center relative z-10 -mt-6">
            
            {/* Stats Grid */}
            <div className="flex gap-4 mb-8">
              {/* Score Card - BLACK */}
              <div className="flex-1 bg-black p-2 rounded-3xl shadow-[0_4px_0_rgba(0,0,0,0.3)] relative overflow-hidden group flex flex-col items-center justify-center h-28 border-2 border-gray-800">
                <div className="absolute top-0 left-0 w-full h-1/2 bg-white/10 pointer-events-none"></div>
                <p className="text-white/60 text-[10px] font-black uppercase tracking-wider mb-0">{t.score}</p>
                <p className="text-5xl font-black text-white drop-shadow-md">{score}</p>
              </div>

              {/* Stars Card - DARK GRAY */}
              <div className="flex-1 bg-gray-800 p-2 rounded-3xl shadow-[0_4px_0_rgba(0,0,0,0.3)] relative overflow-hidden flex flex-col items-center justify-center h-28 border-2 border-gray-700">
                <div className="absolute top-0 left-0 w-full h-1/2 bg-white/10 pointer-events-none"></div>
                <p className="text-white/60 text-[10px] font-black uppercase tracking-wider mb-0">{t.stars}</p>
                <p className="text-5xl font-black text-white drop-shadow-md">+{starsCollected}</p>
              </div>
            </div>

            {/* Action Buttons - BLACK & WHITE Theme */}
            <div className="space-y-3">
              <CatButton 
                  onClick={handleRestart}
                  bgClass="bg-black"
                  shadowColor="#333"
                  icon={RefreshCw}
                  label={t.playAgain}
              />
              
              <CatButton 
                  onClick={handleHome}
                  bgClass="bg-gray-300"
                  shadowColor="#b2bec3"
                  icon={Home}
                  label={t.menu}
                  textColor="text-gray-800"
              />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default GameOver;
