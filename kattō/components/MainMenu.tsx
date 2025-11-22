
import React, { useState, useEffect } from 'react';
import { Play, ShoppingBag, Map, Settings, Trophy, Star, CloudSun, Snowflake, CloudRain, Sun } from 'lucide-react';
import { PlayerState, Language, Season } from '../types';
import { SKINS } from '../constants';
import { TRANSLATIONS } from '../translations';
import { audioService } from '../services/audioService';

interface MainMenuProps {
  onStart: () => void;
  onOpenShop: () => void;
  onOpenMissions: () => void;
  onOpenSettings: () => void;
  playerState: PlayerState;
  language: Language;
  season: Season;
  onToggleSeason: () => void;
}

// Internal reusable component for consistent Cat Paw buttons
const CatPawButton = ({ 
  onClick, 
  baseColor, 
  icon: Icon, 
  label, 
  size = 'small', 
  children 
}: { 
  onClick: () => void; 
  baseColor: string; 
  icon: any; 
  label: string; 
  size?: 'large' | 'small';
  children?: React.ReactNode;
}) => {
  const isLarge = size === 'large';
  
  const sizeClasses = isLarge ? 'w-28 h-28' : 'w-16 h-16';
  const toeSizeClasses = isLarge ? 'w-10 h-10' : 'w-6 h-6';
  const toeCenterSizeClasses = isLarge ? 'w-14 h-14' : 'w-8 h-8';
  const iconSize = isLarge ? 40 : 20;
  const labelClasses = isLarge ? 'text-3xl tracking-wide' : 'text-[10px] uppercase tracking-wider hidden'; 

  return (
    <div className={`relative group ${sizeClasses}`}>
      {/* Toe Beans (Decoration) */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-[110%] flex justify-between px-1 pointer-events-none z-0">
         <div 
            className={`rounded-full ${toeSizeClasses} shadow-sm transform translate-y-3 group-hover:translate-y-1 transition-transform duration-300 border-2 border-white/10`}
            style={{ backgroundColor: baseColor }}
         ></div>
         <div 
            className={`rounded-full ${toeCenterSizeClasses} shadow-sm transform translate-y-0 group-hover:-translate-y-2 transition-transform duration-300 border-2 border-white/10`}
            style={{ backgroundColor: baseColor }}
         ></div>
         <div 
            className={`rounded-full ${toeSizeClasses} shadow-sm transform translate-y-3 group-hover:translate-y-1 transition-transform duration-300 border-2 border-white/10`}
            style={{ backgroundColor: baseColor }}
         ></div>
      </div>

      {/* Main Pad */}
      <button 
        onClick={onClick}
        className={`relative z-10 ${sizeClasses} 
          rounded-full active:shadow-none active:translate-y-[6px] 
          transition-all flex flex-col items-center justify-center gap-1 border-4 border-white/20 overflow-visible`}
        style={{ 
            backgroundColor: baseColor,
            boxShadow: '0 6px 0 rgba(0,0,0,0.4)'
        }}
      >
        {/* Gradient Overlay for depth */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/20 to-black/10 pointer-events-none"></div>

        <div className="relative z-10 flex flex-col items-center gap-1">
            <Icon size={iconSize} className="text-white drop-shadow-sm" strokeWidth={isLarge ? 4 : 3} />
            <span className={`text-white font-black bubbly-font drop-shadow-md ${labelClasses}`}>{label}</span>
        </div>
        
        {/* Shine effect */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-1/3 h-2 bg-white/20 rounded-full blur-sm pointer-events-none"></div>
        
        {children}
      </button>
    </div>
  );
};

const MainMenu: React.FC<MainMenuProps> = ({ onStart, onOpenShop, onOpenMissions, onOpenSettings, playerState, language, season, onToggleSeason }) => {
  const t = TRANSLATIONS[language];
  const [clickCount, setClickCount] = useState(0);
  const [isShattered, setIsShattered] = useState(false);
  const [particles, setParticles] = useState<{x: number, y: number, c: string, r: number}[]>([]);
  
  // Find active skin details - Default to Classic (SKINS[0]) if not found
  const activeSkin = SKINS.find(s => s.id === playerState.equippedSkin) || SKINS[0];
  
  // Mouse Animation State
  const [mousePhase, setMousePhase] = useState<'hidden' | 'running_in' | 'stopped' | 'running_out'>('hidden');

  useEffect(() => {
    const runSequence = () => {
        const delay = Math.random() * 20000 + 50000; 
        
        const timeout = setTimeout(() => {
             setMousePhase('running_in');
             setTimeout(() => {
                 setMousePhase('stopped');
                 setTimeout(() => {
                     setMousePhase('running_out');
                     setTimeout(() => {
                         setMousePhase('hidden');
                         runSequence(); 
                     }, 500);
                 }, 1500);
             }, 2000); 
        }, delay);
        return timeout;
    };

    const timer = runSequence();
    return () => clearTimeout(timer);
  }, []);

  const handleClick = (action: () => void) => {
      audioService.playClick();
      action();
  };

  const handleCatClick = () => {
      if (isShattered) return;

      audioService.playSkinSound(activeSkin.id);
      const newCount = clickCount + 1;
      setClickCount(newCount);

      if (newCount >= 20) {
          audioService.playGameOver(); 
          setIsShattered(true);
          
          const newParticles = Array.from({length: 12}).map(() => ({
              x: (Math.random() - 0.5) * 500,
              y: (Math.random() - 0.5) * 500 + 200,
              c: ['#fdcb6e', '#e17055', '#636e72', '#dfe6e9', '#a29bfe'][Math.floor(Math.random() * 5)],
              r: Math.random() * 720 - 360
          }));
          setParticles(newParticles);

          setTimeout(() => {
              setIsShattered(false);
              setClickCount(0);
              setParticles([]); 
              audioService.playJump(); 
          }, 5000);
      }
  };

  const isCatLooking = mousePhase !== 'hidden' && !isShattered;

  const getSeasonIcon = () => {
      switch(season) {
          case 'SUMMER': return <Sun size={20} />;
          case 'WINTER': return <Snowflake size={20} />;
          case 'AUTUMN': return <CloudRain size={20} />;
          case 'SPRING': return <CloudSun size={20} />;
      }
  }

  const getSeasonColor = () => {
      switch(season) {
          case 'SUMMER': return 'bg-yellow-400 text-orange-700';
          case 'WINTER': return 'bg-cyan-200 text-cyan-800';
          case 'AUTUMN': return 'bg-orange-400 text-red-900';
          case 'SPRING': return 'bg-green-300 text-green-900';
      }
  }

  const getTitleStyle = () => {
      switch(season) {
          case 'WINTER': return 'text-winter';
          case 'SPRING': return 'text-spring';
          case 'SUMMER': return 'text-summer';
          case 'AUTUMN': return 'text-autumn';
          default: return 'text-white';
      }
  }

  return (
    <div className="flex flex-col justify-between h-full w-full bg-[#2c3e50] relative overflow-hidden">
      
      {/* --- Background Layers --- */}
      <div className={`absolute inset-0 transition-colors duration-1000 z-0 
        ${season === 'WINTER' ? 'bg-gradient-to-b from-[#2c3e50] to-[#34495e]' : ''}
        ${season === 'SPRING' ? 'bg-gradient-to-b from-[#00b894] to-[#55efc4]' : ''}
        ${season === 'SUMMER' ? 'bg-gradient-to-b from-[#f1c40f] to-[#f39c12]' : ''}
        ${season === 'AUTUMN' ? 'bg-gradient-to-b from-[#d35400] to-[#e17055]' : ''}
      `}></div>
      
      {/* Giant Moon/Sun based on Season */}
      <div className={`absolute top-[-80px] right-[-60px] w-80 h-80 rounded-full shadow-[0_0_120px_rgba(255,255,255,0.2)] opacity-100 z-0 animate-float-delayed transition-all duration-1000
          ${season === 'WINTER' ? 'bg-blue-50 shadow-[0_0_120px_cyan]' : ''}
          ${season === 'SPRING' ? 'bg-pink-100 shadow-[0_0_120px_pink]' : ''}
          ${season === 'SUMMER' ? 'bg-yellow-200 shadow-[0_0_150px_orange]' : ''}
          ${season === 'AUTUMN' ? 'bg-orange-100 shadow-[0_0_120px_brown]' : ''}
      `}></div>
      
      {/* Seasonal Floating Particles (Menu Only) */}
      {[...Array(8)].map((_, i) => (
        <div 
            key={i}
            className="absolute animate-pulse-slow pointer-events-none"
            style={{
                top: `${Math.random() * 40}%`,
                left: `${Math.random() * 100}%`,
                fontSize: `${Math.random() * 20 + 10}px`,
                animationDelay: `${Math.random() * 2}s`,
                color: season === 'WINTER' ? '#fff' : (season === 'SPRING' ? '#fab1a0' : (season === 'SUMMER' ? '#ffeaa7' : '#d35400'))
            }}
        >
            {season === 'WINTER' ? '❄' : (season === 'SPRING' ? '🌸' : (season === 'SUMMER' ? '✨' : '🍂'))}
        </div>
      ))}

      {/* --- Content --- */}
      <div className="z-10 w-full h-full flex flex-col items-center px-6 pt-4 pb-6 relative justify-between">
        
        {/* Settings Button */}
        <button 
            onClick={() => handleClick(onOpenSettings)}
            className="absolute top-6 right-6 p-3 bg-white/10 backdrop-blur-md rounded-2xl text-white hover:bg-white/20 hover:rotate-90 transition-all shadow-sm border border-white/10 z-50"
        >
            <Settings size={24} />
        </button>

        {/* Season Toggle */}
        <button 
            onClick={onToggleSeason}
            className={`absolute top-6 left-6 p-3 rounded-2xl transition-all shadow-lg border-2 border-white/20 z-50 ${getSeasonColor()}`}
        >
            {getSeasonIcon()}
        </button>

        {/* Dynamic Seasonal Title Section */}
        <div className="w-full flex flex-col items-center mt-6 relative z-10 mb-[-5px]">
            <div className="flex items-center justify-center gap-4">
                <h1 className={`text-8xl font-black bubbly-font transform -rotate-3 relative transition-colors duration-500 ${getTitleStyle()}`}>
                  Kat
                </h1>
                <h1 className={`text-8xl font-black bubbly-font transform rotate-3 relative transition-colors duration-500 ${getTitleStyle()}`}>
                  tō
                  {/* Decor elements based on season */}
                  {season === 'WINTER' && <div className="absolute -top-2 -right-4 text-4xl animate-pulse">❄️</div>}
                  {season === 'SPRING' && <div className="absolute -top-2 -right-4 text-4xl animate-bounce">🌸</div>}
                  {season === 'SUMMER' && <div className="absolute -top-2 -right-4 text-4xl animate-spin-slow">☀️</div>}
                  {season === 'AUTUMN' && <div className="absolute -top-2 -right-4 text-4xl animate-float">🍁</div>}
                </h1>
            </div>
        </div>

        {/* CSS Cat Hero Character - SYNCHRONIZED WITH GAMECANVAS */}
        <div 
            className={`relative w-48 h-48 cursor-pointer transition-transform ${isShattered ? '' : (clickCount > 15 ? 'animate-shake' : 'animate-float')} ${clickCount > 0 && !isShattered ? 'active:scale-95' : ''}`} 
            onClick={handleCatClick}
        >
            {/* Particles Explosion */}
            {particles.map((p, i) => (
                <div 
                    key={i}
                    className={`absolute left-1/2 top-1/2 w-6 h-6 rounded-full transition-all duration-1000 ease-out z-0 pointer-events-none`}
                    style={{
                        backgroundColor: p.c,
                        transform: isShattered 
                            ? `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg) scale(0.5)` 
                            : `translate(0px, 0px) scale(0)`,
                        opacity: isShattered ? 0 : 1
                    }}
                ></div>
            ))}

            {/* Body */}
            <div 
                className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-28 rounded-[40px] shadow-2xl z-10 transition-all duration-700 cubic-bezier(0.6, -0.28, 0.735, 0.045) ${isShattered ? 'translate-y-[400px] rotate-[-45deg] translate-x-10 opacity-0' : ''}`}
                style={{ backgroundColor: activeSkin.color }}
            ></div>
            {/* Belly Patch */}
            <div 
                className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-20 bg-black/10 rounded-t-full rounded-b-[30px] z-10 transition-all duration-700 cubic-bezier(0.6, -0.28, 0.735, 0.045) ${isShattered ? 'translate-y-[400px] rotate-[-45deg] translate-x-10 opacity-0' : ''}`}
            ></div>
            
            {/* Head */}
            <div 
                className={`absolute bottom-14 left-1/2 -translate-x-1/2 w-36 h-32 rounded-[45px] shadow-lg z-20 relative transition-all duration-700 cubic-bezier(0.175, 0.885, 0.32, 1.275) ${isShattered ? 'translate-y-[300px] rotate-[140deg] -translate-x-20 opacity-0' : ''}`}
                style={{ backgroundColor: activeSkin.color, color: activeSkin.glowColor }}
            >
                {/* Ears */}
                <div className={`absolute -top-4 left-2 w-12 h-12 rounded-lg transform rotate-[-15deg] z-0 transition-all duration-700 ease-out ${isShattered ? 'translate-y-[-150px] translate-x-[-100px] rotate-[-90deg]' : ''}`} style={{ backgroundColor: activeSkin.color }}></div>
                <div className={`absolute -top-4 right-2 w-12 h-12 rounded-lg transform rotate-[15deg] z-0 transition-all duration-700 ease-out ${isShattered ? 'translate-y-[-150px] translate-x-[100px] rotate-[90deg]' : ''}`} style={{ backgroundColor: activeSkin.color }}></div>
                
                {/* Whiskers - PROMINENTLY DISPLAYED */}
                <div className="absolute top-16 -left-6 w-12 h-12 flex flex-col justify-center gap-2 opacity-80 pointer-events-none z-30">
                     <div className="w-10 h-1 bg-white/60 rounded-full transform rotate-6 origin-right shadow-sm"></div>
                     <div className="w-10 h-1 bg-white/60 rounded-full transform -rotate-6 origin-right translate-x-1 shadow-sm"></div>
                </div>
                <div className="absolute top-16 -right-6 w-12 h-12 flex flex-col justify-center gap-2 opacity-80 items-end pointer-events-none z-30">
                     <div className="w-10 h-1 bg-white/60 rounded-full transform -rotate-6 origin-left shadow-sm"></div>
                     <div className="w-10 h-1 bg-white/60 rounded-full transform rotate-6 origin-left -translate-x-1 shadow-sm"></div>
                </div>

                {/* Face Eyes Logic */}
                <div className="absolute top-10 left-1/2 -translate-x-1/2 w-full flex justify-center gap-5 z-30">
                     {activeSkin.eyeType === 'HAPPY' ? (
                        <>
                           <div className="w-8 h-4 border-t-4 border-white rounded-t-full"></div>
                           <div className="w-8 h-4 border-t-4 border-white rounded-t-full"></div>
                        </>
                     ) : activeSkin.eyeType === 'SUNGLASSES' ? (
                        <div className="w-28 h-8 bg-black rounded-lg relative -top-1"></div>
                     ) : activeSkin.eyeType === 'CYBORG' ? (
                        <>
                           <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border-2 border-black/10">
                               <div className="w-3 h-3 rounded-full" style={{ backgroundColor: activeSkin.eyeColor }}></div>
                           </div>
                           <div className="w-8 h-8 bg-red-600 rounded-sm shadow-[0_0_10px_red]"></div>
                        </>
                     ) : (
                        <>
                            <div className={`w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-inner overflow-hidden relative border-2 border-black/10 ${activeSkin.eyeType === 'ANGRY' ? 'rounded-t-none mt-2' : ''}`}>
                                {activeSkin.eyeType !== 'HOLLOW' && (
                                     <div className={`rounded-full transition-all duration-300 ${season === 'SUMMER' || activeSkin.eyeType === 'KAWAII' ? 'w-5 h-5' : 'w-4 h-4'} ${isCatLooking ? 'translate-y-2' : ''}`} style={{ backgroundColor: activeSkin.eyeColor }}>
                                         {(season === 'SUMMER' || activeSkin.eyeType === 'KAWAII') && <div className="w-1.5 h-1.5 bg-white rounded-full absolute top-1 right-1"></div>}
                                     </div>
                                )}
                            </div>
                            <div className={`w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-inner overflow-hidden relative border-2 border-black/10 ${activeSkin.eyeType === 'ANGRY' ? 'rounded-t-none mt-2' : ''}`}>
                                {activeSkin.eyeType !== 'HOLLOW' && (
                                     <div className={`rounded-full transition-all duration-300 ${season === 'SUMMER' || activeSkin.eyeType === 'KAWAII' ? 'w-5 h-5' : 'w-4 h-4'} ${isCatLooking ? 'translate-y-2' : ''}`} style={{ backgroundColor: activeSkin.eyeColor }}>
                                         {(season === 'SUMMER' || activeSkin.eyeType === 'KAWAII') && <div className="w-1.5 h-1.5 bg-white rounded-full absolute top-1 right-1"></div>}
                                     </div>
                                )}
                            </div>
                        </>
                     )}
                </div>

                {/* Nose */}
                <div className="absolute top-20 left-1/2 -translate-x-1/2 flex flex-col items-center z-30">
                    <div className={`w-4 h-3 rounded-full mb-1 ${season === 'WINTER' ? 'bg-blue-300' : 'bg-pink-400'}`}></div>
                    <div className="w-1 h-3 bg-black/20"></div>
                </div>
            </div>
            
            {/* Tail */}
            <div 
                className={`absolute bottom-4 -right-10 w-20 h-20 border-[12px] rounded-full border-t-transparent border-l-transparent z-0 transition-all duration-700 cubic-bezier(0.68, -0.55, 0.265, 1.55) ${isShattered ? 'translate-y-[500px] translate-x-[100px] rotate-[180deg] opacity-0' : 'transform rotate-45 animate-wiggle'}`}
                style={{ borderColor: activeSkin.color }}
            ></div>
        </div>

        {/* Action Buttons Area */}
        <div className="w-full flex flex-col items-center justify-center gap-6 -mt-8 mb-4 z-10 relative">
            <div className="z-20">
                <CatPawButton 
                    onClick={() => handleClick(onStart)}
                    baseColor={activeSkin.color}
                    icon={Play}
                    label={t.play}
                    size="large"
                >
                     {/* Mouse Animation */}
                     <div 
                        className={`absolute bottom-3 w-6 h-4 bg-gray-300 rounded-full z-20 border border-black/10 transition-all ease-linear ${mousePhase === 'hidden' ? 'opacity-0' : 'opacity-100'}`}
                        style={{
                            left: mousePhase === 'hidden' ? '-30px' : (mousePhase === 'running_in' ? '70%' : (mousePhase === 'stopped' ? '70%' : '120%')),
                            transitionDuration: mousePhase === 'running_in' ? '2s' : (mousePhase === 'running_out' ? '0.4s' : '0s')
                        }}
                    >
                        <div className="absolute -top-1.5 left-0 w-2 h-2 bg-gray-300 rounded-full"></div>
                        <div className="absolute -top-1.5 right-0 w-2 h-2 bg-gray-300 rounded-full"></div>
                    </div>
                </CatPawButton>
            </div>

            <div className="flex gap-8 w-full justify-center items-start -mt-2">
                 <CatPawButton 
                    onClick={() => handleClick(onOpenShop)}
                    baseColor={activeSkin.color}
                    icon={ShoppingBag}
                    label={t.shop}
                    size="small"
                 />
                 <CatPawButton 
                    onClick={() => handleClick(onOpenMissions)}
                    baseColor={activeSkin.color}
                    icon={Map}
                    label={t.tasks}
                    size="small"
                 />
            </div>
        </div>

        {/* Footer Stats */}
        <div className="w-full flex gap-3 px-2 pb-2 relative z-20">
            <div className="flex-1 bg-black/50 backdrop-blur-md border border-white/10 rounded-2xl p-3 flex items-center gap-3 shadow-lg relative overflow-hidden">
                <div className="w-10 h-10 bg-yellow-400 rounded-xl flex items-center justify-center shadow-[0_4px_0_#d35400] border-2 border-white transform -rotate-3">
                    <Trophy size={18} className="text-white drop-shadow-sm" fill="currentColor" />
                </div>
                <div className="flex flex-col z-10">
                    <span className="text-[9px] font-black text-white/60 uppercase tracking-widest">{t.best}</span>
                    <span className="text-2xl font-black text-white leading-none drop-shadow-sm">{playerState.highScore}</span>
                </div>
            </div>

            <div className="flex-1 bg-black/50 backdrop-blur-md border border-white/10 rounded-2xl p-3 flex items-center justify-end gap-3 shadow-lg relative overflow-hidden">
                <div className="flex flex-col items-end z-10">
                    <span className="text-[9px] font-black text-white/60 uppercase tracking-widest">{t.stars}</span>
                    <span className="text-2xl font-black text-white leading-none drop-shadow-sm">{playerState.stars}</span>
                </div>
                <div className="w-10 h-10 bg-[#6c5ce7] rounded-xl flex items-center justify-center shadow-[0_4px_0_#4834d4] border-2 border-white transform rotate-3">
                    <Star size={18} className="text-white drop-shadow-sm" fill="currentColor" />
                </div>
            </div>
        </div>

      </div>
      
      {/* --- Building UI Background --- */}
      <div className="absolute bottom-0 left-0 w-full h-[45%] bg-[#1e272e] rounded-t-[40px] shadow-[0_-10px_30px_rgba(0,0,0,0.4)] z-0 overflow-hidden border-t-4 border-[#34495e]">
          {/* Window Grid Pattern */}
          <div className="w-full h-full grid grid-cols-5 gap-4 p-6 pt-10 opacity-50">
             {Array.from({length: 25}).map((_, i) => (
                 <div 
                    key={i} 
                    className={`h-8 rounded-md ${[2, 5, 8, 14, 19, 21].includes(i) ? 'bg-[#f1c40f] shadow-[0_0_8px_rgba(241,196,15,0.4)] opacity-80' : 'bg-black/30'}`}
                 ></div>
             ))}
          </div>
          
          {/* Signature - sssclifff */}
          <div className="absolute bottom-3 w-full text-center">
              <span className="text-white/10 font-black text-[12px] tracking-[1em] uppercase bubbly-font">sssclifff</span>
          </div>
      </div>
    </div>
  );
};

export default MainMenu;
