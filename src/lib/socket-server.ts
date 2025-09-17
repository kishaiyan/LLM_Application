import { Server } from 'socket.io';
import { AgentManager } from './agent-manager';

let io: Server | null = null;
let agentManager: AgentManager | null = null;

export function initializeSocket(server: any) {
  if (io) return io;

  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  agentManager = new AgentManager();

  agentManager.on('taskCreated', (task) => {
    io?.emit('taskCreated', task);
  });

  agentManager.on('taskCompleted', (task) => {
    io?.emit('taskCompleted', task);
  });

  agentManager.on('taskFailed', (task) => {
    io?.emit('taskFailed', task);
  });

  agentManager.on('messageAdded', (message) => {
    io?.emit('messageAdded', message);
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.emit('agentStatus', agentManager?.getAgentStatus());
    socket.emit('taskHistory', agentManager?.getTaskHistory());
    socket.emit('messages', agentManager?.getMessages());

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });

    socket.on('executeTask', async (taskData) => {
      try {
        const result = await agentManager?.executeTask(taskData);
        socket.emit('taskResult', result);
      } catch (error) {
        socket.emit('taskError', error instanceof Error ? error.message : 'Unknown error');
      }
    });

    socket.on('executeWorkflow', async (workflowData) => {
      try {
        const workflows = agentManager?.getAvailableWorkflows();
        const workflow = workflows?.find(w => w.id === workflowData.workflowId);
        
        if (!workflow) {
          socket.emit('workflowError', 'Workflow not found');
          return;
        }

        const result = await agentManager?.executeWorkflow(workflow);
        socket.emit('workflowResult', result);
      } catch (error) {
        socket.emit('workflowError', error instanceof Error ? error.message : 'Unknown error');
      }
    });
  });

  return io;
}

export function getSocket() {
  return io;
}

export function getAgentManager() {
  return agentManager;
}