
import React, { useEffect, useRef, useState } from 'react';
import {
  FIELD_WIDTH,
  FIELD_HEIGHT,
  GRASS_COLOR,
  LINE_COLOR,
  BORDER_RADIUS,
  GOAL_WIDTH,
  AVATAR_FONT,
  CROWD_BG,
  CROWD_FANS,
  STADIUM_CONCRETE,
  STADIUM_SEATS,
  SKIN_TONES
} from '../constants';
import { GameState, InputState, AppSettings } from '../types';
import { createInitialState, updatePhysics } from '../services/physicsEngine';
import { networkManager } from '../services/NetworkManager';
import { NetworkStatePacket } from '../types_network';


const INITIAL_ZOOM = 1.0;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.1;
const CAMERA_SMOOTHING = 0.08; 

interface GameCanvasProps {
  settings: AppSettings;
  isMultiplayer?: boolean;
  isHost?: boolean;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ settings, isMultiplayer = false, isHost = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const crowdPatternRef = useRef<CanvasPattern | null>(null);

  const [score, setScore] = useState({ red: 0, blue: 0 });
  const [time, setTime] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  
  const cameraPosRef = useRef({ x: 0, y: 0 });
  const targetZoomRef = useRef(INITIAL_ZOOM);
  const currentZoomRef = useRef(INITIAL_ZOOM);

