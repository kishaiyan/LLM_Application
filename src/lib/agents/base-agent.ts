import { Agent, Task, AgentCapability, AgentType } from '@/types/agent';

export abstract class BaseAgent implements Agent {
  public id: string;
  public type: AgentType;
  public name: string;
  public description: string;
  public capabilities: AgentCapability[];
  public status: 'idle' | 'busy' | 'error' = 'idle';
  public currentTask?: Task;
  public completedTasks: number = 0;

  constructor(
    type: AgentType,
    name: string,
    description: string,
    capabilities: AgentCapability[]
  ) {
    this.id = `${type}-${Date.now()}`;
    this.type = type;
    this.name = name;
    this.description = description;
    this.capabilities = capabilities;
  }

  abstract executeTask(task: Task): Promise<any>;

  async processTask(task: Task): Promise<Task> {
    this.status = 'busy';
    this.currentTask = task;
    
    try {
      task.status = 'in_progress';
      task.updatedAt = new Date();
      
      const result = await this.executeTask(task);
      
      task.result = result;
      task.status = 'completed';
      task.updatedAt = new Date();
      
      this.completedTasks++;
      this.status = 'idle';
      this.currentTask = undefined;
      
      return task;
    } catch (error) {
      task.error = error instanceof Error ? error.message : String(error);
      task.status = 'failed';
      task.updatedAt = new Date();
      
      this.status = 'error';
      this.currentTask = undefined;
      
      throw error;
    }
  }

  canHandle(taskType: string): boolean {
    return this.capabilities.some(cap => cap.name === taskType);
  }

  getCapabilityNames(): string[] {
    return this.capabilities.map(cap => cap.name);
  }
}