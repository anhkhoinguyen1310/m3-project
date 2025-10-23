# M3 App - PlantUML Data Flow Diagrams

This directory contains comprehensive PlantUML diagrams showing the complete data flow and architecture of the M3 application.

## 📊 Diagram Files

### ⭐ **START HERE: Simple Diagrams**

### 1. **usecase-diagram.puml** - Use Case Overview (RECOMMENDED START)
**Purpose:** Shows what users can do with the system - simplest overview

**Key Elements:**
- Reviewer actions (record voice, type text, send items)
- Participant actions (receive, view, hear questions)
- System processes (validate, generate, broadcast)
- Relationships between use cases

**Best for:** Quick understanding of user interactions and system capabilities

---

### 2. **simple-dataflow.puml** - Simplified Data Flow (RECOMMENDED START)
**Purpose:** Shows the basic flow in 5 simple steps

**Flow:**
1. Reviewer sends items → Server
2. Server requests questions → OpenAI
3. OpenAI returns questions → Server
4. Server broadcasts → Participant
5. Server acknowledges → Reviewer

**Best for:** Understanding the basic flow without technical details

---

### 📚 **DETAILED DIAGRAMS**

### 3. **dataflow.puml** - Complete End-to-End Data Flow
**Purpose:** Shows the complete sequence of events from user input to speech output (ADVANCED)

**Key Sections:**
- Initialization Phase (WebSocket connections)
- User Input Phase (voice/text)
- Normalization Phase (data cleanup)
- WebSocket Emission Phase
- Server Processing Phase (validation, deduplication)
- OpenAI Integration Phase (API call)
- Broadcast Phase
- Participant Processing Phase
- Display Phase
- Speech Synthesis Phase (with queue)
- Completion Phase

**Best for:** Understanding the step-by-step flow of a single request

---

### 4. **component-dataflow.puml** - Component-Level Architecture
**Purpose:** Shows how different components interact and exchange data

**Components Covered:**
- Reviewer Frontend (App, WebSocket, Speech Recognition)
- Network Layer (Socket.IO event stream)
- Server Backend (Main server, OpenAI client, Message cache)
- Participant Frontend (App, WebSocket, Speech Synthesis, Queue)
- Shared Types Package (Type definitions)
- OpenAI Platform (GPT API)

**Best for:** Understanding the component architecture and dependencies

---

### 5. **state-transitions.puml** - State Machines & Transitions
**Purpose:** Shows how each part of the system transitions between states

**State Machines:**
- **Reviewer Frontend States:**
  - Idle → Listening → Processing → Sending → Acknowledged
- **Server Backend States:**
  - Waiting → Validating → Checking Cache → Calling OpenAI → Broadcasting
- **Participant Frontend States:**
  - Connected → Question Received → Deduplicating → Displaying → Queued → Speaking → Complete

**Best for:** Understanding state management and data transformations

---

### 6. **deployment-architecture.puml** - Deployment & Infrastructure
**Purpose:** Shows how the application is deployed with Docker and how traffic flows

**Infrastructure:**
- Docker containers (Server, Reviewer, Participant)
- Port mappings (3000, 5173, 5174)
- Docker network (m3-network)
- External services (OpenAI API)
- User access patterns

**Best for:** Understanding deployment architecture and networking

---

## 🔍 How to View These Diagrams

### Option 1: VS Code Extension (Recommended)
1. Install the **PlantUML** extension by jebbs
   ```
   Extension ID: jebbs.plantuml
   ```
2. Install Java (required for PlantUML)
   ```bash
   brew install openjdk
   ```
3. Open any `.puml` file
4. Press `Alt+D` (or `Cmd+D` on Mac) to preview

### Option 2: Online PlantUML Editor
1. Go to http://www.plantuml.com/plantuml/uml/
2. Copy the contents of any `.puml` file
3. Paste into the editor
4. View the rendered diagram

### Option 3: PlantUML CLI
1. Install PlantUML
   ```bash
   brew install plantuml
   ```
2. Generate PNG/SVG
   ```bash
   # Generate all diagrams as PNG
   plantuml docs/*.puml
   
   # Generate specific diagram as SVG
   plantuml -tsvg docs/dataflow.puml
   ```

### Option 4: IntelliJ IDEA / WebStorm
1. Install PlantUML plugin
2. Open `.puml` file
3. Diagram renders automatically in split view

---

## 📖 Reading Guide

### For Beginners
**Start with: `usecase-diagram.puml`**
- See what users can do
- Understand the main actions
- Simple and clear overview

**Then: `simple-dataflow.puml`**
- Follow the 5-step flow
- See how data moves
- No technical complexity

**Then: `deployment-architecture.puml`**
- Understand the high-level system structure
- See how Docker containers interact
- Identify user touchpoints

**Then: `deployment-architecture.puml`**
- Understand the high-level system structure
- See how Docker containers interact
- Identify user touchpoints

**Finally: `component-dataflow.puml`**
- Learn what each component does
- Understand data exchange patterns

