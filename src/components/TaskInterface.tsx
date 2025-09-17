import { useState } from 'react';
import { Agent, Task } from '@/types/agent';

interface TaskInterfaceProps {
  tasks: Task[];
  agents: Agent[];
  onExecuteTask: (taskData: any) => Promise<any>;
}

export function TaskInterface({ tasks, agents, onExecuteTask }: TaskInterfaceProps) {
  const [selectedAgent, setSelectedAgent] = useState<string>('');
  const [taskType, setTaskType] = useState<string>('');
  const [taskDescription, setTaskDescription] = useState<string>('');
  const [taskParams, setTaskParams] = useState<string>('{}');
  const [isExecuting, setIsExecuting] = useState(false);

  const handleExecuteTask = async () => {
    if (!taskType || !taskDescription) {
      alert('Please fill in all required fields');
      return;
    }

    setIsExecuting(true);
    try {
      let parsedParams = {};
      if (taskParams.trim()) {
        parsedParams = JSON.parse(taskParams);
      }

      await onExecuteTask({
        type: taskType,
        description: taskDescription,
        result: parsedParams
      });

      setTaskType('');
      setTaskDescription('');
      setTaskParams('{}');
    } catch (error) {
      console.error('Task execution failed:', error);
      alert('Task execution failed: ' + (error as Error).message);
    } finally {
      setIsExecuting(false);
    }
  };

  const getAvailableTaskTypes = () => {
    const allCapabilities = agents.reduce((acc, agent) => {
      agent.capabilities.forEach(cap => {
        if (!acc.some(existing => existing.name === cap.name)) {
          acc.push({ ...cap, agentType: agent.type });
        }
      });
      return acc;
    }, [] as any[]);

    return allCapabilities;
  };

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const availableTaskTypes = getAvailableTaskTypes();

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Execute New Task</h3>
          <p className="text-sm text-gray-500 mt-1">Create and execute tasks with available agents</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Task Type
              </label>
              <select
                value={taskType}
                onChange={(e) => setTaskType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a task type...</option>
                {availableTaskTypes.map((cap) => (
                  <option key={cap.name} value={cap.name}>
                    {cap.name} ({cap.agentType})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Task Description
              </label>
              <input
                type="text"
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                placeholder="Describe what this task should do..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Task Parameters (JSON)
              </label>
              <textarea
                value={taskParams}
                onChange={(e) => setTaskParams(e.target.value)}
                placeholder='{"param1": "value1", "param2": "value2"}'
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {taskType && (
              <div className="md:col-span-2 p-4 bg-blue-50 rounded-lg">
                {availableTaskTypes.find(cap => cap.name === taskType) && (
                  <div>
                    <h4 className="font-medium text-blue-900">Task Information</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      {availableTaskTypes.find(cap => cap.name === taskType)?.description}
                    </p>
                    <p className="text-xs text-blue-600 mt-2">
                      Agent: {availableTaskTypes.find(cap => cap.name === taskType)?.agentType}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="md:col-span-2">
              <button
                onClick={handleExecuteTask}
                disabled={isExecuting || !taskType || !taskDescription}
                className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isExecuting && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                )}
                <span>{isExecuting ? 'Executing...' : 'Execute Task'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Task History</h3>
          <p className="text-sm text-gray-500 mt-1">All executed tasks and their results</p>
        </div>
        <div className="p-6">
          {tasks.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p>No tasks executed yet</p>
              <p className="text-sm">Execute your first task to see it here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => (
                <div key={task.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-medium text-gray-900">{task.description}</h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTaskStatusColor(task.status)}`}>
                          {task.status}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                        <span>Type: {task.type}</span>
                        <span>ID: {task.id}</span>
                        <span>Created: {new Date(task.createdAt).toLocaleString()}</span>
                      </div>
                      
                      {task.result && (
                        <div className="mt-3">
                          <h5 className="text-sm font-medium text-gray-700 mb-2">Result:</h5>
                          <div className="bg-gray-50 rounded-md p-3 text-sm">
                            <pre className="whitespace-pre-wrap text-gray-700 overflow-x-auto">
                              {JSON.stringify(task.result, null, 2)}
                            </pre>
                          </div>
                        </div>
                      )}
                      
                      {task.error && (
                        <div className="mt-3">
                          <h5 className="text-sm font-medium text-red-700 mb-2">Error:</h5>
                          <div className="bg-red-50 rounded-md p-3 text-sm text-red-700">
                            {task.error}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}