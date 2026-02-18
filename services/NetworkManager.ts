
// todo : skidding Pass buffer through oc.Ls() → internal hash mixer (nar anti desync method)
import Peer, { DataConnection } from 'peerjs';
import { PeerMessage, PlayerProfile, NetworkStatePacket, NetworkInputPacket } from '../types_network';

type NetworkEventHandler = (type: string, data: any) => void;

export class NetworkManager {
    private peer: Peer | null = null;
    private connections: Map<string, DataConnection> = new Map(); //peers mapping
    private hostConnection: DataConnection | null = null;

    private listeners: NetworkEventHandler[] = [];

    public myId: string = '';
    public myName: string = 'Player';
    public isHost: boolean = false;


    public stateBuffer: NetworkStatePacket[] = [];

    constructor() { }

    public initialize(name: string): Promise<string> {
        this.myName = name;
        return new Promise((resolve, reject) => {
            this.peer = new Peer();

            this.peer.on('open', (id) => {
                this.myId = id;
                console.log('Connected to PeerJS server :littletoto: My ID:', id);
                resolve(id);
            });

            this.peer.on('connection', (conn) => {
                this.handleIncomingConnection(conn);
            });

            this.peer.on('error', (err) => {
                console.error('PeerJS Error:', err);
                this.emit('error', err);
            });
        });
    }

    public createRoom() {
        this.isHost = true;
        this.emit('room_created', { roomId: this.myId });
    }

    public joinRoom(hostId: string) {
        this.isHost = false;
        if (!this.peer) return;

        const conn = this.peer.connect(hostId, {
            reliable: true
        });

        conn.on('open', () => {
            this.hostConnection = conn;
            console.log('Connected to Host:', hostId);


            this.sendToHost({
                type: 'JOIN',
                payload: { name: this.myName }
            });

            this.setupConnectionListeners(conn);
        });

        conn.on('error', (err) => {
            console.error("Connection to host failed", err);
            this.emit('error', 'cant connect to host a7a');
        });
    }

    private handleIncomingConnection(conn: DataConnection) {
        if (!this.isHost) {
            conn.close();
            return;
        }

        console.log('Incoming connection from:', conn.peer);

        conn.on('open', () => {
            this.connections.set(conn.peer, conn);
            this.setupConnectionListeners(conn);
        });
    }

    private setupConnectionListeners(conn: DataConnection) {
        conn.on('data', (data: any) => {
            const msg = data as PeerMessage;
            this.handleMessage(conn, msg);
        });

        conn.on('close', () => {
            console.log('Connection closed:', conn.peer);
            this.connections.delete(conn.peer);
            this.emit('player_left', conn.peer);
        });
    }

    private handleMessage(conn: DataConnection, msg: PeerMessage) {
        switch (msg.type) {
            case 'JOIN':
                if (this.isHost) {
                    this.emit('player_joined', { id: conn.peer, name: msg.payload.name, conn });
                    this.sendTo(conn.peer, {
                        type: 'WELCOME',
                        payload: {
                            roomId: this.myId,
                            isHost: false
                        }
                    });
                }
                break;

            case 'WELCOME':
                if (!this.isHost) {
                    this.emit('room_joined', msg.payload);
                }
                break;

            case 'STATE':
                if (!this.isHost) {
                    this.onServerState(msg.payload);
                }
                break;

            case 'INPUT':
                if (this.isHost) {
                    this.emit('input_received', { id: conn.peer, input: msg.payload });
                }
                break;

            case 'ROOM_UPDATE':
                this.emit('room_update', msg.payload);
                break;

            case 'START':
            case 'PAUSE':
            case 'STOP':
                this.emit('game_status_change', { status: msg.type, payload: msg.payload });
                break;

            default:
                console.log('Unknown message:', msg);
        }
    }



    public sendToHost(msg: PeerMessage) {
        if (this.hostConnection && this.hostConnection.open) {
            this.hostConnection.send(msg);
        }
    }

    public sendTo(peerId: string, msg: PeerMessage) {
        const conn = this.connections.get(peerId);
        if (conn && conn.open) {
            conn.send(msg);
        }
    }

    public broadcast(msg: PeerMessage, excludeId?: string) {
        this.connections.forEach((conn, id) => {
            if (id !== excludeId && conn.open) {
                conn.send(msg);
            }
        });
    }



    private onServerState(packet: NetworkStatePacket) {

        packet.t = Date.now();


        this.stateBuffer.push(packet);

        if (this.stateBuffer.length > 20) {
            this.stateBuffer.shift();
        }
    }


    public on(event: string, handler: (data: any) => void) {
        (this as any)[`on_${event}`] = handler;
    }

    private emit(event: string, data: any) {
        const handler = (this as any)[`on_${event}`];
        if (handler) handler(data);
    }

    public cleanup() {
        this.peer?.destroy();
        this.connections.clear();
        this.hostConnection = null;
    }
}

export const networkManager = new NetworkManager();
