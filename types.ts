
export interface Vector {
  x: number;
  y: number;
}

export interface Disc {
  id: string;
  pos: Vector;
  vel: Vector;
  radius: number;
  mass: number;
  damping: number;
  bounciness: number; 
  color: string;
  isBall?: boolean;
  isKicking?: boolean; 
  team?: 'red' | 'blue' | 'spectator';
}

export interface Segment {
  p1: Vector;
  p2: Vector;
  bounciness: number; 
  visible: boolean;
}

export interface Goal {
  p1: Vector;
  p2: Vector;
  team: 'red' | 'blue';
}

export interface GameState {
  discs: Disc[];
  segments: Segment[];
  goals: Goal[];
  score: { red: number; blue: number };
  time: number;
  isPlaying: boolean;
}

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  kick: boolean;
}



export interface Keybinds {
  up: string;
  down: string;
  left: string;
  right: string;
  kick: string;
}

export interface TouchControlConfig {
  x: number; 
  y: number; 
  size: number; 
  opacity: number; 
}

export interface AppSettings {
  keybinds: Keybinds;
  touch: {
    joystick: TouchControlConfig;
    kick: TouchControlConfig;
  };
}
