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
    const agents = manager.getAgentStatus();
    return NextResponse.json(agents);
  } catch (error) {
    console.error('Failed to get agent status:', error);
    return NextResponse.json(
      { error: 'Failed to get agent status' },
      { status: 500 }
    );
  }
}