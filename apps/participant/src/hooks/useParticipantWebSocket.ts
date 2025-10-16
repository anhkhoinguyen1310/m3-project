import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import type {
    ClientToServerEvents,
    ServerToClientEvents,
    ConnectionStatus,
    AgentQuestions,
} from '@m3-app/shared';

const SOCKET_URL = 'http://localhost:3000';

export function useParticipantWebSocket() {
    const [status, setStatus] = useState<ConnectionStatus>('disconnected');
    const [questions, setQuestions] = useState<AgentQuestions[]>([]);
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
            console.log('✅ Participant connected to server');
            setStatus('connected');
        });

        socket.on('disconnect', () => {
            console.log('❌ Participant disconnected from server');
            setStatus('disconnected');
        });

        socket.on('agent:questions', (payload: AgentQuestions) => {
            console.log('📩 Received questions:', payload);
            setQuestions((prev) => [...prev, payload]);
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    return { status, questions };
}
