
import React, { useState, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import MainMenu from './components/MainMenu';
import SettingsMenu from './components/SettingsMenu';
import MultiplayerMenu from './components/MultiplayerMenu';
import { AppSettings } from './types';


const DEFAULT_SETTINGS: AppSettings = {
  keybinds: {
    up: 'KeyW',
    down: 'KeyS',
    left: 'KeyA',
    right: 'KeyD',
    kick: 'Space'
  },
  touch: {
    joystick: { x: 32, y: 32, size: 1.0, opacity: 1.0 },
    kick: { x: 32, y: 32, size: 1.0, opacity: 1.0 }
  }
};

function App() {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'settings' | 'multiplayer_menu' | 'multiplayer_playing'>('menu');
  const [isHost, setIsHost] = useState(false);
  const [showRotatePrompt, setShowRotatePrompt] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isMobile, setIsMobile] = useState(false);


  useEffect(() => {
    const saved = localStorage.getItem('wa_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        setSettings({
          keybinds: { ...DEFAULT_SETTINGS.keybinds, ...parsed.keybinds },
          touch: {
            joystick: { ...DEFAULT_SETTINGS.touch.joystick, ...parsed.touch?.joystick },
            kick: { ...DEFAULT_SETTINGS.touch.kick, ...parsed.touch?.kick }
          }
        });
      } catch (e) {
        console.error("Failed to load settings", e);
      }
    }
  }, []);

  const saveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem('wa_settings', JSON.stringify(newSettings));
  };

  useEffect(() => {
    const checkOrientation = () => {

      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isSmallScreen = window.innerWidth < 1024;
      const isMobileContext = hasTouch || isSmallScreen;

      setIsMobile(isMobileContext);

      const isPortrait = window.innerHeight > window.innerWidth;



      const needsLandscape = gameState === 'playing';
      setShowRotatePrompt(isMobileContext && isPortrait && needsLandscape);
    };


    checkOrientation();


    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, [gameState]);

  if (showRotatePrompt) {
    return (
      <div className="fixed inset-0 z-[9999] bg-slate-900 flex flex-col items-center justify-center text-white p-6 text-center font-['Inter']">
        <div className="w-24 h-24 mb-8 border-4 border-slate-600 rounded-2xl animate-pulse flex items-center justify-center relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <svg className="w-10 h-10 text-slate-400 rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </div>
        </div>
        <h2 className="text-2xl font-black italic uppercase tracking-wider mb-4">Rotate Device</h2>
        <p className="text-slate-400 max-w-xs">For the best professional experience, please rotate your device to landscape mode.</p>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-[#0f172a] overflow-hidden font-sans touch-none select-none">
      {gameState === 'menu' && (
        <MainMenu
          onPlay={() => setGameState('playing')}
          onMultiplayer={() => setGameState('multiplayer_menu')}
          onSettings={() => setGameState('settings')}
        />
      )}

      {gameState === 'multiplayer_menu' && (
        <MultiplayerMenu
          onStartGame={(host) => {
            setIsHost(host);
            setGameState('multiplayer_playing');
          }}
          onBack={() => setGameState('menu')}
        />
      )}

      {gameState === 'settings' && (
        <SettingsMenu
          currentSettings={settings}
          onSave={saveSettings}
          onBack={() => setGameState('menu')}
          isMobile={isMobile}
        />
      )}

      {(gameState === 'playing' || gameState === 'multiplayer_playing') && (
        <div className="relative w-full h-full">
          <GameCanvas
            settings={settings}
            isMultiplayer={gameState === 'multiplayer_playing'}
            isHost={isHost}
          />

          <div className="absolute top-4 left-6 md:top-6 md:left-6 z-[60]">
            <button
              onClick={() => {

                setGameState('menu');
              }}
              className="group flex items-center gap-3 px-4 py-2 md:px-5 md:py-2.5 bg-slate-900/90 hover:bg-red-600 text-slate-300 hover:text-white border-l-4 border-red-500 hover:border-white shadow-xl transition-all duration-200 skew-x-[-12deg]"
            >
              <span className="block skew-x-[12deg] text-[10px] md:text-xs font-black uppercase tracking-widest">
                Exit Match
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
