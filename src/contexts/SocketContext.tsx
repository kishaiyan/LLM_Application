'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { Agent, Task, AgentMessage } from '@/types/agent';

interface SocketContextType {
  socket: Socket | null;
  connected: boolean;
  agents: Agent[];
  tasks: Task[];
  messages: AgentMessage[];
  executeTask: (taskData: any) => Promise<void>;
  executeWorkflow: (workflowId: string) => Promise<void>;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [messages, setMessages] = useState<AgentMessage[]>([]);

  useEffect(() => {
    const socketInstance = io(process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3000');
    
    socketInstance.on('connect', () => {
      console.log('Connected to socket server');
      setConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('Disconnected from socket server');
      setConnected(false);
    });

    socketInstance.on('agentStatus', (agentData: Agent[]) => {
      setAgents(agentData);
    });

    socketInstance.on('taskHistory', (taskData: Task[]) => {
      setTasks(taskData);
    });

    socketInstance.on('messages', (messageData: AgentMessage[]) => {
      setMessages(messageData);
    });

    socketInstance.on('taskCreated', (task: Task) => {
      setTasks(prev => [task, ...prev]);
    });

    socketInstance.on('taskCompleted', (task: Task) => {
      setTasks(prev => prev.map(t => t.id === task.id ? task : t));
    });

    socketInstance.on('taskFailed', (task: Task) => {
      setTasks(prev => prev.map(t => t.id === task.id ? task : t));
    });

    socketInstance.on('messageAdded', (message: AgentMessage) => {
      setMessages(prev => [message, ...prev.slice(0, 999)]);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const executeTask = async (taskData: any): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (!socket) {
        reject(new Error('Socket not connected'));
        return;
      }

      socket.emit('executeTask', taskData);

      const handleResult = (result: any) => {
        socket.off('taskResult', handleResult);
        socket.off('taskError', handleError);
        resolve(result);
      };

      const handleError = (error: string) => {
        socket.off('taskResult', handleResult);
        socket.off('taskError', handleError);
        reject(new Error(error));
      };

      socket.on('taskResult', handleResult);
      socket.on('taskError', handleError);
    });
  };

  const executeWorkflow = async (workflowId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (!socket) {
        reject(new Error('Socket not connected'));
        return;
      }

      socket.emit('executeWorkflow', { workflowId });

      const handleResult = (result: any) => {
        socket.off('workflowResult', handleResult);
        socket.off('workflowError', handleError);
        resolve(result);
      };

      const handleError = (error: string) => {
        socket.off('workflowResult', handleResult);
        socket.off('workflowError', handleError);
        reject(new Error(error));
      };

      socket.on('workflowResult', handleResult);
      socket.on('workflowError', handleError);
    });
  };

  return (
    <SocketContext.Provider 
      value={{ 
        socket, 
        connected, 
        agents, 
        tasks, 
        messages, 
        executeTask, 
        executeWorkflow 
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}