# Tasker-Ai - personal AI assistant

A lightweight AI assistant that helps users manage everyday tasks through natural language. Built with the Gemini API.

## Setup Instructions

### Prerequisites
- Node.js (v18 or later)
- NPM or PNPM
- A Gemini API Key from [Google AI Studio](https://aistudio.google.com/)

### Installation

1. **Clone the repository**:
   ```bash
  git clone https://github.com/bravian1/takeaway-assignment.git
   cd takeaway-assignment
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment**:
   Create a `.env` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

### Running the Application

#### Web Interface (Recommended)
This provides a premium glassmorphic UI to interact with the assistant.
```bash
npx tsx server.ts
```
The application will be available at `http://localhost:3005`.

#### CLI Interface
For a direct terminal-based experience, the application includes an interactive **REPL** (Read-Eval-Print Loop):
```bash
npx tsx ai.ts
```

---

## Architecture Overview

![Tasker-Ai Architecture](architecture.svg)

Tasker-Ai is built on a modular decoupled architecture, ensuring that the AI reasoning layer is independent of the task storage and the user interface.

- **`aiLogic.ts` (The Orchestrator)**: This is the brain of the assistant. It manages the communication with the Gemini API and defines the "Tools" (functions) that the AI is allowed to use. It handles the **Recursive Tool Execution Loop**: when the model decides to use a tool, this component executes the local code and immediately feeds the results back to the model for a final natural language response.
- **`service.ts` (The Domain Layer)**: Encapsulates the `TaskService`, which acts as the single source of truth for task data. It abstracts the filesystem operations (CRUD) on `tasks.json` so the AI logic doesn't need to know about file paths or JSON parsing. 
- **`server.ts` & `ai.ts` (Interface Layers)**: These act as entry points. `server.ts` provides a RESTful API and static hosting for the Web UI, while `ai.ts` provides an interactive REPL for terminal users. Both share the same `aiLogic` and `TaskService`, ensuring consistent behavior.
- **`public/` (The Presentation)**: A vanilla JavaScript SPA that leverages modern CSS features (glassmorphism/blur) to provide a premium user experience without the overhead of heavy frameworks.

### The Lifecycle of a Request

1. **Input Capture**: The user enters a request (e.g., *"Did I finish breakfast?"*).
2. **Intent & Context Analysis**: The request is sent to `aiLogic.ts` along with the conversation history. The Gemini model analyzes whether the user is asking for information or wanting to perform an action.
3. **Structured Tool Calling**: 
    - If the model needs data (e.g., listing tasks), it issues a `listTasks` call.
    - `aiLogic` executes the corresponding method in `TaskService`.
    - The output (the list of tasks) is sent **back to Gemini**.
4. **Synthesis & Persistence**: Gemini receives the raw tool output, synthesizes a human-friendly response (e.g., *"No, 'Eat breakfast' is still on your list!"*), and the message is persisted to `history.json` (on the server) to maintain continuity.

---

## Assumptions Made

1. **TypeScript Implementation**: The project is built using TypeScript to provide type safety and better developer tooling while remaining fully compatible with the core JavaScript requirements.
2. **Single-User Context**: Given the "personal assistant" objective, it is assumed that no multi-user isolation or authentication is required for this prototype.
3. **Simplified Task Schema**: A basic text description and completion status are deemed sufficient for the MVP, allowing the implementation to focus on core intent-routing logic.
4. **LLM Sovereignty**: The Gemini model's native function-calling capability is leveraged as the primary router, assuming robust performance without the need for an additional hardcoded NLP layer.
5. **Local Storage Persistence**: A simple auto-incrementing integer identifier is used for task tracking within a single-session local JSON storage environment.


---

## Features & Bonuses

- **Task Management**: Add, list, and complete tasks using natural language.
- **Knowledge Q&A**: Answer general questions using the Gemini LLM.
- **Smart Routing**: Automatically detects user intent (Task vs. Q&A).
- **Tool Calling**: Robust implementation of Gemini's native function calling.
- **Premium UI**: Good web interface with glassmorphism and animations.
- **Memory & History**: Conversation history is persisted in `history.json`, allowing the AI to remember context between restarts.
