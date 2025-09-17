import { NextResponse } from 'next/server';
import { AgentManager } from '@/lib/agent-manager';

let agentManager: AgentManager | null = null;

function getAgentManager() {
  if (!agentManager) {
    agentManager = new AgentManager();
  }
  return agentManager;
}

export async function GET() {
  try {
    const manager = getAgentManager();
    const workflows = manager.getAvailableWorkflows();
    return NextResponse.json(workflows);
  } catch (error) {
    console.error('Failed to get workflows:', error);
    return NextResponse.json(
      { error: 'Failed to get workflows' },
      { status: 500 }
    );
  }
}