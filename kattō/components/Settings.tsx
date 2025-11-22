
import React from 'react';
import { ChevronLeft, Volume2, VolumeX, Music, Info, Globe } from 'lucide-react';
import { SettingsState, Language } from '../types';
import { TRANSLATIONS } from '../translations';
import { audioService } from '../services/audioService';

interface SettingsProps {
  onBack: () => void;
  settings: SettingsState;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onChangeLanguage: (lang: Language) => void;
}

const Settings: React.FC<SettingsProps> = ({ onBack, settings, onToggleSound, onToggleMusic, onChangeLanguage }) => {
  const t = TRANSLATIONS[settings.language];

  const handleBack = () => {
      audioService.playClick();
      onBack();
  }

  const handleLangChange = (lang: Language) => {
      audioService.playClick();
      onChangeLanguage(lang);
  }

  const handleSoundToggle = () => {
      audioService.playClick();
      onToggleSound();
  }

  const handleMusicToggle = () => {
      audioService.playClick();
      onToggleMusic();
  }

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(45,55,72,0.4),rgba(2,6,23,1))] pointer-events-none"></div>
      <div className="absolute top-0 w-full h-64 bg-gradient-to-b from-indigo-900/20 to-transparent pointer-events-none"></div>
      
      {/* Decorative Orbs */}
      <div className="absolute -right-20 top-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -left-20 bottom-20 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <div className="p-6 flex items-center gap-4 z-10 relative">
        <button 
          onClick={handleBack} 
          className="p-3 bg-slate-800/50 backdrop-blur-md rounded-2xl hover:bg-slate-700 text-white border border-white/10 transition-all active:scale-95"
        >
          <ChevronLeft strokeWidth={3} />
        </button>
        <h2 className="text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 bubbly-font drop-shadow-sm">{t.settings}</h2>
      </div>

      <div className="flex-1 p-6 space-y-4 z-10 relative overflow-y-auto">
        
        {/* Language Card */}
        <div className="bg-slate-900/60 backdrop-blur-md p-5 rounded-3xl border border-white/5 shadow-lg relative overflow-hidden group">
            {/* Card Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
            
            <div className="flex items-center gap-3 text-indigo-300 mb-4 relative z-10">
                <div className="p-2 bg-indigo-500/20 rounded-xl"><Globe size={20} strokeWidth={3} /></div>
                <h3 className="font-black text-lg tracking-wide">{t.language}</h3>
            </div>
            
            <div className="grid grid-cols-3 gap-3 relative z-10">
                {(['en', 'ru', 'zh'] as Language[]).map(lang => (
                    <button
                        key={lang}
                        onClick={() => handleLangChange(lang)}
                        className={`py-3 rounded-xl font-bold text-xs border transition-all active:scale-95 shadow-md
                        ${settings.language === lang 
                            ? 'bg-indigo-600 text-white border-indigo-400 shadow-indigo-900/40' 
                            : 'bg-slate-800/50 text-gray-400 border-white/5 hover:bg-slate-700 hover:border-white/10'}`}
                    >
                        {lang === 'en' ? 'English' : (lang === 'ru' ? 'Русский' : '中文')}
                    </button>
                ))}
            </div>
        </div>

        {/* Sound Toggle */}
        <div className="bg-slate-900/60 backdrop-blur-md p-5 rounded-3xl border border-white/5 shadow-lg flex items-center justify-between group">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl transition-colors ${settings.soundEnabled ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-gray-600'}`}>
                {settings.soundEnabled ? <Volume2 size={24} strokeWidth={3} /> : <VolumeX size={24} strokeWidth={3} />}
            </div>
            <div>
                <h3 className="font-black text-lg text-gray-100">{t.soundEffects}</h3>
                <p className="text-xs text-gray-500 font-bold">{t.soundDesc}</p>
            </div>
          </div>
          
          <button 
            onClick={handleSoundToggle}
            className={`relative w-14 h-8 rounded-full transition-colors duration-300 ease-out shadow-inner border border-white/5 ${settings.soundEnabled ? 'bg-cyan-500' : 'bg-slate-700'}`}
          >
            <div 
              className={`absolute top-1 left-1 bg-white w-6 h-6 rounded-full shadow-md transition-transform duration-300 cubic-bezier(0.175, 0.885, 0.32, 1.275) ${settings.soundEnabled ? 'translate-x-6' : 'translate-x-0'}`}
            ></div>
          </button>
        </div>

         {/* Music Toggle */}
         <div className="bg-slate-900/60 backdrop-blur-md p-5 rounded-3xl border border-white/5 shadow-lg flex items-center justify-between group">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl transition-colors ${settings.musicEnabled ? 'bg-pink-500/20 text-pink-300' : 'bg-slate-800 text-gray-600'}`}>
                <Music size={24} strokeWidth={3} />
            </div>
             <div>
                <h3 className="font-black text-lg text-gray-100">{t.music}</h3>
                <p className="text-xs text-gray-500 font-bold">{t.musicDesc}</p>
            </div>
          </div>
           <button 
            onClick={handleMusicToggle}
            className={`relative w-14 h-8 rounded-full transition-colors duration-300 ease-out shadow-inner border border-white/5 ${settings.musicEnabled ? 'bg-pink-500' : 'bg-slate-700'}`}
          >
            <div 
              className={`absolute top-1 left-1 bg-white w-6 h-6 rounded-full shadow-md transition-transform duration-300 cubic-bezier(0.175, 0.885, 0.32, 1.275) ${settings.musicEnabled ? 'translate-x-6' : 'translate-x-0'}`}
            ></div>
          </button>
        </div>
        
        {/* Info Footer */}
        <div className="mt-4 p-6 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-dashed border-white/10 text-center">
            <div className="w-12 h-12 mx-auto bg-slate-800 rounded-2xl flex items-center justify-center mb-3 text-yellow-400 shadow-lg transform -rotate-6 border border-white/5">
                <Info size={24} strokeWidth={3} />
            </div>
            <h4 className="text-white font-black text-xl mb-1 bubbly-font">Kattō</h4>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-4">Version 1.2.0</p>
            
            <div className="flex justify-center gap-2 flex-wrap">
                <span className="px-2 py-1 bg-slate-800 rounded text-[10px] font-bold text-gray-400 border border-white/5">Magic Night City</span>
                <span className="px-2 py-1 bg-slate-800 rounded text-[10px] font-bold text-gray-400 border border-white/5">Audio Update</span>
            </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
