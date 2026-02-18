
import React, { useState, useEffect, useRef } from 'react';
import { AppSettings, Keybinds } from '../types';

interface SettingsMenuProps {
    currentSettings: AppSettings;
    onSave: (settings: AppSettings) => void;
    onBack: () => void;
    isMobile: boolean;
}

const SettingsMenu: React.FC<SettingsMenuProps> = ({ currentSettings, onSave, onBack, isMobile }) => {
    const [localSettings, setLocalSettings] = useState<AppSettings>(JSON.parse(JSON.stringify(currentSettings)));
    const [activeTab, setActiveTab] = useState<'controls' | 'touch'>('controls');
    const [editingKey, setEditingKey] = useState<keyof Keybinds | null>(null);

    
    const [isTouchEditorOpen, setIsTouchEditorOpen] = useState(false);
    const [selectedElement, setSelectedElement] = useState<'joystick' | 'kick' | null>(null);
    const dragRef = useRef<{ startX: number, startY: number, initialX: number, initialY: number } | null>(null);

    
    useEffect(() => {
        if (isMobile) setActiveTab('touch');
    }, [isMobile]);

    const handleKeyRemap = (action: keyof Keybinds) => {
        setEditingKey(action);
    };

    
    useEffect(() => {
        if (editingKey) {
            const handleKeyDown = (e: KeyboardEvent) => {
                e.preventDefault();
                e.stopPropagation(); 
                setLocalSettings(prev => ({
                    ...prev,
                    keybinds: {
                        ...prev.keybinds,
                        [editingKey]: e.code
                    }
                }));
                setEditingKey(null);
            };
            window.addEventListener('keydown', handleKeyDown);
            return () => window.removeEventListener('keydown', handleKeyDown);
        }
    }, [editingKey]);

    const saveAndExit = () => {
        onSave(localSettings);
        onBack();
    };

    

    const handleDragStart = (e: React.PointerEvent, element: 'joystick' | 'kick') => {
        e.preventDefault();
        e.stopPropagation();
        setSelectedElement(element);

        const config = localSettings.touch[element];
        e.currentTarget.setPointerCapture(e.pointerId);

        dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            initialX: config.x,
            initialY: config.y
        };
    };

    const handleDragMove = (e: React.PointerEvent) => {
        if (!dragRef.current || !selectedElement) return;

        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;

        
        const deltaX = selectedElement === 'joystick' ? dx : -dx;
        const deltaY = -dy; 

        const newX = Math.max(0, dragRef.current.initialX + deltaX);
        const newY = Math.max(0, dragRef.current.initialY + deltaY);

        setLocalSettings(prev => ({
            ...prev,
            touch: {
                ...prev.touch,
                [selectedElement]: {
                    ...prev.touch[selectedElement],
                    x: newX,
                    y: newY
                }
            }
        }));
    };

    const handleDragEnd = () => {
        dragRef.current = null;
    };

    const handleSliderChange = (prop: 'size' | 'opacity', val: number) => {
        if (!selectedElement) return;
        setLocalSettings(prev => ({
            ...prev,
            touch: {
                ...prev.touch,
                [selectedElement]: {
                    ...prev.touch[selectedElement],
                    [prop]: val
                }
            }
        }));
    };

    
    if (isTouchEditorOpen) {
        const joyCfg = localSettings.touch.joystick;
        const kickCfg = localSettings.touch.kick;

        return (
            <div className="fixed inset-0 z-[100] bg-[#0f172a] font-['Inter'] select-none touch-none overflow-hidden">

                                <div className="absolute inset-0 opacity-20"
                    style={{
                        backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                    }}>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent pointer-events-none"></div>

                                <div className="absolute inset-4 border-2 border-dashed border-white/10 pointer-events-none rounded-3xl">
                    <span className="absolute top-2 left-4 text-[10px] text-white/30 font-mono uppercase tracking-widest">Safe Zone</span>
                </div>

                                <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center bg-slate-900/80 backdrop-blur-md border-b border-white/5 z-20">
                    <div>
                        <h2 className="text-white font-black italic uppercase text-lg tracking-wider"><span className="text-red-500">TOUCH</span> LAYOUT</h2>
                        <p className="text-[10px] text-slate-400 font-mono">DRAG ELEMENTS TO POSITION • TAP TO EDIT</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setIsTouchEditorOpen(false)}
                            className="px-4 py-2 rounded bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700 transition-colors"
                        >
                            CANCEL
                        </button>
                        <button
                            onClick={() => { setIsTouchEditorOpen(false); onSave(localSettings); }}
                            className="px-6 py-2 rounded bg-red-600 text-white text-xs font-bold hover:bg-red-500 shadow-[0_0_15px_rgba(220,38,38,0.4)] transition-all"
                        >
                            SAVE LAYOUT
                        </button>
                    </div>
                </div>

                                                <div
                    className={`absolute rounded-full flex items-center justify-center cursor-move touch-none transition-all duration-200
                ${selectedElement === 'joystick' ? 'ring-2 ring-yellow-400 ring-offset-2 ring-offset-slate-900 bg-white/10' : 'bg-white/5 hover:bg-white/10'}
            `}
                    style={{
                        left: joyCfg.x,
                        bottom: joyCfg.y,
                        width: 128, height: 128,
                        transform: `scale(${joyCfg.size})`,
                        opacity: selectedElement === 'joystick' ? 1 : joyCfg.opacity, 
                        transformOrigin: 'bottom left'
                    }}
                    onPointerDown={(e) => handleDragStart(e, 'joystick')}
                    onPointerMove={handleDragMove}
                    onPointerUp={handleDragEnd}
                >
                                        <div className="w-16 h-16 rounded-full border-2 border-white/30 flex items-center justify-center">
                        <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                    </div>
                    <span className="absolute -top-6 left-0 text-[10px] font-mono text-white/50 uppercase tracking-widest pointer-events-none">Joystick</span>
                </div>

                                <div
                    className={`absolute rounded-full flex items-center justify-center cursor-move touch-none transition-all duration-200
                ${selectedElement === 'kick' ? 'ring-2 ring-yellow-400 ring-offset-2 ring-offset-slate-900 bg-red-500/20' : 'bg-red-500/10 hover:bg-red-500/20'}
            `}
                    style={{
                        right: kickCfg.x,
                        bottom: kickCfg.y,
                        width: 96, height: 96,
                        transform: `scale(${kickCfg.size})`,
                        opacity: selectedElement === 'kick' ? 1 : kickCfg.opacity,
                        transformOrigin: 'bottom right'
                    }}
                    onPointerDown={(e) => handleDragStart(e, 'kick')}
                    onPointerMove={handleDragMove}
                    onPointerUp={handleDragEnd}
                >
                    <div className="w-20 h-20 rounded-full border-2 border-red-500/30 flex items-center justify-center">
                        <span className="text-white/60 font-black italic text-xs">KICK</span>
                    </div>
                    <span className="absolute -top-6 right-0 text-[10px] font-mono text-white/50 uppercase tracking-widest pointer-events-none">Button</span>
                </div>


                                {selectedElement && (
                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-xl p-4 shadow-2xl z-50 animate-slide-up">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-black italic uppercase text-yellow-400 tracking-wider">
                                EDITING: {selectedElement}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <label className="text-[10px] text-slate-400 font-bold uppercase">Scale</label>
                                    <span className="text-[10px] text-white font-mono">{localSettings.touch[selectedElement].size.toFixed(1)}x</span>
                                </div>
                                <input
                                    type="range" min="0.5" max="2.0" step="0.1"
                                    value={localSettings.touch[selectedElement].size}
                                    onChange={(e) => handleSliderChange('size', parseFloat(e.target.value))}
                                    className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <label className="text-[10px] text-slate-400 font-bold uppercase">Opacity</label>
                                    <span className="text-[10px] text-white font-mono">{Math.round(localSettings.touch[selectedElement].opacity * 100)}%</span>
                                </div>
                                <input
                                    type="range" min="0.1" max="1.0" step="0.1"
                                    value={localSettings.touch[selectedElement].opacity}
                                    onChange={(e) => handleSliderChange('opacity', parseFloat(e.target.value))}
                                    className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
                                />
                            </div>
                        </div>
                    </div>
                )}

            </div>
        );
    }

    
    return (
        <div className="w-full h-full bg-slate-900 font-['Inter'] relative overflow-hidden flex items-center justify-center">

                        <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-black"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-600 to-transparent opacity-50"></div>
                <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[100px]"></div>
                                <div className="absolute inset-0 opacity-[0.15] mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>
            </div>

                        <div className="relative z-10 w-full h-full md:w-[90%] md:h-[85%] flex flex-col md:flex-row bg-black/40 backdrop-blur-sm md:border border-white/5 shadow-2xl overflow-hidden">

                                <div className="w-full md:w-72 bg-slate-950/80 border-b md:border-b-0 md:border-r border-white/5 flex flex-col">
                    <div className="p-8 pb-4">
                        <h1 className="text-3xl font-black italic text-white tracking-tighter leading-none">
                            SYSTEM<br /><span className="text-slate-600">CONFIG</span>
                        </h1>
                        <div className="h-1 w-12 bg-red-600 mt-4 skew-x-[-20deg]"></div>
                    </div>

                    <nav className="flex-1 flex md:flex-col gap-1 px-4 md:px-0 overflow-x-auto md:overflow-visible no-scrollbar">
                        <NavTab
                            label="INPUT MAP"
                            subLabel="Keyboard"
                            active={activeTab === 'controls'}
                            onClick={() => setActiveTab('controls')}
                        />
                        <NavTab
                            label="INTERFACE"
                            subLabel="Touch Layout"
                            active={activeTab === 'touch'}
                            onClick={() => setActiveTab('touch')}
                        />
                    </nav>

                    <div className="p-6 hidden md:block">
                        <button
                            onClick={saveAndExit}
                            className="w-full py-4 bg-white hover:bg-slate-200 text-black font-black italic uppercase tracking-widest transition-colors shadow-lg shadow-white/10 clip-button"
                            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 85%, 95% 100%, 0 100%)' }}
                        >
                            Save Changes
                        </button>
                        <button
                            onClick={onBack}
                            className="w-full mt-3 py-2 text-slate-500 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors"
                        >
                            Discard
                        </button>
                    </div>
                </div>

                                <div className="flex-1 relative overflow-hidden flex flex-col">

                                        <div className="p-8 md:p-12 pb-0">
                        <h2 className="text-4xl font-black text-white/10 uppercase tracking-tighter absolute top-6 right-8 select-none pointer-events-none">
                            {activeTab === 'controls' ? 'KEY_BINDINGS' : 'TOUCH_UI'}
                        </h2>
                    </div>

                                        <div className="flex-1 overflow-y-auto p-6 md:p-12 pt-4">

                                                {activeTab === 'controls' && (
                            <div className="max-w-2xl animate-fade-in">
                                <div className="mb-6">
                                    <p className="text-slate-400 text-sm font-light leading-relaxed max-w-md">
                                        Customize your input scheme. Click any entry to rebind.
                                        Changes are saved locally to your browser profile.
                                    </p>
                                </div>

                                <div className="grid gap-3">
                                                                        <div className="grid grid-cols-2 px-4 py-2 text-[10px] font-mono uppercase tracking-widest text-slate-500 border-b border-white/5">
                                        <span>Action</span>
                                        <span>Bound Key</span>
                                    </div>

                                    {Object.entries(localSettings.keybinds).map(([action, code]) => {
                                        const isEditing = editingKey === action;
                                        return (
                                            <div
                                                key={action}
                                                onClick={() => handleKeyRemap(action as keyof Keybinds)}
                                                className={`group grid grid-cols-2 items-center p-4 border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] cursor-pointer transition-all duration-200
                                            ${isEditing ? 'border-red-500 bg-red-500/10 shadow-[0_0_20px_rgba(220,38,38,0.2)]' : ''}
                                        `}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-1.5 h-1.5 rounded-full ${isEditing ? 'bg-red-500 animate-ping' : 'bg-slate-600 group-hover:bg-white'}`}></div>
                                                    <span className={`font-bold uppercase tracking-wider text-sm ${isEditing ? 'text-red-400' : 'text-slate-300 group-hover:text-white'}`}>
                                                        {action}
                                                    </span>
                                                </div>

                                                <div className="flex justify-start">
                                                    {isEditing ? (
                                                        <span className="text-red-500 font-black italic tracking-widest animate-pulse">PRESS ANY KEY_</span>
                                                    ) : (
                                                        <code className="px-3 py-1 bg-black/40 border border-white/10 rounded text-xs text-slate-400 font-mono group-hover:text-white group-hover:border-white/30 transition-colors">
                                                            {formatKeyDisplay(code as string)}
                                                        </code>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                                                {activeTab === 'touch' && (
                            <div className="h-full flex flex-col justify-center items-center animate-fade-in">

                                <div className="w-full max-w-lg border border-white/10 bg-slate-900/50 p-8 md:p-12 relative overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-red-600"></div>
                                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-600 to-transparent opacity-50"></div>

                                    <div className="relative z-10">
                                        <h3 className="text-2xl font-black italic text-white mb-2">LAYOUT EDITOR</h3>
                                        <p className="text-slate-400 text-sm mb-8">
                                            Enter the visual editor to reposition and resize the on-screen joystick and buttons.
                                        </p>

                                        <div className="flex gap-4">
                                            <button
                                                onClick={() => setIsTouchEditorOpen(true)}
                                                className="px-8 py-4 bg-red-600 hover:bg-red-500 text-white font-black italic tracking-widest uppercase shadow-[0_10px_20px_rgba(220,38,38,0.3)] hover:shadow-[0_10px_30px_rgba(220,38,38,0.5)] hover:-translate-y-1 transition-all"
                                            >
                                                Open Editor
                                            </button>
                                        </div>
                                    </div>

                                                                        <div className="absolute -right-4 -bottom-8 opacity-10 group-hover:opacity-20 transition-opacity duration-500">
                                        <svg className="w-48 h-48 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.5} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                </div>

                            </div>
                        )}

                    </div>

                                        <div className="md:hidden p-4 border-t border-white/10 bg-black/40 backdrop-blur flex gap-3">
                        <button onClick={onBack} className="flex-1 py-3 rounded bg-slate-800 text-slate-300 font-bold uppercase text-xs">Back</button>
                        <button onClick={saveAndExit} className="flex-1 py-3 rounded bg-white text-black font-bold uppercase text-xs">Save</button>
                    </div>

                </div>
            </div>
        </div>
    );
};



const NavTab = ({ label, subLabel, active, onClick }: any) => (
    <button
        onClick={onClick}
        className={`group relative md:w-full text-left p-4 md:px-8 md:py-6 transition-all duration-300 border-b-2 md:border-b-0 md:border-l-4
            ${active
                ? 'border-red-600 bg-gradient-to-r from-red-600/10 to-transparent'
                : 'border-transparent hover:bg-white/[0.03]'}
        `}
    >
        <span className={`block text-xs font-mono uppercase tracking-widest mb-1 transition-colors ${active ? 'text-red-500' : 'text-slate-500 group-hover:text-slate-400'}`}>
            {subLabel}
        </span>
        <span className={`block text-lg md:text-xl font-black italic tracking-tight transition-all ${active ? 'text-white translate-x-2' : 'text-slate-400 group-hover:text-slate-200'}`}>
            {label}
        </span>
    </button>
);

const formatKeyDisplay = (code: string) => {
    return code.replace('Key', '').replace('Digit', '').replace('Arrow', '');
};

export default SettingsMenu;
