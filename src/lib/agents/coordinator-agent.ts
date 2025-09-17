import { BaseAgent } from './base-agent';
import { Task, AgentCapability, AgentType } from '@/types/agent';

export class CoordinatorAgent extends BaseAgent {
  private agents: Map<AgentType, BaseAgent> = new Map();

  constructor() {
    const capabilities: AgentCapability[] = [
      {
        name: 'delegate_task',
        description: 'Delegate tasks to appropriate specialized agents',
        parameters: { taskType: 'string', agentType: 'string' }
      },
      {
        name: 'orchestrate_workflow',
        description: 'Coordinate multi-step workflows across agents',
        parameters: { workflow: 'object' }
      },
      {
        name: 'monitor_progress',
        description: 'Monitor and report on task progress',
        parameters: { taskId: 'string' }
      }
    ];

    super('coordinator', 'Task Coordinator', 'Orchestrates and delegates tasks to specialized agents', capabilities);
  }

  registerAgent(agent: BaseAgent): void {
    this.agents.set(agent.type, agent);
  }

  async executeTask(task: Task): Promise<any> {
    switch (task.type) {
      case 'delegate_task':
        return this.delegateTask(task);
      case 'orchestrate_workflow':
        return this.orchestrateWorkflow(task);
      case 'monitor_progress':
        return this.monitorProgress(task);
      default:
        throw new Error(`Unknown task type: ${task.type}`);
    }
  }

  private async delegateTask(task: Task): Promise<any> {
    const { targetAgent, subtask } = task.result || {};
    
    if (!targetAgent || !subtask) {
      throw new Error('Missing targetAgent or subtask in delegation');
    }

    const agent = this.agents.get(targetAgent);
    if (!agent) {
      throw new Error(`Agent ${targetAgent} not found`);
    }

    if (!agent.canHandle(subtask.type)) {
      throw new Error(`Agent ${targetAgent} cannot handle task type ${subtask.type}`);
    }

    return await agent.processTask(subtask);
  }

  private async orchestrateWorkflow(task: Task): Promise<any> {
    const { workflow } = task.result || {};
    
    if (!workflow || !workflow.steps) {
      throw new Error('Invalid workflow definition');
    }

    const results: any[] = [];
    
    for (const step of workflow.steps) {
      const agent = this.agents.get(step.agentType);
      if (!agent) {
        throw new Error(`Agent ${step.agentType} not found for step ${step.name}`);
      }

      const stepTask: Task = {
        id: `${task.id}-${step.id}`,
        type: step.name,
        description: step.description,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
        parentTaskId: task.id
      };

      const result = await agent.processTask(stepTask);
      results.push({
        step: step.name,
        result: result.result,
        status: result.status
      });
    }

    return {
      workflowId: workflow.id,
      steps: results,
      status: 'completed'
    };
  }

  private async monitorProgress(task: Task): Promise<any> {
    const agentStatuses = Array.from(this.agents.values()).map(agent => ({
      id: agent.id,
      type: agent.type,
      status: agent.status,
      currentTask: agent.currentTask?.id,
      completedTasks: agent.completedTasks
    }));

    return {
      agents: agentStatuses,
      totalAgents: this.agents.size,
      busyAgents: agentStatuses.filter(a => a.status === 'busy').length
    };
  }

  getAvailableAgents(): BaseAgent[] {
    return Array.from(this.agents.values()).filter(agent => agent.status === 'idle');
  }

  findBestAgent(taskType: string): BaseAgent | null {
    const availableAgents = this.getAvailableAgents();
    return availableAgents.find(agent => agent.canHandle(taskType)) || null;
  }
}