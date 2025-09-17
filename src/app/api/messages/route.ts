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
    const messages = manager.getMessages();
    return NextResponse.json(messages);
  } catch (error) {
    console.error('Failed to get messages:', error);
    return NextResponse.json(
      { error: 'Failed to get messages' },
      { status: 500 }
    );
  }
}