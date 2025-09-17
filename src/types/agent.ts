export type AgentType = 'coordinator' | 'research' | 'code' | 'data' | 'communication';

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

export interface Task {
  id: string;
  type: string;
  description: string;
  status: TaskStatus;
  assignedAgent?: AgentType;
  result?: any;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
  parentTaskId?: string;
  subtasks?: Task[];
}

export interface AgentCapability {
  name: string;
  description: string;
  parameters: Record<string, any>;
}

export interface Agent {
  id: string;
  type: AgentType;
  name: string;
  description: string;
  capabilities: AgentCapability[];
  status: 'idle' | 'busy' | 'error';
  currentTask?: Task;
  completedTasks: number;
}

export interface AgentMessage {
  id: string;
  agentId: string;
  content: string;
  timestamp: Date;
  type: 'info' | 'success' | 'error' | 'progress';
}

export interface WorkflowStep {
  id: string;
  name: string;
  agentType: AgentType;
  description: string;
  dependencies?: string[];
  parameters?: Record<string, any>;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  status: TaskStatus;
  currentStep?: string;
}