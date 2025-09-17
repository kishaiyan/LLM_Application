## Agentic AI System

A multi-agent orchestration platform built with Next.js (App Router), TypeScript, React, and Socket.io. It demonstrates agent coordination, task delegation, and workflow execution with real-time updates. LLMs are optional and can be plugged into each agent.

### Key Features
- **Coordinator + Specialized Agents**: Research, Code, Data, and Communication agents managed by a Coordinator
- **Task Engine**: Dispatch tasks to the best capable agent with progress and results
- **Workflow Orchestration**: Execute multi-step workflows across agents
- **Real-time Dashboard**: Live agent status, task history, and message stream via websockets
- **API + UI**: REST endpoints and a React UI to trigger tasks/workflows

### Tech Stack
- **Frontend**: Next.js 15, React 19, TypeScript
- **Backend**: Next.js API Routes (Node runtime)
- **Realtime**: Socket.io (server and client)
- **Storage**: In-memory (Prisma listed but not used by default)

---

## Project Structure

```text
src/
  app/
    api/
      agents/route.ts           # GET agent statuses
      messages/route.ts         # GET message log
      tasks/route.ts            # GET history, POST execute task
      workflows/route.ts        # GET available workflows
      workflows/execute/route.ts# POST execute a workflow
    page.tsx                    # Demo UI shell
  components/
    AgentDashboard.tsx
    AgentMessages.tsx
    TaskInterface.tsx
    WorkflowRunner.tsx
  contexts/
    SocketContext.tsx           # Client socket wiring & helpers
  lib/
    agent-manager.ts            # Orchestration hub
    socket-server.ts            # Socket.io server bindings
    agents/
      base-agent.ts             # Abstract agent class
      coordinator-agent.ts      # Delegation & workflow logic
      research-agent.ts         # Research capabilities (mock by default)
      code-agent.ts             # Code analysis/generation (mock by default)
      data-agent.ts             # Data processing (mock by default)
      communication-agent.ts    # Email/API/Webhook formatting (mock)
  types/
    agent.ts                    # Agent, Task, Workflow types
```

---

## Architecture

```text
┌──────────────────────────────────────────────────┐
│                AgentManager (hub)                │
│  - holds Coordinator + Specialized Agents        │
│  - emits events (taskCreated/completed/failed)   │
└───────────────▲───────────────────▲──────────────┘
                │                   │
         delegates/finds best  emits events
                │                   │
         ┌──────┴───────┐     ┌─────┴─────┐
         │ Coordinator  │     │ Socket.io │
         │  Agent       │     │  Server   │
         └──────▲───────┘     └─────▲─────┘
                │                   │
   ┌────────────┼────────────┬──────┼───────────┐
   │ Research   │   Code     │ Data │ Comm.     │
   │  Agent     │   Agent    │Agent │ Agent     │
   └────────────┴────────────┴──────┴───────────┘
```

- `BaseAgent` defines lifecycle and capabilities; agents implement `executeTask`.
- `CoordinatorAgent` delegates tasks and orchestrates workflow steps.
- `AgentManager` creates agents, runs tasks/workflows, and records messages/history.
- `socket-server.ts` bridges `AgentManager` events to clients and accepts task/workflow requests.

---

## LLM Usage and Integration

By default, the agents return realistic mocked outputs (with small delays) using `simulateWork(...)`. This lets you run the app without external keys. To enable real LLMs, wire your provider calls inside each agent’s `executeTask` branches.

### Current State
- No live LLM calls are performed in code by default.
- All agent behaviors in `research-agent.ts`, `code-agent.ts`, `data-agent.ts`, and `communication-agent.ts` are mocked.

### Where to Plug In LLMs
Implement the provider call within the relevant task branch of an agent. Example using OpenAI in `research-agent.ts` for content analysis:

```ts
// research-agent.ts (inside analyze_content branch)
import OpenAI from 'openai';

private async analyzeContent(task: Task) {
  const { content } = task.result || { content: '' };
  if (!content) throw new Error('No content provided');

  if (!process.env.OPENAI_API_KEY) {
    // fallback to mock
    return this.mockAnalyzeContent(content);
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.4,
    messages: [
      { role: 'system', content: 'Summarize and extract key points.' },
      { role: 'user', content: content.slice(0, 12000) }
    ]
  });

  const summary = completion.choices[0]?.message?.content ?? '';
  return {
    summary,
    keyPoints: [],
    sentiment: 'unknown',
    wordCount: content.length
  };
}
```