  const gameStateRef = useRef<GameState>(createInitialState());
  const inputsRef = useRef<Record<string, InputState>>({
    'red1': { up: false, down: false, left: false, right: false, kick: false },
    
    'blue1': { up: false, down: false, left: false, right: false, kick: false }
  });

  
  const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 }); 
  const joystickOriginRef = useRef<{ x: number, y: number } | null>(null);
  const joystickBaseRef = useRef<HTMLDivElement>(null);

  
  useEffect(() => {
    const handleResize = () => {
      
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }

      
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isSmall = window.innerWidth < 1024;
      setIsMobile(hasTouch || isSmall);
    };

    window.addEventListener('resize', handleResize);
    handleResize(); 

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  
  useEffect(() => {
    
    const PATTERN_WIDTH = 2048;
    const PATTERN_HEIGHT = 1024;

    const ROW_HEIGHT = 24; 
    const SEAT_WIDTH = 18;

    const offscreen = document.createElement('canvas');
    offscreen.width = PATTERN_WIDTH;
    offscreen.height = PATTERN_HEIGHT;
    const ctx = offscreen.getContext('2d');

    if (ctx) {
      
      ctx.fillStyle = CROWD_BG;
      ctx.fillRect(0, 0, PATTERN_WIDTH, PATTERN_HEIGHT);

      
      
      let currentX = 0;
      const blocks: { type: 'seats' | 'aisle', width: number }[] = [];

      while (currentX < PATTERN_WIDTH) {
        const isSeat = Math.random() > 0.12; 
        
        const width = isSeat
          ? Math.floor(Math.random() * 300 + 120)
          : Math.floor(Math.random() * 30 + 30);

        blocks.push({ type: isSeat ? 'seats' : 'aisle', width });
        currentX += width;
      }

      let xCursor = 0;
      blocks.forEach(block => {
        const { type, width } = block;

        
        if (type === 'aisle') {
          for (let y = 0; y < PATTERN_HEIGHT; y += ROW_HEIGHT) {
            
            ctx.fillStyle = STADIUM_CONCRETE;
            ctx.fillRect(xCursor, y, width, ROW_HEIGHT);

            
            ctx.fillStyle = 'rgba(255,255,255,0.08)';
            ctx.fillRect(xCursor, y, width, 2);

            
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.fillRect(xCursor, y + ROW_HEIGHT - 4, width, 4);
          }
        }
        
        else {
          
          const sectionTeam = Math.random() > 0.7
            ? (Math.random() > 0.5 ? 'red' : 'blue')
            : 'neutral';

          for (let y = 0; y < PATTERN_HEIGHT; y += ROW_HEIGHT) {
            
            ctx.fillStyle = 'rgba(0,0,0,0.15)';
            ctx.fillRect(xCursor, y + ROW_HEIGHT - 8, width, 8);

            for (let s = 0; s < width; s += SEAT_WIDTH) {
              const bx = xCursor + s;
              if (bx + SEAT_WIDTH >= xCursor + width) break;
              if (bx >= PATTERN_WIDTH) break;

              
              
              const seatY = y + 6;
              ctx.fillStyle = STADIUM_SEATS;
              ctx.beginPath();
              
              ctx.moveTo(bx + 2, seatY);
              ctx.quadraticCurveTo(bx + SEAT_WIDTH / 2, seatY - 3, bx + SEAT_WIDTH - 2, seatY);
              
              ctx.lineTo(bx + SEAT_WIDTH - 2, seatY + 10);
              
              ctx.quadraticCurveTo(bx + SEAT_WIDTH / 2, seatY + 13, bx + 2, seatY + 10);
              ctx.fill();

              
              ctx.fillStyle = 'rgba(255,255,255,0.1)';
              ctx.beginPath();
              ctx.moveTo(bx + 3, seatY + 1);
              ctx.quadraticCurveTo(bx + SEAT_WIDTH / 2, seatY - 1, bx + SEAT_WIDTH - 3, seatY + 1);
              ctx.fill();


              
              
              const noise = Math.sin(bx * 0.015) + Math.cos(y * 0.025);
              const density = 0.60 + (noise * 0.15); 

              if (Math.random() < density) {
                
                let color;
                if (sectionTeam === 'red' && Math.random() > 0.15) color = '#E56E56';
                else if (sectionTeam === 'blue' && Math.random() > 0.15) color = '#5689E5';
                else color = CROWD_FANS[Math.floor(Math.random() * CROWD_FANS.length)];

                
                const ox = (Math.random() - 0.5) * 3;
                const oy = (Math.random() - 0.5) * 2;
                const sizeVar = 0.9 + Math.random() * 0.2; 

                const centerX = bx + SEAT_WIDTH / 2 + ox;
                const centerY = y + ROW_HEIGHT - 6 + oy;

                
                ctx.fillStyle = 'rgba(0,0,0,0.4)';
                ctx.beginPath();
                ctx.ellipse(centerX, centerY + 2, 6 * sizeVar, 3 * sizeVar, 0, 0, Math.PI * 2);
                ctx.fill();

                
                ctx.fillStyle = color;
                ctx.beginPath();
                
                ctx.roundRect(centerX - (6 * sizeVar), centerY - (5 * sizeVar), 12 * sizeVar, 8 * sizeVar, 3);
                ctx.fill();

                
                const skinColor = SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)];
                ctx.fillStyle = skinColor;
                ctx.beginPath();
                
                ctx.arc(centerX, centerY - (4 * sizeVar), 3.2 * sizeVar, 0, Math.PI * 2);
                ctx.fill();

                
                if (Math.random() > 0.15) { 
                  ctx.fillStyle = Math.random() > 0.5 ? '#1a1a1a' : (Math.random() > 0.5 ? '#3e2723' : '#5d4037'); 
                  ctx.beginPath();
                  
                  ctx.arc(centerX, centerY - (4.2 * sizeVar), 3.2 * sizeVar, Math.PI, 0);
                  ctx.fill();
                } else if (Math.random() > 0.7) {
                  
                  ctx.fillStyle = color; 
                  ctx.beginPath();
                  ctx.arc(centerX, centerY - (4 * sizeVar), 3.5 * sizeVar, 0, Math.PI * 2);
                  ctx.fill();
                }
              }
            }
          }
          
        }
        xCursor += width;
      });

      crowdPatternRef.current = ctx.createPattern(offscreen, 'repeat');
    }
  }, []);

  
  
  const myPlayerIdRef = useRef<string>('red1');

  useEffect(() => {
    if (isMultiplayer) {
      
      
      
      if (isHost) myPlayerIdRef.current = 'red1';
      else myPlayerIdRef.current = 'blue1';
    } else {
      myPlayerIdRef.current = 'red1';
    }
  }, [isMultiplayer, isHost]);

  useEffect(() => {
    if (!isMultiplayer) return;

    if (isHost) {
      
      networkManager.on('input_received', (data: any) => {
        
        inputsRef.current['blue1'] = data.input;
      });
    } else {
      
    }
  }, [isMultiplayer, isHost]);

  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.code;
      const binds = settings.keybinds;

      
      const targetId = myPlayerIdRef.current;
      if (k === binds.up) inputsRef.current[targetId].up = true;
      if (k === binds.down) inputsRef.current[targetId].down = true;
      if (k === binds.left) inputsRef.current[targetId].left = true;
      if (k === binds.right) inputsRef.current[targetId].right = true;
      if (k === binds.kick) inputsRef.current[targetId].kick = true;

      
      if (isMultiplayer && !isHost) {
        networkManager.sendToHost({ type: 'INPUT', payload: inputsRef.current[targetId] });
      }

      
      if (k === 'NumpadAdd' || k === 'Equal') {
        targetZoomRef.current = Math.min(MAX_ZOOM, targetZoomRef.current + ZOOM_STEP);
      }
      if (k === 'NumpadSubtract' || k === 'Minus') {
        targetZoomRef.current = Math.max(MIN_ZOOM, targetZoomRef.current - ZOOM_STEP);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const k = e.code;
      const binds = settings.keybinds;
      const targetId = myPlayerIdRef.current;

      if (k === binds.up) inputsRef.current[targetId].up = false;
      if (k === binds.down) inputsRef.current[targetId].down = false;
      if (k === binds.left) inputsRef.current[targetId].left = false;
      if (k === binds.right) inputsRef.current[targetId].right = false;
      if (k === binds.kick) inputsRef.current[targetId].kick = false;

      
      if (isMultiplayer && !isHost) {
        networkManager.sendToHost({ type: 'INPUT', payload: inputsRef.current[targetId] });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let animationFrameId: number;

    
    
    const worker = new Worker(new URL('../timer.worker.ts', import.meta.url));

    worker.onmessage = () => {
      

      
      if (!isMultiplayer || isHost) {
        gameStateRef.current = updatePhysics(gameStateRef.current, inputsRef.current);

        
        if (isMultiplayer && isHost) {
          networkManager.broadcast({
            type: 'STATE',
            payload: {
              t: Date.now(),
              discs: gameStateRef.current.discs.map(d => ({
                id: d.id,
                x: d.pos.x,
                y: d.pos.y,
                vx: d.vel.x,
                vy: d.vel.y,
                team: d.team,
                isKicking: d.isKicking
              })),
              score: gameStateRef.current.score,
              time: gameStateRef.current.time
            }
          });
        }
      } else {
        
        const buffer = networkManager.stateBuffer;
        if (buffer.length >= 2) {
          const renderTime = Date.now() - 100;
          let t0 = buffer[0];
          let t1 = buffer[1];
          for (let i = 0; i < buffer.length - 1; i++) {
            if (buffer[i].t <= renderTime && buffer[i + 1].t >= renderTime) {
              t0 = buffer[i];
              t1 = buffer[i + 1];
              break;
            }
          }
          if (t0 && t1 && t1.t > t0.t) {
            const ratio = (renderTime - t0.t) / (t1.t - t0.t);
            const clampedRatio = Math.max(0, Math.min(1, ratio));

            gameStateRef.current.discs = t1.discs.map(d1 => {
              const d0 = t0.discs.find(d => d.id === d1.id) || d1;
              return {
                id: d1.id,
                pos: {
                  x: d0.x + (d1.x - d0.x) * clampedRatio,
                  y: d0.y + (d1.y - d0.y) * clampedRatio
                },
                vel: {
                  x: d0.vx + (d1.vx - d0.vx) * clampedRatio,
                  y: d0.vy + (d1.vy - d0.vy) * clampedRatio
                },
                radius: d1.id === 'ball' ? 10 : 15,
                mass: d1.id === 'ball' ? 1 : 2,
                damping: 0.99,
                bounciness: 0.5,
                color: d1.team === 'red' ? '#E56E56' : (d1.team === 'blue' ? '#5689E5' : '#FFFFFF'),
                team: d1.team,
                isBall: d1.id === 'ball',
                isKicking: d1.isKicking
              };
            });
            gameStateRef.current.score = t1.score;
            gameStateRef.current.time = t1.time;
          }
        }
      }
    };

    worker.postMessage('start');

    
    const renderLoop = () => {
      
      currentZoomRef.current += (targetZoomRef.current - currentZoomRef.current) * 0.1;
      const player = gameStateRef.current.discs.find(d => d.id === myPlayerIdRef.current);
      if (player) {
        const dx = player.pos.x - cameraPosRef.current.x;
        const dy = player.pos.y - cameraPosRef.current.y;
        cameraPosRef.current.x += dx * CAMERA_SMOOTHING;
        cameraPosRef.current.y += dy * CAMERA_SMOOTHING;
      }

      
      setScore({ ...gameStateRef.current.score });
      setTime(gameStateRef.current.time);

      
      render(gameStateRef.current);

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationFrameId);
      worker.postMessage('stop');
      worker.terminate();
    };
  }, [settings]); 

  const render = (state: GameState) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const zoom = currentZoomRef.current;
    const camX = cameraPosRef.current.x;
    const camY = cameraPosRef.current.y;

    ctx.save();

    
    
    ctx.translate(width / 2, height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);

    
    if (crowdPatternRef.current) {
      ctx.fillStyle = crowdPatternRef.current;
      
      const viewW = width / zoom;
      const viewH = height / zoom;
      ctx.fillRect(camX - viewW, camY - viewH, viewW * 2, viewH * 2);

      
      const grad = ctx.createRadialGradient(camX, camY, viewH * 0.4, camX, camY, viewH * 1.2);
      grad.addColorStop(0, 'rgba(15, 23, 42, 0)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.7)');
      ctx.fillStyle = grad;
      ctx.fillRect(camX - viewW, camY - viewH, viewW * 2, viewH * 2);

    } else {
      ctx.fillStyle = '#111';
      const viewW = width / zoom;
      const viewH = height / zoom;
      ctx.fillRect(camX - viewW, camY - viewH, viewW * 2, viewH * 2);
    }

    
    
    ctx.save();
    defineStadiumPath(ctx, 50); 
    ctx.shadowColor = 'black';
    ctx.shadowBlur = 25;
    ctx.fillStyle = STADIUM_CONCRETE;
    ctx.fill();
    ctx.restore();

    
    
    ctx.save();
    defineStadiumPath(ctx); 
    ctx.clip();

    
    drawGrassPattern(ctx, camX, camY, width, height);

    ctx.restore(); 

    
    drawStadiumGeometry(ctx);

    
    state.discs.forEach(disc => {
      
      ctx.beginPath();
      ctx.arc(disc.pos.x + 2, disc.pos.y + 2, disc.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fill();

      
      if (disc.isKicking) {
        ctx.beginPath();
        ctx.arc(disc.pos.x, disc.pos.y, disc.radius + 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fill();
      }

      
      ctx.beginPath();
      ctx.arc(disc.pos.x, disc.pos.y, disc.radius, 0, Math.PI * 2);
      ctx.fillStyle = disc.color;
      ctx.fill();

      
      ctx.lineWidth = 2;
      ctx.strokeStyle = disc.isBall ? '#000000' : '#222222';
      ctx.stroke();

      
      if (disc.isBall) {
        ctx.beginPath();
        ctx.arc(disc.pos.x, disc.pos.y, disc.radius * 0.6, 0, Math.PI * 2);
        ctx.fillStyle = '#e1e1e1';
        ctx.fill();
      }

      
      if (!disc.isBall) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = AVATAR_FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const label = disc.team === 'red' ? 'R' : 'B';
        ctx.fillText(label, disc.pos.x, disc.pos.y + 1);
      }
    });

    ctx.restore();
  };

  
  
  const defineStadiumPath = (ctx: CanvasRenderingContext2D, expand = 0) => {
    const w = FIELD_WIDTH / 2 + expand;
    const h = FIELD_HEIGHT / 2 + expand;
    const r = BORDER_RADIUS + (expand > 0 ? expand / 2 : 0); 
    const goalH = GOAL_WIDTH / 2; 
    const goalBoxDepth = 40 + expand;

    
    
    ctx.beginPath();
    ctx.moveTo(-w + r, -h);
    ctx.lineTo(w - r, -h);
    ctx.arcTo(w, -h, w, -h + r, r); 

    
    if (expand === 0) {
      
      ctx.lineTo(w, -goalH);
      ctx.lineTo(w + 40, -goalH);
      ctx.lineTo(w + 40, goalH);
      ctx.lineTo(w, goalH);
    } else {
      
      ctx.lineTo(w, -goalH - expand);
      ctx.lineTo(w + goalBoxDepth, -goalH - expand);
      ctx.lineTo(w + goalBoxDepth, goalH + expand);
      ctx.lineTo(w, goalH + expand);
    }

    ctx.lineTo(w, h - r);
    ctx.arcTo(w, h, w - r, h, r);   
    ctx.lineTo(-w + r, h);
    ctx.arcTo(-w, h, -w, h - r, r); 

    
    if (expand === 0) {
      ctx.lineTo(-w, goalH);
      ctx.lineTo(-w - 40, goalH);
      ctx.lineTo(-w - 40, -goalH);
      ctx.lineTo(-w, -goalH);
    } else {
      ctx.lineTo(-w, goalH + expand);
      ctx.lineTo(-w - goalBoxDepth, goalH + expand);
      ctx.lineTo(-w - goalBoxDepth, -goalH - expand);
      ctx.lineTo(-w, -goalH - expand);
    }

    ctx.lineTo(-w, -h + r);
    ctx.arcTo(-w, -h, -w + r, -h, r); 
    ctx.closePath();
  };

  const drawGrassPattern = (
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    screenWidth: number,
    screenHeight: number
  ) => {
    
    const EXTENT = 2000;
    ctx.fillStyle = GRASS_COLOR;
    ctx.fillRect(-EXTENT, -EXTENT, EXTENT * 2, EXTENT * 2);

    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    
    for (let i = -EXTENT; i < EXTENT; i += 100) {
      ctx.fillRect(i, -EXTENT, 50, EXTENT * 2);
    }
  };

  const drawStadiumGeometry = (ctx: CanvasRenderingContext2D) => {
    const w = FIELD_WIDTH / 2;
    const h = FIELD_HEIGHT / 2;

    
    const drawNetMesh = (xOffset: number, isLeft: boolean) => {
      const goalH = GOAL_WIDTH / 2;
      const goalDepth = 40;
      const startX = isLeft ? xOffset - goalDepth : xOffset;
      const endX = isLeft ? xOffset : xOffset + goalDepth;

      ctx.beginPath();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';

      
      for (let i = -goalH; i <= goalH; i += 10) {
        ctx.moveTo(startX, i);
        ctx.lineTo(endX, i);
      }
      
      for (let i = startX; i <= endX; i += 10) {
        ctx.moveTo(i, -goalH);
        ctx.lineTo(i, goalH);
      }
      ctx.stroke();
    };
    drawNetMesh(-w, true);
    drawNetMesh(w, false);

    
    ctx.save();
    defineStadiumPath(ctx);
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetY = 4;
    ctx.lineWidth = 5;
    ctx.strokeStyle = LINE_COLOR;
    ctx.stroke();
    ctx.restore();

    
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(0, h);
    ctx.lineWidth = 3;
    ctx.strokeStyle = LINE_COLOR;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, h / 3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2); 
    ctx.fillStyle = LINE_COLOR;
    ctx.fill();

    
    const goalH = GOAL_WIDTH / 2;
    ctx.fillStyle = '#CCCCCC';
    ctx.strokeStyle = '#888888';
    ctx.lineWidth = 1;
    [
      { x: -w, y: -goalH }, { x: -w, y: goalH },
      { x: w, y: -goalH }, { x: w, y: goalH }
    ].forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  };

  const formatTime = (t: number) => {
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  
  const handleJoystickPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const element = joystickBaseRef.current;
    if (!element) return;

    
    element.setPointerCapture(e.pointerId);

    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    joystickOriginRef.current = { x: centerX, y: centerY };

    
    handleJoystickProcess(e.clientX, e.clientY);
  };

  const handleJoystickPointerMove = (e: React.PointerEvent) => {
    if (!joystickOriginRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    handleJoystickProcess(e.clientX, e.clientY);
  };

  const handleJoystickProcess = (clientX: number, clientY: number) => {
    if (!joystickOriginRef.current) return;

    const dx = clientX - joystickOriginRef.current.x;
    const dy = clientY - joystickOriginRef.current.y;

    const angle = Math.atan2(dy, dx);
    const dist = Math.min(Math.sqrt(dx * dx + dy * dy), 40); 

    const kx = Math.cos(angle) * dist;
    const ky = Math.sin(angle) * dist;

    setJoystickPos({ x: kx, y: ky });

    
    const threshold = 10; 
    const targetId = myPlayerIdRef.current;
    inputsRef.current[targetId].up = ky < -threshold;
    inputsRef.current[targetId].down = ky > threshold;
    inputsRef.current[targetId].left = kx < -threshold;
    inputsRef.current[targetId].right = kx > threshold;

    if (isMultiplayer && !isHost) {
      networkManager.sendToHost({ type: 'INPUT', payload: inputsRef.current[targetId] });
    }
  };

  const handleJoystickPointerUp = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    joystickOriginRef.current = null;
    setJoystickPos({ x: 0, y: 0 });
    const targetId = myPlayerIdRef.current;
    inputsRef.current[targetId].up = false;
    inputsRef.current[targetId].down = false;
    inputsRef.current[targetId].left = false;
    inputsRef.current[targetId].right = false;

    if (isMultiplayer && !isHost) {
      networkManager.sendToHost({ type: 'INPUT', payload: inputsRef.current[targetId] });
    }
  };

  const handleKickPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    inputsRef.current[myPlayerIdRef.current].kick = true;
    if (isMultiplayer && !isHost) {
      networkManager.sendToHost({ type: 'INPUT', payload: inputsRef.current[myPlayerIdRef.current] });
    }
  };

  const handleKickPointerUp = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.preventDefault();
    e.stopPropagation();
    inputsRef.current[myPlayerIdRef.current].kick = false;
    if (isMultiplayer && !isHost) {
      networkManager.sendToHost({ type: 'INPUT', payload: inputsRef.current[myPlayerIdRef.current] });
    }
  };

  return (
    <div className="fixed inset-0 w-full h-full bg-[#151b26] overflow-hidden font-sans select-none">

      {}
      <div className="absolute top-4 md:top-8 left-1/2 -translate-x-1/2 flex items-start pointer-events-none z-40 scale-75 md:scale-100 origin-top">
        {}
        <div className="flex items-stretch shadow-[0_8px_20px_rgba(0,0,0,0.6)] transform skew-x-[-10deg] overflow-hidden rounded-sm">

          {}
          <div className="bg-[#E56E56] w-16 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-black/10"></div>
            <span className="text-white font-black italic text-xl transform skew-x-[10deg] drop-shadow-md">RED</span>
          </div>
          <div className="bg-slate-900 w-14 flex items-center justify-center border-r border-slate-800 relative">
            <span className="text-2xl font-black text-white font-['Inter'] transform skew-x-[10deg]">{score.red}</span>
          </div>

          {}
          <div className="bg-slate-950 px-4 py-2 flex items-center justify-center border-x border-slate-800 relative min-w-[5rem]">
            <div className="flex flex-col items-center transform skew-x-[10deg]">
              <span className="text-lg font-mono font-bold text-white tracking-wider">{formatTime(time)}</span>
            </div>
          </div>

          {}
          <div className="bg-slate-900 w-14 flex items-center justify-center border-l border-slate-800 relative">
            <span className="text-2xl font-black text-white font-['Inter'] transform skew-x-[10deg]">{score.blue}</span>
          </div>
          <div className="bg-[#5689E5] w-16 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-black/10"></div>
            <span className="text-white font-black italic text-xl transform skew-x-[10deg] drop-shadow-md">BLU</span>
          </div>

        </div>
      </div>

      {}
      <canvas
        ref={canvasRef}
        className="block outline-none cursor-default"
      />

      {}
      <div className="absolute top-6 right-6 hidden md:block z-30">
        <button
          onClick={() => {
            gameStateRef.current = createInitialState();
            setScore({ red: 0, blue: 0 });
            setTime(0);
          }}
          className="group px-4 py-2 bg-slate-800/90 hover:bg-slate-700 text-slate-400 hover:text-white rounded text-xs font-bold uppercase tracking-wider transition-all border border-slate-600 shadow-lg"
        >
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset
          </span>
        </button>
      </div>

      {}
      {isMobile && (
        <>
          {}
          <div
            ref={joystickBaseRef}
            className="absolute rounded-full bg-white/5 backdrop-blur-sm border border-white/10 touch-none z-50 cursor-pointer"
            style={{
              left: settings.touch.joystick.x,
              bottom: settings.touch.joystick.y,
              width: 128,
              height: 128,
              transform: `scale(${settings.touch.joystick.size})`,
              opacity: settings.touch.joystick.opacity,
              transformOrigin: 'bottom left'
            }}
            onPointerDown={handleJoystickPointerDown}
            onPointerMove={handleJoystickPointerMove}
            onPointerUp={handleJoystickPointerUp}
            onPointerCancel={handleJoystickPointerUp}
            onPointerLeave={handleJoystickPointerUp}
          >
            {}
            <div
              className="absolute w-14 h-14 rounded-full bg-white/80 shadow-[0_0_15px_rgba(255,255,255,0.3)] transition-transform duration-75 ease-out"
              style={{
                top: `calc(50% - 28px + ${joystickPos.y}px)`,
                left: `calc(50% - 28px + ${joystickPos.x}px)`,
                pointerEvents: 'none'
              }}
            />
          </div>

          {}
          <button
            className="absolute rounded-full bg-red-500/20 border-2 border-red-500/50 backdrop-blur-sm active:bg-red-500/60 active:scale-95 transition-all touch-none flex items-center justify-center z-50 cursor-pointer"
            style={{
              right: settings.touch.kick.x,
              bottom: settings.touch.kick.y,
              width: 96,
              height: 96,
              transform: `scale(${settings.touch.kick.size})`,
              opacity: settings.touch.kick.opacity,
              transformOrigin: 'bottom right'
            }}
            onPointerDown={handleKickPointerDown}
            onPointerUp={handleKickPointerUp}
            onPointerCancel={handleKickPointerUp}
            onPointerLeave={handleKickPointerUp}
          >
            <div className="w-20 h-20 rounded-full border border-red-500/30 flex items-center justify-center pointer-events-none">
              <span className="text-white/80 font-black italic text-sm pointer-events-none">KICK</span>
            </div>
          </button>
        </>
      )}
    </div>
  );
};

export default GameCanvas;
