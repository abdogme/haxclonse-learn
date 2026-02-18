
import React, { useState, useEffect } from 'react';
import { networkManager } from '../services/NetworkManager';
import { PlayerProfile, RoomState } from '../types_network';
import { motion, Reorder } from 'framer-motion';

interface MultiplayerMenuProps {
    onStartGame: (isHost: boolean) => void;
    onBack: () => void;
}

const MultiplayerMenu: React.FC<MultiplayerMenuProps> = ({ onStartGame, onBack }) => {
    const [step, setStep] = useState<'name' | 'mode' | 'lobby'>('name');
    const [name, setName] = useState('');
    const [mode, setMode] = useState<'host' | 'join' | null>(null);
    const [roomCode, setRoomCode] = useState('');
    const [status, setStatus] = useState('');
    const [players, setPlayers] = useState<PlayerProfile[]>([]);
    const [myId, setMyId] = useState('');
    const [copied, setCopied] = useState(false);

    const isHost = mode === 'host';

    useEffect(() => {
        
        networkManager.on('room_created', (data: any) => {
            setMyId(data.roomId);
            const initialPlayers: PlayerProfile[] = [{ id: data.roomId, name: name, team: 'red', isHost: true }];
            setPlayers(initialPlayers);
            setStatus('WAITING FOR PLAYERS');
        });

        networkManager.on('player_joined', (data: any) => {
            if (isHost) {
                setPlayers(prev => {
                    const newPlayers = [...prev, { id: data.id, name: data.name, team: 'spectator', isHost: false }];
                    setTimeout(() => {
                        networkManager.broadcast({ type: 'ROOM_UPDATE', payload: { players: newPlayers, status: 'LOBBY' } });
                    }, 500);
                    return newPlayers;
                });
            }
        });

        networkManager.on('room_joined', (data: any) => {
            setMyId(data.roomId);
            setStep('lobby');
            setStatus('CONNECTED');
        });

        networkManager.on('room_update', (data: RoomState) => {
            setPlayers(data.players);
        });

        networkManager.on('game_status_change', (data: any) => {
            if (data.status === 'START') {
                onStartGame(false);
            }
        });

        networkManager.on('error', (err: any) => {
            setStatus(`ERROR: ${err}`);
        });

        return () => {
            
        };
    }, [name, onStartGame, isHost]);

    const handleInit = async () => {
        if (!name.trim()) return;
        await networkManager.initialize(name);
        setStep('mode');
    };

    const handleHost = () => {
        setMode('host');
        setStep('lobby');
        networkManager.createRoom();
    };

    const handleJoinMode = () => {
        setMode('join');
        setStep('lobby');
    };

    const connectToRoom = () => {
        if (!roomCode) return;
        setStatus('CONNECTING...');
        networkManager.joinRoom(roomCode);
    };

    const startGame = () => {
        networkManager.broadcast({ type: 'START', payload: {} });
        onStartGame(true);
    };

    const movePlayer = (playerId: string, team: 'red' | 'blue' | 'spectator') => {
        if (!isHost) return;
        const newPlayers = players.map(p => p.id === playerId ? { ...p, team } : p);
        setPlayers(newPlayers);
        networkManager.broadcast({ type: 'ROOM_UPDATE', payload: { players: newPlayers, status: 'LOBBY' } });
    };

    const copyCode = () => {
        navigator.clipboard.writeText(myId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    

    const renderNameStep = () => (
        <div className="flex flex-col items-center justify-center h-full w-full animate-in fade-in zoom-in-95 duration-500 px-4">
            <h1 className="text-4xl md:text-8xl font-black italic tracking-tighter text-white mb-8 md:mb-12 drop-shadow-2xl text-center">
                WHO ARE <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-600">YOU?</span>
            </h1>

            <div className="relative w-full max-w-md group">
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleInit()}
                    className="w-full bg-transparent border-b-4 border-white/20 focus:border-red-500 text-center text-3xl md:text-5xl font-black italic uppercase text-white py-4 outline-none transition-all placeholder:text-white/10"
                    placeholder="ENTER NAME"
                    autoFocus
                />
                <div className="absolute bottom-0 left-0 w-full h-1 bg-red-500 transform scale-x-0 group-focus-within:scale-x-100 transition-transform duration-500 origin-center"></div>
            </div>

            <button
                onClick={handleInit}
                disabled={!name}
                className="mt-8 md:mt-12 px-8 md:px-12 py-4 bg-white text-black font-black italic text-lg md:text-xl uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all disabled:opacity-0 disabled:translate-y-4 rounded-sm skew-x-[-10deg]"
            >
                Confirm Identity
            </button>
        </div>
    );

    const renderModeStep = () => (
        <div className="flex flex-col md:flex-row w-full h-full">
                        <div
                onClick={handleHost}
                className="flex-1 relative group cursor-pointer overflow-hidden transition-all duration-500 hover:flex-[1.5] border-b md:border-b-0 md:border-r border-white/10 min-h-[50vh] md:min-h-0"
            >
                <div className="absolute inset-0 bg-slate-900 group-hover:bg-red-600 transition-colors duration-500"></div>
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>

                <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-8">
                    <span className="text-6xl md:text-9xl font-black italic text-white/10 group-hover:text-white/20 transition-colors duration-500 absolute scale-150 select-none">HOST</span>
                    <h2 className="text-4xl md:text-7xl font-black italic text-white tracking-tighter z-10 group-hover:scale-110 transition-transform duration-300">CREATE</h2>
                    <p className="text-white/50 font-mono text-xs md:text-sm mt-4 tracking-widest uppercase group-hover:text-white">Start a new lobby</p>
                </div>
            </div>

                        <div
                onClick={handleJoinMode}
                className="flex-1 relative group cursor-pointer overflow-hidden transition-all duration-500 hover:flex-[1.5] min-h-[50vh] md:min-h-0"
            >
                <div className="absolute inset-0 bg-slate-900 group-hover:bg-blue-600 transition-colors duration-500"></div>
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>

                <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-8">
                    <span className="text-6xl md:text-9xl font-black italic text-white/10 group-hover:text-white/20 transition-colors duration-500 absolute scale-150 select-none">JOIN</span>
                    <h2 className="text-4xl md:text-7xl font-black italic text-white tracking-tighter z-10 group-hover:scale-110 transition-transform duration-300">CONNECT</h2>
                    <p className="text-white/50 font-mono text-xs md:text-sm mt-4 tracking-widest uppercase group-hover:text-white">Enter existing code</p>
                </div>
            </div>
        </div>
    );

    
    const TeamColumn = ({ team, title, colorClass, bgClass }: { team: 'red' | 'blue' | 'spectator', title: string, colorClass: string, bgClass: string }) => {
        const teamPlayers = players.filter(p => p.team === team);

        return (
            <div
                className={`flex flex-col rounded-2xl p-4 border border-white/10 relative transition-colors min-h-[150px] md:min-h-[300px] ${bgClass}`}
                onPointerUp={(e) => {
                    
                }}
            >
                <h3 className={`${colorClass} font-black italic text-2xl uppercase tracking-tighter mb-4 text-center z-10 pointer-events-none`}>{title}</h3>

                <div className="space-y-3 flex-1 z-10">
                    {teamPlayers.map(p => (
                        <motion.div
                            key={p.id}
                            layoutId={p.id}
                            drag={isHost}
                            dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                            dragElastic={0.1}
                            dragMomentum={false}
                            whileDrag={{ scale: 1.1, zIndex: 9999, cursor: 'grabbing', opacity: 0.9 }}
                            onDragEnd={(e, info) => {
                                if (!isHost) return;

                                const x = info.point.x;
                                const y = info.point.y;
                                const width = window.innerWidth;
                                const isMobile = width < 768;

                                if (isMobile) {
                                    
                                    const element = document.elementFromPoint(x, y);
                                    const targetZone = element?.closest('[data-team]');
                                    if (targetZone) {
                                        const newTeam = targetZone.getAttribute('data-team') as 'red' | 'blue' | 'spectator';
                                        if (newTeam && newTeam !== p.team) {
                                            movePlayer(p.id, newTeam);
                                        }
                                    }
                                } else {
                                    
                                    if (x < width / 3) {
                                        if (p.team !== 'red') movePlayer(p.id, 'red');
                                    } else if (x > (width / 3) * 2) {
                                        if (p.team !== 'blue') movePlayer(p.id, 'blue');
                                    } else {
                                        if (p.team !== 'spectator') movePlayer(p.id, 'spectator');
                                    }
                                }
                            }}
                            className={`p-4 rounded-xl shadow-lg cursor-grab active:cursor-grabbing flex items-center justify-between backdrop-blur-md border border-white/10 relative
                            ${p.team === 'red' ? 'bg-red-600 text-white' :
                                    p.team === 'blue' ? 'bg-blue-600 text-white' :
                                        'bg-slate-700 text-slate-200'}
                        `}
                        >
                            <div className="flex items-center gap-3 pointer-events-none">
                                <div className="w-8 h-8 rounded-full bg-black/20 flex items-center justify-center font-black text-xs">
                                    {p.name.charAt(0).toUpperCase()}
                                </div>
                                <span className="font-bold uppercase tracking-wide">{p.name}</span>
                            </div>
                            {isHost && (
                                <svg className="w-5 h-5 opacity-50 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            )}
                        </motion.div>
                    ))}
                    {teamPlayers.length === 0 && (
                        <div className="text-center text-white/20 font-mono text-xs uppercase py-8 border-2 border-dashed border-white/5 rounded-xl pointer-events-none">
                            Empty Zone
                        </div>
                    )}
                </div>

                                <div className="absolute inset-0 z-0 bg-transparent" data-team={team}></div>
            </div>
        );
    };

    const renderLobbyStep = () => (
        <div className="w-full h-full flex flex-col p-4 md:p-8 relative overflow-hidden">

                        <div className="flex flex-col md:flex-row justify-between items-center mb-4 md:mb-8 gap-4 shrink-0">
                <div>
                    <h2 className="text-3xl md:text-4xl font-black italic text-white tracking-tighter">LOBBY</h2>
                    <div className="text-slate-400 font-mono text-xs uppercase tracking-widest mt-1">
                        STATUS: <span className="text-white font-bold">{status}</span>
                    </div>
                </div>

                {isHost && (
                    <div className="flex items-center gap-4 bg-slate-800/50 p-3 rounded-lg border border-white/10">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">ROOM CODE</span>
                        <div
                            onClick={copyCode}
                            className="text-xl font-mono font-bold text-white cursor-pointer hover:text-red-400 transition-colors flex items-center gap-2"
                        >
                            {myId || '...'}
                            <svg className="w-4 h-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                        </div>
                        {copied && <span className="text-green-500 text-xs font-bold uppercase animate-bounce">COPIED!</span>}
                    </div>
                )}
            </div>

                                    <div className="flex-1 overflow-y-auto md:overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-24 md:pb-0 md:h-full">
                    <TeamColumn team="red" title="RED TEAM" colorClass="text-red-500" bgClass="bg-red-900/10 border-red-500/20" />
                    <TeamColumn team="spectator" title="SPECTATORS" colorClass="text-slate-400" bgClass="bg-slate-800/30 border-white/10" />
                    <TeamColumn team="blue" title="BLUE TEAM" colorClass="text-blue-500" bgClass="bg-blue-900/10 border-blue-500/20" />
                </div>
            </div>

                        <div className="fixed bottom-0 left-0 w-full p-4 bg-slate-900/80 backdrop-blur-lg border-t border-white/10 md:static md:bg-transparent md:border-0 md:p-0 md:mt-6 z-50">
                {isHost ? (
                    <button
                        onClick={startGame}
                        disabled={players.filter(p => p.team === 'red').length === 0 || players.filter(p => p.team === 'blue').length === 0}
                        className="w-full py-4 bg-white text-black font-black italic text-xl uppercase tracking-widest hover:bg-green-500 hover:text-white transition-all disabled:opacity-20 disabled:cursor-not-allowed skew-x-[-10deg] shadow-lg"
                    >
                        START MATCH
                    </button>
                ) : (
                    mode === 'join' && !players.find(p => p.team === 'red') ? (
                        <div className="bg-slate-800/50 backdrop-blur-md p-4 rounded-xl border border-white/10">
                            <input
                                type="text"
                                value={roomCode}
                                onChange={(e) => setRoomCode(e.target.value)}
                                className="w-full bg-black/30 border border-white/10 focus:border-blue-500 p-3 text-center font-mono text-lg text-white outline-none rounded mb-3"
                                placeholder="PASTE ROOM CODE"
                            />
                            <button
                                onClick={connectToRoom}
                                disabled={!roomCode}
                                className="w-full py-3 bg-blue-600 text-white font-black italic text-lg uppercase tracking-widest hover:bg-blue-500 transition-all disabled:opacity-50 skew-x-[-10deg]"
                            >
                                CONNECT
                            </button>
                        </div>
                    ) : (
                        <div className="text-center text-slate-500 font-mono text-xs uppercase tracking-widest animate-pulse py-4">
                            Waiting for host to start...
                        </div>
                    )
                )}
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 bg-[#0f172a] font-['Inter'] overflow-hidden">
                        <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800/50 via-slate-900 to-black"></div>
                <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 brightness-100 contrast-150"></div>
            </div>

                        <button
                onClick={onBack}
                className="absolute top-4 md:top-8 left-4 md:left-8 z-50 flex items-center gap-2 text-slate-500 hover:text-white transition-colors group"
            >
                <svg className="w-6 h-6 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span className="font-bold uppercase tracking-widest text-sm hidden md:inline">BACK</span>
            </button>

                        <div className="relative z-10 w-full h-full">
                {step === 'name' && renderNameStep()}
                {step === 'mode' && renderModeStep()}
                {step === 'lobby' && renderLobbyStep()}
            </div>
        </div>
    );
};

export default MultiplayerMenu;
