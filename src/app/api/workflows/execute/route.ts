import { NextRequest, NextResponse } from 'next/server';
import { AgentManager } from '@/lib/agent-manager';

let agentManager: AgentManager | null = null;

function getAgentManager() {
  if (!agentManager) {
    agentManager = new AgentManager();
  }
  return agentManager;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workflowId } = body;

    if (!workflowId) {
      return NextResponse.json(
        { error: 'Workflow ID is required' },
        { status: 400 }
      );
    }

    const manager = getAgentManager();
    const workflows = manager.getAvailableWorkflows();
    const workflow = workflows.find(w => w.id === workflowId);

    if (!workflow) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      );
    }

    const result = await manager.executeWorkflow(workflow);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to execute workflow:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to execute workflow' },
      { status: 500 }
    );
  }
}