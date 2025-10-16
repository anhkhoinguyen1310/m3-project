import Fastify from 'fastify';
import cors from '@fastify/cors';
import { Server as SocketIOServer } from 'socket.io';
import dotenv from 'dotenv';
import type {
    ClientToServerEvents,
    ServerToClientEvents,
    FollowUpPayload,
    AgentQuestions,
} from '@m3-app/shared';
import { validateFollowUpPayload } from '@m3-app/shared';
import { generateClarifyingQuestions } from './openai.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const PORT = parseInt(process.env.PORT || '3000', 10);
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
    console.error('❌ OPENAI_API_KEY is required');
    process.exit(1);
}

// ============================================================================
const fastify = Fastify({
    logger: true,
});

await fastify.register(cors, {
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    credentials: true,
});

// Health check endpoint
fastify.get('/health', async () => {
    return { ok: true };
});


// Socket.IO Setup

const io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents>(
    fastify.server,
    {
        cors: {
            origin: ['http://localhost:5173', 'http://localhost:5174'],
            credentials: true,
        },
        transports: ['websocket', 'polling'],
    }
);

// Track processed message IDs to prevent duplicates
const processedMessages = new Set<string>();

io.on('connection', (socket) => {
    const clientId = socket.id;
    fastify.log.info(`🔌 Client connected: ${clientId}`);

    socket.on('followup:create', async (payload: FollowUpPayload) => {
        fastify.log.info(`📨 Received followup:create from ${clientId}`, payload);

        // Create unique message ID
        const messageId = `${payload.createdAt}-${payload.items.join(',')}`;

        // Check for duplicates
        if (processedMessages.has(messageId)) {
            fastify.log.warn(`⚠️ Duplicate message detected: ${messageId}`);
            socket.emit('ack', { success: true, messageId });
            return;
        }

        // Validate payload
        const validation = validateFollowUpPayload(payload);
        if (!validation.valid) {
            fastify.log.warn(`❌ Validation failed: ${validation.error}`);
            socket.emit('error', {
                message: validation.error || 'Invalid payload',
                code: 'VALIDATION_ERROR',
            });
            return;
        }

        // Mark as processed
        processedMessages.add(messageId);

        // Acknowledge receipt
        socket.emit('ack', { success: true, messageId });

        try {
            // Generate clarifying questions using OpenAI
            const questionsText = await generateClarifyingQuestions(payload.items);

            const response: AgentQuestions = {
                text: questionsText,
                createdAt: Date.now(),
            };

            // Broadcast to all connected clients
            io.emit('agent:questions', response);
            fastify.log.info(`✅ Broadcast agent:questions to all clients`);

            // Clean up old message IDs (keep last 100)
            if (processedMessages.size > 100) {
                const entries = Array.from(processedMessages);
                processedMessages.clear();
                entries.slice(-50).forEach((id) => processedMessages.add(id));
            }
        } catch (error) {
            fastify.log.error(`❌ Error generating questions:`, error);
            socket.emit('error', {
                message: 'Failed to generate clarifying questions',
                code: 'GENERATION_ERROR',
            });
        }
    });

    socket.on('disconnect', () => {
        fastify.log.info(`🔌 Client disconnected: ${clientId}`);
    });
});

// ============================================================================
// Start Server
// ============================================================================

const start = async () => {
    try {
        await fastify.listen({ port: PORT, host: '0.0.0.0' });
        console.log(`
             HTTP API:     http://localhost:${PORT}                       
             WebSocket:    ws://localhost:${PORT}                          
             Health Check: http://localhost:${PORT}/health

    `);
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

start();