You can do the same in `code-agent.ts` (code generation), `data-agent.ts` (reasoning on data), or `communication-agent.ts` (formatting with LLM help). Consider mapping each `AgentCapability` to a specific prompt template.

### Environment Variables
Add to `.env.local` as needed:

```env
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key
GROQ_API_KEY=your_groq_key
SERP_API_KEY=your_search_api_key
```

Restart the dev server after changes.

### Function Calling / Tools
Agent capabilities already define parameter schemas. You can implement LLM tool-calling by translating capability schemas into tool descriptions and parsing model outputs into `Task.result` objects. Typical flow:
1. Describe tools (capabilities) to the model.
2. Let the model choose a tool and arguments.
3. Execute the tool (agent method) and feed results back.

### RAG (Retrieval-Augmented Generation)
For research tasks, plug a retriever before the LLM call (e.g., embeddings + vector store), then provide the retrieved snippets as context. You can implement a `retrieve_context(query)` step inside `ResearchAgent` and pass results into the LLM prompt.

### Streaming & Token Usage
- For streaming, use provider streaming APIs and forward partial tokens via Socket.io (`messageAdded` or a new event).
- Track token usage per request (if supported by the SDK) and include it in task results for cost observability.

### Safety & Cost
- Add guardrails (max tokens, rate limiting) and validate parameters before calling models.
- Consider caching and batching to reduce cost and latency.

---

## API Reference

Base URL: `/api`

### GET `/api/agents`
Returns current agent statuses.

### GET `/api/messages`
Returns the message log (most recent first).

### GET `/api/tasks`
Returns task history (most recent first).

### POST `/api/tasks`
Execute a single task.

Request body:
```json
{
  "type": "analyze_code",
  "description": "Analyze this snippet",
  "result": { "code": "...", "language": "javascript" }
}
```

Response: the finalized `Task` with `status`, `result` or `error`.

### GET `/api/workflows`
Returns the predefined workflows available in `AgentManager.getAvailableWorkflows()`.

### POST `/api/workflows/execute`
Execute a workflow by id.

Request body:
```json
{ "workflowId": "research_workflow" }
```

Response: aggregated workflow result with step statuses.

---

## Realtime (Socket.io)

Server emits:
- `agentStatus` (Agent[]): initial snapshot on connect
- `taskHistory` (Task[]): initial snapshot
- `messages` (AgentMessage[]): initial snapshot
- `taskCreated` (Task)
- `taskCompleted` (Task)
- `taskFailed` (Task)
- `messageAdded` (AgentMessage)

Client can emit:
- `executeTask` (taskData) → server responds with `taskResult` or `taskError`
- `executeWorkflow` ({ workflowId }) → server responds with `workflowResult` or `workflowError`

Client helper API is exposed via `SocketContext.tsx`:
- `executeTask(taskData)` returns a Promise resolving with the task result
- `executeWorkflow(workflowId)` returns a Promise resolving with the workflow result

Note: Ensure the Socket.io server is initialized once per process. See `lib/socket-server.ts`. If you deploy behind Next’s dev server only, you may need a minimal custom server to call `initializeSocket(server)`.

---

## Running Locally

Prerequisites: Node.js 18+

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production:

```bash
npm run build
npm start
```

Optional Dockerfile snippet:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production=false
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## Extending the System

### Add a New Agent
1) Create a class extending `BaseAgent` and define capabilities.
2) Implement `executeTask` with branches per task type.
3) Register it in `AgentManager.initializeAgents()` via `CoordinatorAgent.registerAgent(...)`.

### Add a New Task Type
Add an `AgentCapability` entry and a matching `case` in `executeTask`. Update the UI if you want it selectable from the dropdown.

### Create a New Workflow
Add a workflow to `AgentManager.getAvailableWorkflows()` with ordered steps and agent types.

---

## Notes on Prisma / Persistence

Prisma is present in dependencies but not used by default. All state (tasks/messages) is in-memory. For persistence, introduce a repository layer in `AgentManager` and persist events/results to your database of choice.

---

## License

MIT

---

Built with Next.js and TypeScript. LLM usage is pluggable—start with mocks, then enable providers as needed.
