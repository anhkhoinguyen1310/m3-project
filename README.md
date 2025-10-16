# M3 App - Real-Time Voice Clarification System

A real-time web application with two frontends and one backend where a Reviewer speaks a short list of items and a Participant hears polite clarifying questions generated from that list.

## 🏗️ Architecture

```
m3-app/
├── apps/
│   ├── reviewer/          # Frontend A: Voice input from reviewer
│   └── participant/       # Frontend B: Listen & display questions
├── services/
│   └── server/           # Backend: Fastify + Socket.IO + OpenAI
└── packages/
    └── shared/           # Shared TypeScript types
```

## 🚀 Features

### Reviewer Frontend (Port 5173)
- 🎤 **Voice Input**: Browser-based speech recognition (Web Speech API)
- ⌨️ **Text Fallback**: Manual text input for comma-separated items
- 🔄 **Real-time Status**: WebSocket connection status indicator
- ✅ **Acknowledgment**: Visual confirmation of sent items

### Participant Frontend (Port 5174)
- 🔌 **Real-time Updates**: Auto-connect via WebSocket
- 💬 **Question Feed**: Displays clarifying questions in a chat-like interface
- 🔊 **Text-to-Speech**: Automatically speaks questions aloud
- 🚫 **No Overlap**: Queued speech prevents overlapping audio

### Backend Server (Port 3000)
- ⚡ **Fastify**: High-performance HTTP server
- 🔌 **Socket.IO**: WebSocket communication
- 🤖 **OpenAI Integration**: GPT-4o-mini for generating clarifying questions
- ✅ **Validation**: Item limits (max 8 items, 300 chars total)
- 🔒 **Deduplication**: Prevents duplicate message processing

## 📋 Prerequisites

- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0
- **OpenAI API Key**: Get one from [OpenAI Platform](https://platform.openai.com/)

## 🛠️ Setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd m3-app
```

### 2. Install dependencies

```bash
npm install
```

This will install all dependencies for all workspaces (server, reviewer, participant, shared).

### 3. Configure environment variables

Create a `.env` file in `services/server/`:

```bash
cp services/server/.env.example services/server/.env
```

Edit `services/server/.env` and add your OpenAI API key:

```env
OPENAI_API_KEY=sk-your-actual-api-key-here
PORT=3000
NODE_ENV=development
```

### 4. Build shared types

```bash
npm run build:shared
```

## 🎯 Running the Application

### Option 1: Run all services at once (Recommended)

```bash
npm run dev
```

This starts:
- Server on `http://localhost:3000`
- Reviewer on `http://localhost:5173`
- Participant on `http://localhost:5174`

## 🧪 Acceptance Test

1. **Start all services** using `npm run dev`

2. **Open Participant** in a browser:
   - Navigate to `http://localhost:5174`
   - Verify it shows "✓ Ready" status

3. **Open Reviewer** in another browser window:
   - Navigate to `http://localhost:5173`
   - Verify "Connected" status

4. **Test voice input**:
   - Click the microphone button in Reviewer
   - Say: _"latency, retry logic, error states"_
   - The items will be sent automatically after speaking

5. **Verify Participant**:
   - Questions should appear in the feed
   - Audio should play automatically: _"Sorry to circle back — could you help me clarify latency, retry logic, and error states?"_

6. **Test text input** (optional):
   - Type comma-separated items in the text field
   - Click "Send"
   - Verify questions appear and play

7. **Test queuing**:
   - Send a second list quickly
   - Verify messages play in order without overlap

## 🤖 OpenAI Integration

### Model Configuration
- **Model**: `gpt-4o-mini`
- **Purpose**: Generate 2-4 concise, polite clarifying questions
- **Token Limit**: 150 max tokens per request
- **Temperature**: 0.7 (balanced creativity)

### System Prompt Strategy
The server uses a fixed system prompt that instructs the model to:
1. Generate brief, professional clarifying questions
2. Keep output conversational for text-to-speech
3. Start with polite phrases like "Sorry to circle back" or "Just to clarify"
4. Return a single paragraph of questions

### Example Flow
**Input**: `["latency", "retry logic", "error states"]`

**Output**: `"Sorry to circle back — could you help me clarify what you mean by latency, retry logic, and error states?"`

### Token Usage
Typical usage: ~80-120 tokens per request (including prompt and completion)

## 🔧 Validation & Limits

The server enforces these constraints:
- **Max items**: 8 per list
- **Max total length**: 300 characters
- **Min items**: 1 (empty lists rejected)

## 🔒 Type Safety

All WebSocket events use strict TypeScript contracts defined in `packages/shared`:

```typescript
interface FollowUpPayload {
  items: string[];
  createdAt: number;
}

interface AgentQuestions {
  text: string;
  createdAt: number;
}
```

No `any` types are used in the codebase.

## 📦 Workspace Structure

- **apps/reviewer**: Vite + React + TypeScript
- **apps/participant**: Vite + React + TypeScript
- **services/server**: Fastify + Socket.IO + TypeScript
- **packages/shared**: Shared types and utilities


## 📝 Scripts Reference

```bash
# Development
npm run dev              # Run all services
npm run dev:server       # Run server only
npm run dev:reviewer     # Run reviewer only
npm run dev:participant  # Run participant only

# Build
npm run build            # Build all workspaces
npm run build:shared     # Build shared types only
```

## 🌐 API Endpoints

### HTTP
- `GET http://localhost:3000/health` → `{ ok: true }`

### WebSocket Events

**Client → Server**
- `followup:create` - Send list of items

**Server → Client**
- `agent:questions` - Broadcast generated questions
- `ack` - Acknowledge receipt
- `error` - Error notification
