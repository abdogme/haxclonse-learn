
import React from 'react';

interface MainMenuProps {
   onPlay: () => void;
   onMultiplayer: () => void;
   onSettings: () => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onPlay, onMultiplayer, onSettings }) => {
   return (
      <div className="w-full h-full bg-slate-900 relative overflow-hidden font-['Inter'] selection:bg-red-500 selection:text-white">

         <div className="absolute inset-0 z-0 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-[#0f172a] to-black"></div>
            <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-red-600/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[100px]"></div>

            <div className="absolute inset-0 opacity-20 contrast-125 brightness-100" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>
         </div>

         <div className="relative z-10 w-full h-full flex flex-col md:flex-row">

            <div className="w-full md:w-[400px] h-full p-6 md:p-12 flex flex-col justify-between border-r border-white/5 bg-black/20 backdrop-blur-md shadow-2xl overflow-y-auto no-scrollbar">

               <div className="mt-2 md:mt-4 shrink-0">
                  <h1 className="text-5xl md:text-6xl font-black italic tracking-tighter text-white leading-none">
                     WA
                  </h1>
                  <div className="h-1.5 w-24 bg-red-500 mt-4 md:mt-6 skew-x-[-20deg]"></div>
               </div>

               <nav className="flex flex-col gap-2 md:gap-3 my-auto py-6">
                  <MenuButton
                     label="Kick Off"
                     description="Quick Match • Exhibition"
                     active
                     onClick={onPlay}
                  />
                  <MenuButton
                     label="Multiplayer"
                     description="Online • Host & Join"
                     onClick={onMultiplayer}
                  />
                  <MenuButton
                     label="Career Mode"
                     description="Coming Soon • Journey"
                     disabled
                  />
                  <MenuButton
                     label="Settings"
                     description="Controls • Touch Layout"
                     onClick={onSettings}
                  />
                  <MenuButton
                     label="Full Screen"
                     description="Mobile • Immersive Mode"
                     onClick={() => {
                        if (!document.fullscreenElement) {
                           document.documentElement.requestFullscreen().catch(console.error);
                           if (screen.orientation && (screen.orientation as any).lock) {
                              (screen.orientation as any).lock('landscape').catch(console.error);
                           }
                        } else {
                           document.exitFullscreen();
                        }
                     }}
                  />
               </nav>

               <div className="text-slate-500 text-[10px] md:text-xs font-mono border-t border-white/5 pt-4 md:pt-6 shrink-0">
                  <p className="opacity-50">BUILD v1.0.5 MOBILE READY</p>
                  <p className="opacity-30 mt-1">© 2025 WA</p>
               </div>
            </div>

            <div className="hidden md:flex flex-1 flex-col justify-end p-16 relative">
               <div className="absolute top-[15%] right-[10%] select-none pointer-events-none">
                  <span className="text-[25rem] font-black italic leading-none text-white/5 tracking-tighter">25</span>
               </div>

               <div className="mb-12 relative z-20">
                  <div className="flex items-center gap-3 mb-4">
                     <span className="px-3 py-1 bg-red-600 text-white text-xs font-bold uppercase italic tracking-wider skew-x-[-10deg] shadow-lg">
                        Featured
                     </span>
                     <span className="text-slate-400 text-sm font-mono uppercase tracking-widest">Daily Matchup</span>
                  </div>
                  <h2 className="text-5xl font-black text-white mb-4 italic tracking-tight drop-shadow-xl">
                     PURE PHYSICS.<br />NO ASSIST.
                  </h2>
                  <p className="text-slate-300 text-lg max-w-lg leading-relaxed font-light">
                     Experience the most accurate 2D physics sandbox.
                     Master the bounce, calculate the angle, and dominate the pitch.
                  </p>
               </div>

               <div className="flex gap-6">
                  <InfoCard title="TOUCH CONTROLS" subtitle="New Feature" />
                  <InfoCard title="FULL CHANGELOG" subtitle="View History" />
               </div>
            </div>

         </div>
      </div>
   );
};

const MenuButton = ({ label, description, active, disabled, onClick }: any) => (
   <button
      onClick={onClick}
      disabled={disabled}
      className={`group relative flex flex-col items-start justify-center p-4 md:p-6 w-full text-left transition-all duration-200 ease-out
      ${disabled ? 'opacity-40 grayscale cursor-not-allowed' : 'hover:bg-white/5 cursor-pointer hover:pl-8'}
      ${active ? 'bg-gradient-to-r from-red-600/20 to-transparent border-l-4 border-l-red-500' : 'border-l-4 border-l-transparent'}
    `}
   >
      <div className="flex items-baseline gap-3">
         <span className={`text-3xl md:text-4xl font-black italic tracking-tighter transition-colors duration-300
            ${active ? 'text-white scale-105 origin-left drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]' : 'text-slate-400 group-hover:text-white'}
        `}>
            {label}
         </span>
      </div>
      <span className={`text-[8px] md:text-[10px] font-bold tracking-[0.2em] uppercase mt-1 transition-colors
        ${active ? 'text-red-400' : 'text-slate-600 group-hover:text-slate-400'}
     `}>
         {description}
      </span>
   </button>
);

const InfoCard = ({ title, subtitle }: any) => (
   <div className="w-64 bg-slate-800/40 backdrop-blur-sm border-t-2 border-slate-700 hover:border-white/40 transition-all p-5 cursor-pointer group hover:-translate-y-1">
      <span className="block text-xs font-mono text-slate-500 mb-2 uppercase tracking-widest group-hover:text-red-400 transition-colors">{subtitle}</span>
      <span className="block text-xl font-bold text-slate-200 group-hover:text-white italic">{title}</span>
   </div>
);

export default MainMenu;
