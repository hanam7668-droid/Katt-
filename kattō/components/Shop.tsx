
import React, { useState } from 'react';
import { ChevronLeft, Lock, Star, Shirt, Gem, Crown, Sparkles, Check, Gift, Dna } from 'lucide-react';
import { PlayerState, Skin, Language, Currency } from '../types';
import { SKINS, CRYSTAL_PACKS, ROULETTE_COST } from '../constants';
import { TRANSLATIONS } from '../translations';
import { audioService } from '../services/audioService';

interface ShopProps {
  onBack: () => void;
  playerState: PlayerState;
  onBuySkin: (skinId: string, cost: number, currency: Currency) => void;
  onEquipSkin: (skinId: string) => void;
  onBuyCrystals: (amount: number) => void;
  onBuyPremium: (hours: number, cost: number) => void;
  onSpinRoulette: () => string | null;
  language: Language;
}

type ShopTab = 'SKINS' | 'BANK';

// The CSS Cat component that matches the Game Canvas Drawing EXACTLY
const SkinIcon = ({ skin, size = 'small' }: { skin: Skin, size?: 'small' | 'large' }) => {
    const isLarge = size === 'large';
    const scale = isLarge ? 'scale-150' : 'scale-100';
    
    // Helper to render subtle effect particles based on type
    const renderEffectPreview = () => {
        switch (skin.effectType) {
            case 'FIRE':
                return (
                    <>
                        <div className="absolute bottom-0 left-2 w-1.5 h-1.5 bg-orange-500 rounded-full animate-float opacity-70"></div>
                        <div className="absolute bottom-2 right-3 w-1 h-1 bg-red-500 rounded-full animate-float-delayed opacity-60"></div>
                        <div className="absolute bottom-1 left-4 w-1 h-1 bg-yellow-500 rounded-full animate-pulse opacity-80"></div>
                    </>
                );
            case 'SNOW':
                return (
                    <>
                        <div className="absolute top-0 left-2 w-1 h-1 bg-white rounded-full animate-bounce opacity-80" style={{ animationDuration: '2s' }}></div>
                        <div className="absolute top-4 right-2 w-1.5 h-1.5 bg-blue-100 rounded-full animate-bounce opacity-60" style={{ animationDuration: '3s' }}></div>
                    </>
                );
            case 'SPARKLE':
            case 'MAGIC':
            case 'GALAXY':
                return (
                    <>
                        <div className="absolute top-1 left-1 text-yellow-300 text-[8px] animate-pulse">✨</div>
                        <div className="absolute bottom-4 right-1 text-cyan-200 text-[6px] animate-spin-slow">✦</div>
                        <div className="absolute top-6 left-0 w-1 h-1 bg-white rounded-full animate-ping opacity-50"></div>
                    </>
                );
            case 'GLITCH':
                return (
                    <>
                        <div className="absolute top-4 -left-2 w-2 h-0.5 bg-green-500 opacity-50 animate-pulse"></div>
                        <div className="absolute bottom-4 -right-2 w-2 h-0.5 bg-green-500 opacity-50 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                    </>
                );
            case 'NATURE':
                return (
                    <>
                        <div className="absolute top-2 -right-1 w-1.5 h-1.5 bg-green-400 rounded-tl-full rounded-br-full animate-wiggle opacity-80"></div>
                        <div className="absolute bottom-2 -left-1 w-1.5 h-1.5 bg-green-500 rounded-tr-full rounded-bl-full animate-float opacity-60"></div>
                    </>
                );
            case 'SMOKE':
                return (
                    <>
                        <div className="absolute bottom-0 left-1 w-3 h-3 bg-gray-400/30 rounded-full animate-float blur-[1px]"></div>
                        <div className="absolute bottom-2 right-1 w-2 h-2 bg-gray-300/30 rounded-full animate-float-delayed blur-[1px]"></div>
                    </>
                );
            case 'NEON':
                return (
                    <div className="absolute inset-0 rounded-full border border-white/20 animate-pulse" style={{ borderColor: skin.glowColor }}></div>
                );
            case 'GHOST':
                return (
                    <div className="absolute inset-0 bg-white/10 rounded-full animate-pulse blur-md"></div>
                );
            case 'PETAL':
                return (
                    <>
                        <div className="absolute top-0 right-2 w-1.5 h-1.5 bg-pink-300 rounded-tl-full rounded-br-full animate-float opacity-80"></div>
                        <div className="absolute bottom-2 left-2 w-1.5 h-1.5 bg-pink-200 rounded-tr-full rounded-bl-full animate-float-delayed opacity-60"></div>
                    </>
                );
            case 'BUBBLE':
                return (
                    <>
                        <div className="absolute bottom-1 right-2 w-1.5 h-1.5 border border-white/50 rounded-full animate-float opacity-70"></div>
                        <div className="absolute top-4 left-1 w-1 h-1 border border-white/50 rounded-full animate-float-delayed opacity-60"></div>
                    </>
                );
            case 'HEART':
                return (
                    <>
                        <div className="absolute bottom-1 left-2 text-[6px] text-pink-300 animate-float opacity-70">♥</div>
                        <div className="absolute top-2 right-1 text-[5px] text-pink-200 animate-float-delayed opacity-60">♥</div>
                    </>
                );
            default:
                return null;
        }
    };

    // Specific Hover Reactions (Brief animations on group-hover)
    const renderHoverReaction = () => {
        switch (skin.effectType) {
            case 'FIRE':
                return (
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                         <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 bg-orange-500/10 rounded-full blur-md animate-pulse"></div>
                         <div className="absolute bottom-2 left-1/2 w-1.5 h-1.5 bg-yellow-200 rounded-full animate-ping"></div>
                    </div>
                );
            case 'SNOW':
                return (
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                         <div className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-10 bg-white/10 rounded-full blur-md"></div>
                         <div className="absolute top-2 left-1/2 w-1 h-1 bg-white rounded-full animate-[ping_1.5s_ease-in-out_infinite]"></div>
                    </div>
                );
            case 'SPARKLE':
            case 'MAGIC':
            case 'GALAXY':
                 return (
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-yellow-200/5 rounded-full blur-xl animate-pulse"></div>
                        <div className="absolute top-0 right-0 text-[10px] animate-[bounce_1s_infinite]">✨</div>
                        <div className="absolute bottom-0 left-0 text-[10px] animate-[bounce_1s_infinite] delay-100">✨</div>
                    </div>
                 );
            case 'GLITCH':
                 return (
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <div className="absolute inset-0 bg-green-500/5 mix-blend-screen animate-pulse"></div>
                        <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white/20"></div>
                    </div>
                 );
            case 'NEON':
                 return (
                     <div className="absolute inset-0 rounded-full border-2 border-white/0 group-hover:border-white/20 transition-all duration-500 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] opacity-0 group-hover:opacity-40" style={{ borderColor: skin.glowColor }}></div>
                 );
            case 'PETAL':
                 return (
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <div className="absolute top-0 right-0 text-[8px] text-pink-300 animate-[spin_3s_linear_infinite]">🌸</div>
                        <div className="absolute bottom-0 left-0 text-[8px] text-pink-300 animate-[spin_3s_linear_infinite] delay-75">🌸</div>
                    </div>
                 );
            case 'BUBBLE':
                 return (
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <div className="absolute bottom-4 left-1/2 w-2 h-2 border border-cyan-200 rounded-full animate-[ping_1s_ease-out_infinite]"></div>
                    </div>
                 );
            case 'HEART':
                 return (
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <div className="absolute top-0 right-2 text-[8px] text-pink-400 animate-bounce">♥</div>
                        <div className="absolute bottom-2 left-2 text-[8px] text-pink-400 animate-bounce delay-75">♥</div>
                    </div>
                 );
            default:
                return null;
        }
    };

    return (
        <div className={`relative w-20 h-20 flex items-center justify-center ${scale} transition-transform select-none`}>
             {/* Base Aura for Rarity */}
             {skin.rarity !== 'COMMON' && (
                 <div className="absolute inset-0 rounded-full animate-pulse-slow blur-xl opacity-40"
                      style={{ backgroundColor: skin.glowColor }}></div>
             )}
             
             {/* Hover Reaction Layer */}
             <div className="absolute inset-0 z-0 pointer-events-none">
                 {renderHoverReaction()}
             </div>

             {/* Effect Preview Layer - Behind Cat */}
             <div className="absolute inset-0 z-0 pointer-events-none">
                 {renderEffectPreview()}
             </div>
             
             <div className={`relative z-10 w-12 h-16 flex flex-col items-center ${skin.effectType === 'GHOST' ? 'opacity-70' : 'opacity-100'}`}>
                {/* Ears - Matching Canvas Rotation */}
                <div className="absolute -top-1 -left-1 w-4 h-4 rounded-md origin-bottom-right transform rotate-[-15deg]" style={{ backgroundColor: skin.color }}></div>
                <div className="absolute -top-1 -right-1 w-4 h-4 rounded-md origin-bottom-left transform rotate-[15deg]" style={{ backgroundColor: skin.color }}></div>
                
                {/* Head - Scaled from Menu/Canvas */}
                <div 
                    className="absolute top-0 w-12 h-11 rounded-[15px] shadow-sm z-20"
                    style={{ backgroundColor: skin.color }}
                >
                    {/* Whiskers */}
                    <div className="absolute top-5 -left-1.5 w-4 h-4 flex flex-col justify-between opacity-80 pointer-events-none">
                         <div className="w-3 h-0.5 bg-white/60 rounded-full transform rotate-12"></div>
                         <div className="w-3 h-0.5 bg-white/60 rounded-full transform -rotate-12 translate-y-0.5"></div>
                    </div>
                    <div className="absolute top-5 -right-1.5 w-4 h-4 flex flex-col justify-between items-end opacity-80 pointer-events-none">
                         <div className="w-3 h-0.5 bg-white/60 rounded-full transform -rotate-12"></div>
                         <div className="w-3 h-0.5 bg-white/60 rounded-full transform rotate-12 translate-y-0.5"></div>
                    </div>

                    {/* Christina Bow */}
                    {skin.id === 'christina' && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center justify-center z-30">
                            <div className="w-3 h-2 bg-pink-400 rounded-l-full transform rotate-12"></div>
                            <div className="w-1.5 h-1.5 bg-pink-500 rounded-full z-10 relative shadow-sm"></div>
                            <div className="w-3 h-2 bg-pink-400 rounded-r-full transform -rotate-12"></div>
                        </div>
                    )}

                    {/* D1na Cheek Heart */}
                    {skin.id === 'd1na' && (
                        <div className="absolute top-6 left-7 text-[6px] text-pink-500 animate-pulse z-30 opacity-80">
                            ♥
                        </div>
                    )}

                    {/* Face Details */}
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 w-full flex justify-center gap-1.5 z-10">
                        {/* Eyes with Animations */}
                        {skin.eyeType === 'HAPPY' ? (
                            <>
                                <div className="w-3 h-2 border-t-2 border-white rounded-t-full animate-[bounce_1s_infinite]"></div>
                                <div className="w-3 h-2 border-t-2 border-white rounded-t-full animate-[bounce_1s_infinite]"></div>
                            </>
                        ) : skin.eyeType === 'SUNGLASSES' ? (
                            <div className="w-10 h-3 bg-black rounded-sm relative -top-0.5"></div>
                        ) : skin.eyeType === 'CYBORG' ? (
                            <>
                                <div className="w-3 h-3 bg-white rounded-full flex items-center justify-center overflow-hidden relative border-[0.5px] border-black/10">
                                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: skin.eyeColor }}></div>
                                </div>
                                <div className="w-3 h-3 bg-red-600 rounded-sm animate-pulse shadow-[0_0_5px_red]"></div>
                            </>
                        ) : (
                            /* NORMAL / KAWAII / ANGRY / HOLLOW */
                            <>
                                <div className={`w-3 h-3 bg-white rounded-full flex items-center justify-center overflow-hidden relative border-[0.5px] border-black/10 ${skin.eyeType === 'ANGRY' ? 'rounded-t-none mt-1' : ''}`}>
                                    {skin.eyeType !== 'HOLLOW' && (
                                        <div className={`rounded-full ${skin.eyeType === 'KAWAII' ? 'w-2 h-2 animate-pulse' : 'w-1.5 h-1.5'} ${skin.eyeType === 'NORMAL' ? 'animate-[blink_4s_infinite]' : ''}`} style={{ backgroundColor: skin.eyeColor }}>
                                             {skin.eyeType === 'KAWAII' && <div className="w-0.5 h-0.5 bg-white rounded-full absolute top-0.5 right-0.5 animate-ping"></div>}
                                        </div>
                                    )}
                                </div>
                                <div className={`w-3 h-3 bg-white rounded-full flex items-center justify-center overflow-hidden relative border-[0.5px] border-black/10 ${skin.eyeType === 'ANGRY' ? 'rounded-t-none mt-1' : ''}`}>
                                    {skin.eyeType !== 'HOLLOW' && (
                                        <div className={`rounded-full ${skin.eyeType === 'KAWAII' ? 'w-2 h-2 animate-pulse' : 'w-1.5 h-1.5'} ${skin.eyeType === 'NORMAL' ? 'animate-[blink_4s_infinite]' : ''}`} style={{ backgroundColor: skin.eyeColor }}>
                                             {skin.eyeType === 'KAWAII' && <div className="w-0.5 h-0.5 bg-white rounded-full absolute top-0.5 right-0.5 animate-ping"></div>}
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                    
                    {/* Nose & Muzzle */}
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 flex flex-col items-center">
                         <div className="w-1.5 h-1 bg-pink-300 rounded-full mb-[1px]"></div>
                         <div className="w-0.5 h-1.5 bg-black/20 rounded-b-full"></div>
                    </div>
                </div>
                
                {/* Body */}
                <div 
                    className="absolute top-8 w-11 h-9 rounded-[13px] z-10 overflow-hidden"
                    style={{ backgroundColor: skin.color }}
                >
                    {/* Christina Fur Details (Pink Varsinki) */}
                    {skin.id === 'christina' && (
                        <>
                            <div className="absolute top-2 left-2 w-0.5 h-1.5 bg-pink-300/60 rounded-full transform rotate-12"></div>
                            <div className="absolute bottom-2 right-3 w-0.5 h-1.5 bg-pink-300/60 rounded-full transform -rotate-12"></div>
                            <div className="absolute top-4 right-2 w-0.5 h-1.5 bg-pink-300/60 rounded-full transform rotate-45"></div>
                            <div className="absolute bottom-1 left-4 w-0.5 h-1.5 bg-pink-300/60 rounded-full transform -rotate-6"></div>
                        </>
                    )}
                </div>
                
                {/* Tail */}
                <div 
                    className="absolute bottom-1 -right-3 w-5 h-5 border-4 rounded-full border-t-transparent border-l-transparent transform rotate-45"
                    style={{ borderColor: skin.color }}
                ></div>
             </div>
        </div>
    );
}

const Shop: React.FC<ShopProps> = ({ 
    onBack, playerState, onBuySkin, onEquipSkin, onBuyCrystals, onBuyPremium, onSpinRoulette, language 
}) => {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<ShopTab>('SKINS');
  const [isSpinning, setIsSpinning] = useState(false);
  const [rouletteMessage, setRouletteMessage] = useState<string | null>(null);

  const handleBack = () => {
      audioService.playClick();
      onBack();
  };

  const handleItemClick = (item: Skin) => {
      audioService.playSkinSound(item.id);
  };

  const handleBuy = (item: Skin) => {
      audioService.playCollect();
      onBuySkin(item.id, item.cost, item.currency);
  }

  const handleEquip = (item: Skin) => {
      // Play the unique skin sound to give immediate feedback of the new character "voice"
      audioService.playSkinSound(item.id);
      onEquipSkin(item.id);
  }
  
  const handleSpin = () => {
      if (isSpinning || playerState.crystals < ROULETTE_COST) return;
      
      setIsSpinning(true);
      audioService.playSpin();
      setRouletteMessage(null);
      
      setTimeout(() => {
          const resultId = onSpinRoulette();
          setIsSpinning(false);
          
          if (resultId) {
              if (resultId === 'ALL_OWNED') {
                  setRouletteMessage("Owned All!");
              } else {
                  const wonSkin = SKINS.find(s => s.id === resultId);
                  setRouletteMessage(`Won: ${wonSkin?.name}!`);
                  audioService.playWin();
              }
          } else {
              setRouletteMessage("Need Crystals!");
          }
      }, 2000);
  }

  const renderItemCard = (item: Skin) => {
      const isOwned = playerState.ownedSkins.includes(item.id);
      const isEquipped = playerState.equippedSkin === item.id;
      const isCrystalItem = item.currency === 'crystals';
      const canAfford = isCrystalItem 
          ? playerState.crystals >= item.cost 
          : playerState.stars >= item.cost;

      // Card Styles based on Rarity (Magic Night City Theme)
      let containerClass = 'bg-white/5 border border-white/10 shadow-sm hover:bg-white/10';
      let titleColor = 'text-gray-200';
      let glow = '';

      if (item.rarity === 'MYTHIC') {
          containerClass = 'bg-gradient-to-b from-slate-900 via-pink-900/30 to-slate-900 border-2 border-pink-400 shadow-[0_0_20px_rgba(236,72,153,0.4)]';
          titleColor = 'text-pink-300 font-black tracking-widest uppercase';
          glow = 'shadow-[0_0_25px_rgba(236,72,153,0.3)]';
      } else if (item.rarity === 'LEGENDARY') {
          containerClass = 'bg-gradient-to-b from-slate-900 via-cyan-900/30 to-slate-900 border-2 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.3)]';
          titleColor = 'text-cyan-300 font-black tracking-widest';
          glow = 'shadow-[0_0_20px_rgba(34,211,238,0.2)]';
      } else if (item.rarity === 'RARE') {
          containerClass = 'bg-gradient-to-b from-slate-900 via-purple-900/30 to-slate-900 border-2 border-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.3)]';
          titleColor = 'text-purple-300 font-bold tracking-wide';
          glow = 'shadow-[0_0_15px_rgba(168,85,247,0.15)]';
      } else {
          // Common
          containerClass = 'bg-slate-800/50 border border-slate-700/50 hover:border-slate-500/50';
      }

      if (isEquipped) {
          // Stronger visual feedback for equipped item
          containerClass = 'bg-green-900/20 border-2 border-green-500 shadow-[0_0_15px_rgba(74,222,128,0.3)] scale-[1.02]';
      }

      return (
        <div 
          key={item.id} 
          onClick={() => handleItemClick(item)}
          className={`relative group rounded-3xl p-3 flex flex-col transition-all duration-300 cursor-pointer ${containerClass} ${glow}`}
        >
          {/* Rarity/Status Badges */}
          {item.rarity === 'MYTHIC' && (
              <div className="absolute top-2 right-2 text-pink-400 animate-pulse drop-shadow-[0_0_8px_rgba(236,72,153,0.8)] z-20">
                  <Crown size={18} fill="currentColor" strokeWidth={2} />
              </div>
          )}
          {item.rarity === 'LEGENDARY' && (
              <div className="absolute top-2 right-2 text-cyan-400 animate-pulse drop-shadow-[0_0_8px_rgba(34,211,238,0.8)] z-20">
                  <Crown size={16} fill="currentColor" strokeWidth={2} />
              </div>
          )}
          {item.rarity === 'RARE' && (
              <div className="absolute top-2 right-2 text-purple-400 drop-shadow-[0_0_5px_rgba(168,85,247,0.8)] z-20">
                  <Gem size={14} fill="currentColor" strokeWidth={2} />
              </div>
          )}
          {isEquipped && (
              <div className="absolute top-2 left-2 bg-green-500 text-white p-1 rounded-full shadow-lg z-20">
                  <Check size={10} strokeWidth={4} />
              </div>
          )}
          
          {/* Preview Area */}
          <div className="w-full aspect-square rounded-2xl mb-3 relative flex items-center justify-center overflow-hidden">
               {/* Spotlight Effect */}
               <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full blur-xl opacity-40 
                   ${item.rarity === 'MYTHIC' ? 'bg-pink-500' : (item.rarity === 'LEGENDARY' ? 'bg-cyan-500' : (item.rarity === 'RARE' ? 'bg-purple-500' : 'bg-white'))}`}></div>
               
               <div className="relative z-10 transition-transform duration-300 group-hover:scale-110">
                   <SkinIcon skin={item} />
               </div>
          </div>
          
          {/* Info */}
          <div className="text-center mb-3 relative z-10">
              <h3 className={`text-xs leading-tight truncate mb-1 ${titleColor}`}>{item.name}</h3>
              
              {!isOwned && (
                <div className="flex items-center justify-center gap-1.5 bg-black/30 rounded-full py-0.5 px-2 mx-auto w-max border border-white/5">
                    {isCrystalItem ? <Gem size={10} className="text-purple-400" fill="currentColor" /> : <Star size={10} className="text-yellow-400" fill="currentColor" />}
                    <p className={`text-[10px] font-bold ${isCrystalItem ? 'text-purple-300' : 'text-yellow-200'}`}>{item.cost}</p>
                </div>
              )}
              {isOwned && (
                  <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Owned</p>
              )}
          </div>
            
          {/* Action Button */}
          <div className="mt-auto relative z-10"> 
              {isOwned ? (
                <button 
                    onClick={(e) => { e.stopPropagation(); handleEquip(item); }} 
                    className={`w-full py-2 rounded-xl text-[10px] font-black tracking-wider uppercase transition-all active:scale-95 
                    ${isEquipped 
                        ? 'bg-green-600 text-white shadow-lg shadow-green-900/20' 
                        : 'bg-slate-700 text-gray-300 hover:bg-slate-600 border border-white/5'}`}
                >
                  {isEquipped ? t.wearing : t.wear}
                </button>
              ) : (
                <button 
                    onClick={(e) => { e.stopPropagation(); canAfford && handleBuy(item); }} 
                    className={`w-full py-2 rounded-xl text-[10px] font-black flex items-center justify-center gap-1.5 uppercase transition-all active:scale-95 
                    ${canAfford 
                        ? (isCrystalItem 
                            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-900/30' 
                            : 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg shadow-orange-900/30') 
                        : 'bg-slate-800 text-gray-500 cursor-not-allowed border border-white/5'}`}
                >
                  {canAfford ? t.buy : <Lock size={12} />}
                </button>
              )}
          </div>
        </div>
      );
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(45,55,72,0.4),rgba(2,6,23,1))] pointer-events-none"></div>
      <div className="absolute top-0 w-full h-64 bg-gradient-to-b from-blue-900/10 to-transparent pointer-events-none"></div>
      
      {/* Seasonal Floating Particles (SHOP ONLY) */}
      {[...Array(6)].map((_, i) => (
        <div 
            key={i}
            className="absolute animate-float pointer-events-none"
            style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                width: `${Math.random() * 4 + 2}px`,
                height: `${Math.random() * 4 + 2}px`,
                backgroundColor: Math.random() > 0.5 ? '#facc15' : '#d8b4fe',
                borderRadius: '50%',
                opacity: Math.random() * 0.5 + 0.2,
                animationDuration: `${5 + Math.random() * 5}s`,
                animationDelay: `${Math.random() * 2}s`,
            }}
        ></div>
      ))}
      
      {/* Header */}
      <div className="p-4 flex flex-col gap-4 bg-slate-950/80 backdrop-blur-md border-b border-white/5 z-20 relative">
        <div className="flex items-center justify-between">
            <button onClick={handleBack} className="p-2.5 bg-slate-800/80 rounded-xl hover:bg-slate-700 text-white border border-white/5 transition-colors">
                <ChevronLeft size={20} strokeWidth={3} />
            </button>
            <div className="flex gap-2">
                <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-full border border-white/10 shadow-sm">
                    <Star fill="#facc15" stroke="none" size={14} className="animate-pulse-slow" />
                    <span className="font-black text-yellow-400 text-xs tracking-wide">{playerState.stars}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-full border border-white/10 shadow-sm">
                    <Gem fill="#d8b4fe" stroke="none" size={14} className="animate-pulse-slow" />
                    <span className="font-black text-purple-400 text-xs tracking-wide">{playerState.crystals}</span>
                </div>
            </div>
        </div>

        <div className="flex bg-slate-900/50 p-1 rounded-2xl border border-white/5">
            <button 
                onClick={() => { audioService.playClick(); setActiveTab('SKINS'); }} 
                className={`flex-1 py-2.5 rounded-xl font-black text-xs flex items-center justify-center gap-2 transition-all duration-300 relative overflow-hidden
                ${activeTab === 'SKINS' ? 'text-cyan-300 shadow-md bg-slate-800' : 'text-gray-500 hover:text-gray-300'}`}
            >
                {activeTab === 'SKINS' && <div className="absolute inset-0 bg-cyan-500/10"></div>}
                <Shirt size={16} /> {t.skins}
            </button>
            <button 
                onClick={() => { audioService.playClick(); setActiveTab('BANK'); }} 
                className={`flex-1 py-2.5 rounded-xl font-black text-xs flex items-center justify-center gap-2 transition-all duration-300 relative overflow-hidden
                ${activeTab === 'BANK' ? 'text-purple-300 shadow-md bg-slate-800' : 'text-gray-500 hover:text-gray-300'}`}
            >
                {activeTab === 'BANK' && <div className="absolute inset-0 bg-purple-500/10"></div>}
                <Gem size={16} /> Bank
            </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 scroll-smooth relative z-10">
        {activeTab === 'BANK' ? (
            <div className="space-y-6 pb-20">
                 {/* Cat's Secret Stash Header */}
                 <div className="bg-gradient-to-r from-amber-700 via-purple-900 to-slate-900 p-6 rounded-[32px] text-white text-center shadow-xl relative overflow-hidden border border-amber-500/30 group">
                     <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
                     <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/10 to-transparent opacity-50"></div>
                     <div className="absolute -top-6 -right-6 w-24 h-24 bg-amber-500/20 rounded-full blur-2xl animate-pulse-slow"></div>
                     
                     <div className="relative z-10 flex flex-col items-center">
                        <div className="bg-black/30 p-3 rounded-full mb-2 border border-white/10 backdrop-blur-md">
                             <Crown size={32} className="text-amber-300 drop-shadow-[0_0_15px_rgba(251,191,36,0.6)] animate-float" />
                        </div>
                        <h3 className="font-black text-3xl mb-1 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-purple-200 bubbly-font">Meowchant's Bank</h3>
                        <p className="text-xs text-amber-200/80 font-bold tracking-widest uppercase">Premium Treasures</p>
                     </div>
                 </div>
                 
                 {/* Lucky Paw Spin (Roulette) */}
                 <div className="bg-slate-900/80 backdrop-blur-sm rounded-3xl p-1 shadow-lg border border-purple-500/30 relative overflow-hidden group">
                     {/* Decorative Background */}
                     <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 to-slate-900/0 z-0"></div>
                     
                     <div className="relative z-10 bg-slate-950/50 rounded-[20px] p-5 flex flex-col items-center">
                         <div className="flex justify-between items-center w-full mb-4">
                             <h4 className="font-black text-sm text-purple-200 flex items-center gap-2 uppercase tracking-wider">
                                 <Sparkles size={14} className="text-purple-400" />
                                 Lucky Paw Spin
                             </h4>
                             <div className="bg-purple-900/50 text-purple-300 px-3 py-1 rounded-full text-[10px] font-black border border-purple-500/30 flex items-center gap-1">
                                 {ROULETTE_COST} <Gem size={10} className="text-purple-400" />
                             </div>
                         </div>
                         
                         <div className="relative mb-6">
                            <div className={`w-24 h-24 bg-gradient-to-br from-purple-800 to-slate-800 rounded-full flex items-center justify-center border-4 border-slate-700 shadow-[0_0_20px_rgba(168,85,247,0.3)] relative overflow-hidden ${isSpinning ? 'animate-spin' : ''}`}>
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1),transparent)]"></div>
                                <span className="text-4xl filter drop-shadow-md">🐾</span>
                            </div>
                            
                            {/* Message Bubble */}
                            {rouletteMessage && (
                                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-max max-w-[200px] text-center z-20">
                                   <div className="bg-white text-purple-900 font-bold text-xs px-3 py-1.5 rounded-xl shadow-lg border-2 border-purple-200 animate-bounce">
                                       {rouletteMessage}
                                       <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white transform rotate-45 border-t-2 border-l-2 border-purple-200"></div>
                                   </div>
                                </div>
                            )}
                         </div>

                         <button 
                            onClick={handleSpin}
                            disabled={isSpinning || playerState.crystals < ROULETTE_COST}
                            className={`w-full py-3.5 rounded-2xl font-black text-sm shadow-xl active:scale-95 transition-all relative overflow-hidden group/btn
                            ${isSpinning || playerState.crystals < ROULETTE_COST 
                                ? 'bg-slate-800 text-gray-500 cursor-not-allowed border border-white/5' 
                                : 'bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 bg-[length:200%_auto] animate-gradient-flow text-white border border-white/20'}`}
                         >
                             <span className="relative z-10 flex items-center justify-center gap-2">
                                 {isSpinning ? 'SPINNING...' : (
                                     <>
                                        <Dna size={16} className="animate-spin-slow" /> TRY YOUR LUCK
                                     </>
                                 )}
                             </span>
                         </button>
                     </div>
                 </div>

                 {/* Crystal Packs */}
                 <div className="grid grid-cols-2 gap-3">
                     {CRYSTAL_PACKS.map((pack, i) => (
                         <div key={pack.id} onClick={() => onBuyCrystals(pack.amount)} className="bg-slate-900/60 backdrop-blur-sm p-4 rounded-3xl shadow-sm active:scale-95 transition-all cursor-pointer flex flex-col items-center border border-white/5 hover:border-purple-500/50 group relative overflow-hidden">
                             {/* Hover Glow */}
                             <div className="absolute inset-0 bg-purple-500/0 group-hover:bg-purple-500/5 transition-colors"></div>
                             
                             <div className="w-12 h-12 rounded-full bg-slate-800/50 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform relative">
                                 <div className="absolute inset-0 bg-purple-500/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                 <Gem size={24} className="text-purple-400 relative z-10" />
                             </div>
                             
                             <h4 className="font-black text-gray-200 text-xs text-center leading-tight mb-0.5">{pack.name}</h4>
                             <p className="text-[10px] text-purple-400 font-bold mb-3">+{pack.amount} Gems</p>
                             
                             <div className="bg-slate-950 text-white px-4 py-2 rounded-xl font-black text-[10px] w-full text-center border border-white/10 group-hover:bg-purple-600 group-hover:border-purple-400 transition-colors">
                                 {pack.price}
                             </div>
                         </div>
                     ))}
                 </div>
            </div>
        ) : (
            <div className="grid grid-cols-2 gap-3 pb-20 sm:grid-cols-3">
                {SKINS.map(skin => renderItemCard(skin))}
            </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
