
import React, { useState, useEffect } from 'react';
import MainMenu from './components/MainMenu';
import GameCanvas from './components/GameCanvas';
import Shop from './components/Shop';
import Missions from './components/Missions';
import Settings from './components/Settings';
import GameOver from './components/GameOver';
import { GameState, PlayerState, SettingsState, Language, Currency, Season } from './types';
import { audioService } from './services/audioService';
import { ROULETTE_COST, SKINS } from './constants';

function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [playerState, setPlayerState] = useState<PlayerState>({
    stars: 0,
    crystals: 50, 
    highScore: 0,
    ownedSkins: ['classic'],
    equippedSkin: 'classic',
    premiumEndTime: 0
  });
  
  const detectLanguage = (): Language => {
      const browserLang = navigator.language.toLowerCase();
      if (browserLang.startsWith('ru')) return 'ru';
      if (browserLang.startsWith('zh')) return 'zh';
      return 'en';
  };

  const [settings, setSettings] = useState<SettingsState>({
    soundEnabled: true,
    musicEnabled: false,
    language: detectLanguage(),
    season: 'SUMMER'
  });
  
  const [lastRunScore, setLastRunScore] = useState({ score: 0, stars: 0 });

  useEffect(() => {
      audioService.setSoundEnabled(settings.soundEnabled);
      audioService.setMusicEnabled(settings.musicEnabled);
  }, [settings.soundEnabled, settings.musicEnabled]);

  // Load progress simulation (In a real app, use localStorage here)
  useEffect(() => {
      const savedSkin = localStorage.getItem('equippedSkin');
      if (savedSkin && SKINS.find(s => s.id === savedSkin)) {
          setPlayerState(prev => ({ ...prev, equippedSkin: savedSkin }));
      }
  }, []);

  const handleStartGame = () => setGameState(GameState.PLAYING);
  const handleOpenShop = () => setGameState(GameState.SHOP);
  const handleOpenMissions = () => setGameState(GameState.MISSIONS);
  const handleOpenSettings = () => setGameState(GameState.SETTINGS);
  const handleBackToMenu = () => setGameState(GameState.MENU);

  const handleToggleSound = () => {
    setSettings(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const handleToggleMusic = () => {
    setSettings(prev => ({ ...prev, musicEnabled: !prev.musicEnabled }));
  };

  const handleChangeLanguage = (lang: Language) => {
    setSettings(prev => ({ ...prev, language: lang }));
  };
  
  const handleToggleSeason = () => {
      const seasons: Season[] = ['SUMMER', 'AUTUMN', 'WINTER', 'SPRING'];
      const currentIndex = seasons.indexOf(settings.season);
      const nextSeason = seasons[(currentIndex + 1) % seasons.length];
      setSettings(prev => ({ ...prev, season: nextSeason }));
      audioService.playClick();
  };

  const handleGameOver = (score: number, starsCollected: number) => {
    setLastRunScore({ score, stars: starsCollected });
    setPlayerState(prev => ({
      ...prev,
      stars: prev.stars + starsCollected,
      highScore: Math.max(prev.highScore, score)
    }));
    setGameState(GameState.GAMEOVER);
  };

  const handleBuySkin = (skinId: string, cost: number, currency: Currency) => {
    if (currency === 'stars') {
        if (playerState.stars >= cost && !playerState.ownedSkins.includes(skinId)) {
            setPlayerState(prev => ({
                ...prev,
                stars: prev.stars - cost,
                ownedSkins: [...prev.ownedSkins, skinId]
            }));
        }
    } else {
        if (playerState.crystals >= cost && !playerState.ownedSkins.includes(skinId)) {
            setPlayerState(prev => ({
                ...prev,
                crystals: prev.crystals - cost,
                ownedSkins: [...prev.ownedSkins, skinId]
            }));
        }
    }
  };

  const handleEquipSkin = (skinId: string) => {
    if (playerState.ownedSkins.includes(skinId)) {
      setPlayerState(prev => ({
        ...prev,
        equippedSkin: skinId
      }));
      // Persist
      localStorage.setItem('equippedSkin', skinId);
    }
  };
  
  const handleBuyCrystals = (amount: number) => {
      audioService.playCollect();
      setPlayerState(prev => ({
          ...prev,
          crystals: prev.crystals + amount
      }));
  }
  
  const handleBuyPremium = (hours: number, cost: number) => {
      if (playerState.crystals >= cost) {
          audioService.playCollect();
          const now = Date.now();
          const currentExpiry = Math.max(now, playerState.premiumEndTime);
          const newExpiry = currentExpiry + (hours * 60 * 60 * 1000);
          
          setPlayerState(prev => ({
              ...prev,
              crystals: prev.crystals - cost,
              premiumEndTime: newExpiry
          }));
      }
  };
  
  const handleRouletteSpin = (): string | null => {
      if (playerState.crystals < ROULETTE_COST) return null;
      
      const availableSkins = SKINS.filter(s => !playerState.ownedSkins.includes(s.id));
      if (availableSkins.length === 0) return 'ALL_OWNED';
      
      const randomSkin = availableSkins[Math.floor(Math.random() * availableSkins.length)];
      
      setPlayerState(prev => ({
          ...prev,
          crystals: prev.crystals - ROULETTE_COST,
          ownedSkins: [...prev.ownedSkins, randomSkin.id]
      }));
      
      return randomSkin.id;
  };

  const handleCollectStar = () => {
     // Audio handled in GameCanvas
  };

  return (
    <div className="w-full h-screen overflow-hidden bg-[#2c3e50] flex justify-center">
      <div className="w-full max-w-md h-full relative shadow-2xl bg-white overflow-hidden">
        
        {gameState === GameState.MENU && (
          <MainMenu 
            onStart={handleStartGame}
            onOpenShop={handleOpenShop}
            onOpenMissions={handleOpenMissions}
            onOpenSettings={handleOpenSettings}
            playerState={playerState}
            language={settings.language}
            season={settings.season}
            onToggleSeason={handleToggleSeason}
          />
        )}

        {gameState === GameState.PLAYING && (
          <GameCanvas 
            activeSkinId={playerState.equippedSkin}
            onGameOver={handleGameOver}
            onCollectStar={handleCollectStar}
            season={settings.season}
          />
        )}

        {gameState === GameState.SHOP && (
          <Shop 
            onBack={handleBackToMenu}
            playerState={playerState}
            onBuySkin={handleBuySkin}
            onEquipSkin={handleEquipSkin}
            onBuyCrystals={handleBuyCrystals}
            onBuyPremium={handleBuyPremium}
            onSpinRoulette={handleRouletteSpin}
            language={settings.language}
          />
        )}

        {gameState === GameState.MISSIONS && (
          <Missions 
            onBack={handleBackToMenu}
            stars={playerState.stars}
            language={settings.language}
          />
        )}

        {gameState === GameState.SETTINGS && (
          <Settings 
            onBack={handleBackToMenu}
            settings={settings}
            onToggleSound={handleToggleSound}
            onToggleMusic={handleToggleMusic}
            onChangeLanguage={handleChangeLanguage}
          />
        )}

        {gameState === GameState.GAMEOVER && (
          <>
            <GameCanvas 
                activeSkinId={playerState.equippedSkin}
                onGameOver={() => {}}
                onCollectStar={() => {}}
                season={settings.season}
            />
            <GameOver 
              score={lastRunScore.score}
              starsCollected={lastRunScore.stars}
              onRestart={handleStartGame}
              onHome={handleBackToMenu}
              language={settings.language}
            />
          </>
        )}

      </div>
    </div>
  );
}

export default App;
