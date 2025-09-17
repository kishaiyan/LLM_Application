'use client';

import { useState, useEffect } from 'react';
import { AgentDashboard } from '@/components/AgentDashboard';
import { TaskInterface } from '@/components/TaskInterface';
import { WorkflowRunner } from '@/components/WorkflowRunner';
import { AgentMessages } from '@/components/AgentMessages';
import { Agent, Task, AgentMessage, Workflow } from '@/types/agent';

export default function Home() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks' | 'workflows' | 'messages'>('dashboard');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchAgentStatus();
    fetchWorkflows();
    const interval = setInterval(() => {
      fetchAgentStatus();
      fetchTasks();
      fetchMessages();
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const fetchAgentStatus = async () => {
    try {
      const response = await fetch('/api/agents');
      const data = await response.json();
      setAgents(data);
    } catch (error) {
      console.error('Failed to fetch agent status:', error);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks');
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await fetch('/api/messages');
      const data = await response.json();
      setMessages(data);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const fetchWorkflows = async () => {
    try {
      const response = await fetch('/api/workflows');
      const data = await response.json();
      setWorkflows(data);
    } catch (error) {
      console.error('Failed to fetch workflows:', error);
    }
  };

  const executeTask = async (taskData: any) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to execute task');
      }
      
      const result = await response.json();
      await fetchTasks();
      await fetchAgentStatus();
      return result;
    } catch (error) {
      console.error('Failed to execute task:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const executeWorkflow = async (workflowId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/workflows/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workflowId })
      });
      
      if (!response.ok) {
        throw new Error('Failed to execute workflow');
      }
      
      const result = await response.json();
      await fetchTasks();
      await fetchAgentStatus();
      return result;
    } catch (error) {
      console.error('Failed to execute workflow:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Agentic AI System</h1>
              <p className="text-sm text-gray-600">Multi-agent orchestration platform</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">
                  {agents.filter(a => a.status === 'idle').length} agents ready
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600">
                  {agents.filter(a => a.status === 'busy').length} agents working
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'tasks', label: 'Tasks' },
              { id: 'workflows', label: 'Workflows' },
              { id: 'messages', label: 'Messages' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-25 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="text-gray-900 font-medium">Processing...</span>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <AgentDashboard 
            agents={agents} 
            tasks={tasks.slice(0, 10)} 
            messages={messages.slice(0, 20)} 
          />
        )}

        {activeTab === 'tasks' && (
          <TaskInterface 
            tasks={tasks} 
            agents={agents} 
            onExecuteTask={executeTask} 
          />
        )}

        {activeTab === 'workflows' && (
          <WorkflowRunner 
            workflows={workflows} 
            onExecuteWorkflow={executeWorkflow} 
          />
        )}

        {activeTab === 'messages' && (
          <AgentMessages 
            messages={messages} 
            agents={agents} 
          />
        )}
      </main>
    </div>
  );
}
