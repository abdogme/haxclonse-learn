
export interface PeerMessage {
    type: 'JOIN' | 'WELCOME' | 'INPUT' | 'STATE' | 'CHAT' | 'LEAVE' | 'START' | 'PAUSE' | 'STOP' | 'KICK_PLAYER' | 'ROOM_UPDATE';
    payload: any;
}

export interface NetworkStatePacket {
    t: number;
    discs: {
        id: string;
        x: number;
        y: number;
        vx: number;
        vy: number;
        team: 'red' | 'blue';
        isKicking: boolean;
    }[];
    score: { red: number; blue: number };
    time: number;
}

export interface NetworkInputPacket {
    seq: number;
    input: {
        up: boolean;
        down: boolean;
        left: boolean;
        right: boolean;
        kick: boolean;
    };
}

export interface PlayerProfile {
    id: string;
    name: string;
    team: 'red' | 'blue' | 'spectator';
    isHost: boolean;
    ping?: number;
}

export interface RoomState {
    players: PlayerProfile[];
    status: 'LOBBY' | 'PLAYING';
}

export interface RoomInfo {
    code: string;
    hostName: string;
    players: PlayerProfile[];
    status: 'waiting' | 'playing' | 'paused';
}
