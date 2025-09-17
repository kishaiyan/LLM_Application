import { CoordinatorAgent } from './agents/coordinator-agent';
import { ResearchAgent } from './agents/research-agent';
import { CodeAgent } from './agents/code-agent';
import { DataAgent } from './agents/data-agent';
import { CommunicationAgent } from './agents/communication-agent';
import { BaseAgent } from './agents/base-agent';
import { Task, Agent, AgentMessage, Workflow } from '@/types/agent';
import { EventEmitter } from 'events';

export class AgentManager extends EventEmitter {
  private coordinator!: CoordinatorAgent;
  private agents: Map<string, BaseAgent> = new Map();
  private tasks: Map<string, Task> = new Map();
  private messages: AgentMessage[] = [];

  constructor() {
    super();
    this.initializeAgents();
  }

  private initializeAgents(): void {
    this.coordinator = new CoordinatorAgent();
    
    const researchAgent = new ResearchAgent();
    const codeAgent = new CodeAgent();
    const dataAgent = new DataAgent();
    const communicationAgent = new CommunicationAgent();

    this.coordinator.registerAgent(researchAgent);
    this.coordinator.registerAgent(codeAgent);
    this.coordinator.registerAgent(dataAgent);
    this.coordinator.registerAgent(communicationAgent);

    this.agents.set(this.coordinator.id, this.coordinator);
    this.agents.set(researchAgent.id, researchAgent);
    this.agents.set(codeAgent.id, codeAgent);
    this.agents.set(dataAgent.id, dataAgent);
    this.agents.set(communicationAgent.id, communicationAgent);
  }

  async executeTask(taskDefinition: Partial<Task>): Promise<Task> {
    const task: Task = {
      id: `task_${Date.now()}`,
      type: taskDefinition.type || 'unknown',
      description: taskDefinition.description || '',
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
      result: taskDefinition.result
    };

    this.tasks.set(task.id, task);
    this.emit('taskCreated', task);

    try {
      const bestAgent = this.coordinator.findBestAgent(task.type);
      
      if (!bestAgent) {
        throw new Error(`No agent available to handle task type: ${task.type}`);
      }

      this.addMessage({
        id: `msg_${Date.now()}`,
        agentId: bestAgent.id,
        content: `Starting task: ${task.description}`,
        timestamp: new Date(),
        type: 'info'
      });

      const result = await bestAgent.processTask(task);
      
      this.tasks.set(task.id, result);
      this.emit('taskCompleted', result);

      this.addMessage({
        id: `msg_${Date.now()}`,
        agentId: bestAgent.id,
        content: `Task completed successfully: ${task.description}`,
        timestamp: new Date(),
        type: 'success'
      });

      return result;
    } catch (error) {
      task.status = 'failed';
      task.error = error instanceof Error ? error.message : String(error);
      task.updatedAt = new Date();
      
      this.tasks.set(task.id, task);
      this.emit('taskFailed', task);

      this.addMessage({
        id: `msg_${Date.now()}`,
        agentId: this.coordinator.id,
        content: `Task failed: ${task.description} - ${task.error}`,
        timestamp: new Date(),
        type: 'error'
      });

      throw error;
    }
  }

  async executeWorkflow(workflow: Workflow): Promise<any> {
    this.addMessage({
      id: `msg_${Date.now()}`,
      agentId: this.coordinator.id,
      content: `Starting workflow: ${workflow.name}`,
      timestamp: new Date(),
      type: 'info'
    });

    const workflowTask: Task = {
      id: `workflow_${Date.now()}`,
      type: 'orchestrate_workflow',
      description: `Execute workflow: ${workflow.name}`,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
      result: { workflow }
    };

    return await this.coordinator.processTask(workflowTask);
  }

  getAgentStatus(): Agent[] {
    return Array.from(this.agents.values()).map(agent => ({
      id: agent.id,
      type: agent.type,
      name: agent.name,
      description: agent.description,
      capabilities: agent.capabilities,
      status: agent.status,
      currentTask: agent.currentTask,
      completedTasks: agent.completedTasks
    }));
  }

  getTaskHistory(): Task[] {
    return Array.from(this.tasks.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  getMessages(): AgentMessage[] {
    return [...this.messages].sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
    );
  }

  getAgent(agentId: string): BaseAgent | undefined {
    return this.agents.get(agentId);
  }

  getTask(taskId: string): Task | undefined {
    return this.tasks.get(taskId);
  }

  private addMessage(message: AgentMessage): void {
    this.messages.push(message);
    this.emit('messageAdded', message);
    
    // Keep only last 1000 messages
    if (this.messages.length > 1000) {
      this.messages = this.messages.slice(-1000);
    }
  }

  // Predefined workflows
  getAvailableWorkflows(): Workflow[] {
    return [
      {
        id: 'research_workflow',
        name: 'Research & Analysis',
        description: 'Comprehensive research with analysis and reporting',
        status: 'pending',
        steps: [
          {
            id: 'search',
            name: 'web_search',
            agentType: 'research',
            description: 'Search for information on the given topic',
            parameters: { query: 'AI technology trends 2024' }
          },
          {
            id: 'analyze',
            name: 'analyze_content',
            agentType: 'research',
            description: 'Analyze the search results',
            dependencies: ['search']
          },
          {
            id: 'report',
            name: 'compile_report',
            agentType: 'research',
            description: 'Compile findings into a report',
            dependencies: ['analyze']
          }
        ]
      },
      {
        id: 'code_review_workflow',
        name: 'Code Review Pipeline',
        description: 'Automated code analysis and review process',
        status: 'pending',
        steps: [
          {
            id: 'analyze',
            name: 'analyze_code',
            agentType: 'code',
            description: 'Analyze code quality and structure'
          },
          {
            id: 'review',
            name: 'review_code',
            agentType: 'code',
            description: 'Perform detailed code review',
            dependencies: ['analyze']
          },
          {
            id: 'notify',
            name: 'format_message',
            agentType: 'communication',
            description: 'Format review results for notification',
            dependencies: ['review']
          }
        ]
      },
      {
        id: 'data_pipeline_workflow',
        name: 'Data Processing Pipeline',
        description: 'Complete data processing and visualization workflow',
        status: 'pending',
        steps: [
          {
            id: 'validate',
            name: 'validate_data',
            agentType: 'data',
            description: 'Validate incoming data quality'
          },
          {
            id: 'process',
            name: 'process_data',
            agentType: 'data',
            description: 'Process and transform data',
            dependencies: ['validate']
          },
          {
            id: 'analyze',
            name: 'analyze_data',
            agentType: 'data',
            description: 'Perform statistical analysis',
            dependencies: ['process']
          },
          {
            id: 'visualize',
            name: 'visualize_data',
            agentType: 'data',
            description: 'Create data visualizations',
            dependencies: ['analyze']
          }
        ]
      }
    ];
  }
}