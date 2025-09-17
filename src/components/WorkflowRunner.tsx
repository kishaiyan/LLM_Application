import { useState } from 'react';
import { Workflow } from '@/types/agent';

interface WorkflowRunnerProps {
  workflows: Workflow[];
  onExecuteWorkflow: (workflowId: string) => Promise<any>;
}

export function WorkflowRunner({ workflows, onExecuteWorkflow }: WorkflowRunnerProps) {
  const [executingWorkflow, setExecutingWorkflow] = useState<string | null>(null);
  const [workflowResults, setWorkflowResults] = useState<Record<string, any>>({});

  const handleExecuteWorkflow = async (workflowId: string) => {
    setExecutingWorkflow(workflowId);
    try {
      const result = await onExecuteWorkflow(workflowId);
      setWorkflowResults(prev => ({ ...prev, [workflowId]: result }));
    } catch (error) {
      console.error('Workflow execution failed:', error);
      alert('Workflow execution failed: ' + (error as Error).message);
    } finally {
      setExecutingWorkflow(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAgentTypeColor = (agentType: string) => {
    const colors: Record<string, string> = {
      research: 'bg-blue-100 text-blue-800',
      code: 'bg-green-100 text-green-800',
      data: 'bg-purple-100 text-purple-800',
      communication: 'bg-orange-100 text-orange-800',
      coordinator: 'bg-gray-100 text-gray-800'
    };
    return colors[agentType] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Available Workflows</h3>
          <p className="text-sm text-gray-500 mt-1">Pre-configured multi-agent workflows</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {workflows.map((workflow) => (
              <div key={workflow.id} className="border border-gray-200 rounded-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-medium text-gray-900">{workflow.name}</h4>
                    <p className="text-sm text-gray-500 mt-1">{workflow.description}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(workflow.status)}`}>
                    {workflow.status}
                  </span>
                </div>

                <div className="mb-4">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Workflow Steps:</h5>
                  <div className="space-y-2">
                    {workflow.steps.map((step, index) => (
                      <div key={step.id} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-md">
                        <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-xs font-medium text-gray-700">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">{step.name}</div>
                          <div className="text-xs text-gray-500">{step.description}</div>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getAgentTypeColor(step.agentType)}`}>
                          {step.agentType}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleExecuteWorkflow(workflow.id)}
                  disabled={executingWorkflow === workflow.id}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {executingWorkflow === workflow.id && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  )}
                  <span>
                    {executingWorkflow === workflow.id ? 'Executing...' : 'Execute Workflow'}
                  </span>
                </button>

                {workflowResults[workflow.id] && (
                  <div className="mt-4 p-4 bg-green-50 rounded-md">
                    <h5 className="text-sm font-medium text-green-700 mb-2">Execution Result:</h5>
                    <div className="text-sm text-green-600">
                      <pre className="whitespace-pre-wrap overflow-x-auto">
                        {JSON.stringify(workflowResults[workflow.id], null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Workflow Designer</h3>
          <p className="text-sm text-gray-500 mt-1">Create custom workflows (Coming Soon)</p>
        </div>
        <div className="p-6">
          <div className="text-center py-12 text-gray-500">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
              </svg>
            </div>
            <p className="font-medium">Custom Workflow Designer</p>
            <p className="text-sm mt-1">Visual workflow builder coming in future update</p>
          </div>
        </div>
      </div>
    </div>
  );
}