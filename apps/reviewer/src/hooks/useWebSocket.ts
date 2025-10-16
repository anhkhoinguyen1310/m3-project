import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import type {
    ClientToServerEvents,
    ServerToClientEvents,
    ConnectionStatus,
} from '@m3-app/shared';

const SOCKET_URL = 'http://localhost:3000';

export function useWebSocket() {
    const [status, setStatus] = useState<ConnectionStatus>('disconnected');
    const [error, setError] = useState<string | null>(null);
    const socketRef = useRef<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null);

    useEffect(() => {
        setStatus('connecting');

        const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        socketRef.current = socket;

        socket.on('connect', () => {
            console.log('✅ Connected to server');
            setStatus('connected');
            setError(null);
        });

        socket.on('disconnect', () => {
            console.log('❌ Disconnected from server');
            setStatus('disconnected');
        });

        socket.on('error', (err) => {
            console.error('❌ Socket error:', err);
            setError(err.message);
            setStatus('error');
        });

        socket.on('ack', (data) => {
            console.log('✅ Server acknowledged:', data);
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    const sendFollowUp = (items: string[]) => {
        if (!socketRef.current || status !== 'connected') {
            console.error('Cannot send: socket not connected');
            return;
        }

        socketRef.current.emit('followup:create', {
            items,
            createdAt: Date.now(),
        });
    };

    return { status, error, sendFollowUp };
}