### For Developers
**Start with: `simple-dataflow.puml`**
- Quick overview of the flow
- Understand the basic pattern

**Then: `dataflow.puml`**
- Follow a complete request lifecycle
- See exact payloads and events
- Understand timing and sequencing

**Then: `dataflow.puml`**
- Follow a complete request lifecycle
- See exact payloads and events
- Understand timing and sequencing

**Then: `state-transitions.puml`**
**Then: `state-transitions.puml`**
- Learn how states change
- Understand error handling paths
- See data transformation points

### For DevOps/Infrastructure
**Focus on: `deployment-architecture.puml`**
- Docker compose configuration
- Port mappings and networking
- External service dependencies
- Scaling considerations

---

## 🎯 Key Data Flow Insights

### Request Path
```
Reviewer User Input
  ↓
Browser Speech API (optional)
  ↓
Normalize & Validate (frontend)
  ↓
WebSocket emit('followup:create')
  ↓
Server validates payload
  ↓
Check duplicate (messageId cache)
  ↓
Call OpenAI API (or mock)
  ↓
Broadcast via WebSocket
  ↓
Participant receives & deduplicates
  ↓
Display question card
  ↓
Add to speech queue
  ↓
Sequential speech synthesis
  ↓
User hears clarifying questions
```

### Data Transformations

**Reviewer:**
- Raw input: `"latency, retry logic, error states"`
- Normalized: `["latency", "retry logic", "error states"]`
- Payload: `{items: [...], createdAt: 1729012345678}`

**Server:**
- Validation: Check array length, total chars
- MessageId: `"1729012345678-latency,retry logic,error states"`
- OpenAI Input: `"Items: latency, retry logic, error states"`
- OpenAI Output: `"Sorry to circle back — could you help me..."`

**Participant:**
- Received: `{text: "...", createdAt: 1729012346789}`
- Deduplication: Check `processedIds` Set
- Display: Question card with timestamp
- Speech: Add to queue, sequential playback

---

## 🔧 Technical Patterns Shown

### 1. **Event-Driven Architecture**
- WebSocket events for real-time communication
- Decoupled components via event emission
- Broadcast pattern for one-to-many

### 2. **Queue Pattern**
- Speech synthesis queue prevents overlap
- FIFO processing ensures correct order
- State management (isSpeaking flag)

### 3. **Deduplication Strategy**
- Server: messageId Set prevents duplicate processing
- Participant: processedIds Set prevents duplicate rendering
- Both use timestamp + content hash

### 4. **Type Safety**
- Shared types package ensures consistency
- Compile-time validation of events
- Single source of truth for contracts

### 5. **Fallback Mechanisms**
- Voice → Text input fallback
- OpenAI API → Mock mode fallback
- WebSocket → Polling transport fallback

---

## 📝 Diagram Syntax Reference

### PlantUML Elements Used

```plantuml
actor       - Human user
participant - System component
component   - Software module
cloud       - External service
state       - State in state machine
node        - Physical/virtual machine
package     - Logical grouping
storage     - Data store

->          - Synchronous call
-->         - Return/response
.>          - Async/loose coupling
-down->     - Directional flow
```

### Activation Bars
```plantuml
activate ComponentName
... operations ...
deactivate ComponentName
```
Shows when a component is actively processing

### Alt/Else Blocks
```plantuml
alt Condition A
    ... flow A ...
else Condition B
    ... flow B ...
end
```
Shows conditional branching

---

## 🚀 Next Steps

After reviewing these diagrams:

1. **Run the app** to see the data flow in action
   ```bash
   docker-compose up
   ```

2. **Open browser dev tools** to inspect:
   - WebSocket frames (Network tab)
   - React state changes (React DevTools)
   - Console logs for events

3. **Try the acceptance test:**
   - Open Participant (localhost:5174)
   - Open Reviewer (localhost:5173)
   - Speak: "latency, retry logic, error states"
   - Observe the complete flow

4. **Modify and experiment:**
   - Change OpenAI prompt in `server/src/openai.ts`
   - Add new event types in `shared/src/index.ts`
   - Update UI in frontend `App.tsx` files

---

## 📚 Related Documentation

- `../README.md` - Project overview and setup
- `../docs/QUICKSTART.md` - Quick start guide
- `../docs/IMPLEMENTATION.md` - Implementation details
- `../docs/PROJECT_STRUCTURE.md` - Code organization
- `../docs/OPENAI_SETUP.md` - OpenAI configuration

---

## 💡 Troubleshooting Diagram Viewing

### "Java not found"
```bash
# macOS
brew install openjdk

# Ubuntu/Debian
sudo apt-get install default-jre
```

### "Syntax error in diagram"
- Check for unmatched quotes
- Ensure proper `@startuml` and `@enduml` tags
- Validate special characters are escaped

### "Diagram too large"
- Use `-DPLANTUML_LIMIT_SIZE=8192` flag
- Split into multiple smaller diagrams
- Increase Java heap size: `-Xmx1024m`

---

**Created:** 2025-10-17  
**Version:** 1.0  
**Diagrams:** 4 comprehensive PlantUML files
