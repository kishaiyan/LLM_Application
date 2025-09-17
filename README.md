# Agentic AI System

A sophisticated multi-agent AI orchestration platform built with Next.js, TypeScript, and React. This system demonstrates key agentic AI concepts including agent coordination, task delegation, and autonomous workflow execution.

## 🚀 Features

### Multi-Agent Architecture
- **Coordinator Agent**: Orchestrates tasks and delegates to specialized agents
- **Research Agent**: Handles web searches, content analysis, and fact-checking
- **Code Agent**: Analyzes, generates, and reviews code
- **Data Agent**: Processes, analyzes, and visualizes data
- **Communication Agent**: Manages external communications and API integrations

### Core Capabilities
- **Real-time Agent Monitoring**: Live dashboard showing agent status and activity
- **Task Execution Engine**: Execute individual tasks with any capable agent
- **Workflow Orchestration**: Run complex multi-step workflows across agents
- **Message Logging**: Comprehensive communication logs between agents
- **Task History**: Complete audit trail of all executed tasks

### Example Workflows
1. **Research & Analysis**: Web search → Content analysis → Report generation
2. **Code Review Pipeline**: Code analysis → Review → Notification formatting
3. **Data Processing**: Validation → Processing → Analysis → Visualization

## 🛠️ Technology Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Next.js API Routes
- **Real-time**: Socket.io for live updates
- **Database**: Prisma (optional, currently using in-memory storage)
- **Agent System**: Custom multi-agent framework

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Setup Steps

1. **Clone and Install**
   ```bash
   cd agentic-ai
   npm install
   ```

2. **Environment Setup** (Optional)
   ```bash
   # Create .env.local for any API keys you want to integrate
   cp .env.example .env.local
   ```
   
   Add any API keys for services you want agents to use:
   ```env
   OPENAI_API_KEY=your_openai_key_here
   ANTHROPIC_API_KEY=your_anthropic_key_here
   SERP_API_KEY=your_search_api_key_here
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Open Browser**
   Navigate to `http://localhost:3000`

## 🎯 Usage Examples

### Basic Task Execution

1. **Navigate to Tasks Tab**
2. **Select Task Type**: Choose from available agent capabilities
3. **Provide Description**: Describe what the task should accomplish
4. **Set Parameters**: Add any required parameters in JSON format
5. **Execute**: Watch the agent process your task in real-time

#### Example: Web Search Task
```json
{
  "query": "latest developments in artificial intelligence 2024",
  "sources": ["academic", "news"]
}
```

#### Example: Code Analysis Task
```json
{
  "code": "function calculateTotal(items) { return items.reduce((sum, item) => sum + item.price, 0); }",
  "language": "javascript"
}
```

#### Example: Data Processing Task
```json
{
  "data": [
    {"name": "Product A", "sales": 150, "category": "electronics"},
    {"name": "Product B", "sales": 89, "category": "books"}
  ],
  "transformations": ["normalize", "aggregate"]
}
```

### Workflow Execution

1. **Navigate to Workflows Tab**
2. **Choose Workflow**: Select from predefined multi-agent workflows
3. **Execute**: Watch agents collaborate to complete complex tasks

#### Available Workflows:

**Research & Analysis Workflow**
- Research Agent searches for information
- Research Agent analyzes findings
- Research Agent compiles comprehensive report

**Code Review Pipeline**
- Code Agent analyzes code structure and quality
- Code Agent performs detailed review
- Communication Agent formats results for notification

**Data Processing Pipeline**
- Data Agent validates data quality
- Data Agent processes and transforms data
- Data Agent performs statistical analysis
- Data Agent creates visualizations

## 🏗️ Architecture Overview

### Agent System Design

```
┌─────────────────┐    ┌──────────────────┐
│ Coordinator     │───▶│ Task Queue       │
│ Agent           │    │ & Orchestration  │
└─────────────────┘    └──────────────────┘
         │                       │
         ▼                       ▼
┌─────────────────────────────────────────────┐
│           Specialized Agents                │
├─────────────┬─────────────┬─────────────────┤
│ Research    │ Code        │ Data            │
│ Agent       │ Agent       │ Agent           │
├─────────────┼─────────────┼─────────────────┤
│ Communication Agent                         │
└─────────────────────────────────────────────┘
```

### Key Components

- **AgentManager**: Central orchestration system
- **BaseAgent**: Abstract base class for all agents
- **Task**: Standardized task interface
- **Workflow**: Multi-step agent coordination
- **Socket Integration**: Real-time updates

## 🔧 Customization

### Adding New Agents

1. **Create Agent Class**
   ```typescript
   import { BaseAgent } from './base-agent';
   
   export class CustomAgent extends BaseAgent {
     constructor() {
       super('custom', 'Custom Agent', 'Description', capabilities);
     }
     
     async executeTask(task: Task): Promise<any> {
       // Implementation
     }
   }
   ```

2. **Register with Manager**
   ```typescript
   // In agent-manager.ts
   const customAgent = new CustomAgent();
   this.coordinator.registerAgent(customAgent);
   ```

### Adding New Task Types

Add capabilities to existing agents:
```typescript
const newCapability: AgentCapability = {
  name: 'new_task_type',
  description: 'Description of what this task does',
  parameters: { param1: 'string', param2: 'number' }
};
```

### Creating Custom Workflows

Define workflow steps:
```typescript
const customWorkflow: Workflow = {
  id: 'custom_workflow',
  name: 'Custom Process',
  description: 'Multi-step custom process',
  status: 'pending',
  steps: [
    {
      id: 'step1',
      name: 'task_type_1',
      agentType: 'research',
      description: 'First step description'
    }
    // Additional steps...
  ]
};
```

## 🔌 Integration Options

### AI Service Integration

The system is designed to integrate with various AI services:

- **OpenAI GPT Models**: For natural language processing
- **Anthropic Claude**: For advanced reasoning tasks
- **Search APIs**: For web research capabilities
- **External APIs**: Through the Communication Agent

### Example Integration Points

```typescript
// In respective agent implementations
async executeTask(task: Task): Promise<any> {
  if (process.env.OPENAI_API_KEY) {
    // Use OpenAI for enhanced capabilities
    return await this.callOpenAI(task);
  } else {
    // Use mock/simulated responses
    return await this.simulateWork(task);
  }
}
```

## 📊 Monitoring & Debugging

### Real-time Dashboard
- Agent status monitoring
- Task execution progress
- Message logs and communication
- Performance metrics

### Debug Features
- Detailed task results and error messages
- Step-by-step workflow execution
- Agent communication logs
- Task parameter inspection

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Implement your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

MIT License - see LICENSE file for details

## 🔮 Roadmap

- [ ] **Enhanced AI Integration**: Direct integration with OpenAI, Anthropic, and other AI services
- [ ] **Visual Workflow Designer**: Drag-and-drop workflow creation
- [ ] **Advanced Monitoring**: Performance metrics and analytics
- [ ] **Agent Marketplace**: Community-contributed agents
- [ ] **Persistent Storage**: Database integration for task history
- [ ] **Multi-tenant Support**: User management and isolation
- [ ] **API Documentation**: Comprehensive API reference
- [ ] **Testing Suite**: Automated testing for all components

## 🙋‍♀️ Support

For questions, issues, or contributions:
- Open an issue on GitHub
- Review the documentation
- Check existing issues and discussions

---

**Built with ❤️ using Next.js and TypeScript**
