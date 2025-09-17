import { NextRequest, NextResponse } from 'next/server';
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
    const tasks = manager.getTaskHistory();
    return NextResponse.json(tasks);
  } catch (error) {
    console.error('Failed to get task history:', error);
    return NextResponse.json(
      { error: 'Failed to get task history' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, description, result } = body;

    if (!type || !description) {
      return NextResponse.json(
        { error: 'Type and description are required' },
        { status: 400 }
      );
    }

    const manager = getAgentManager();
    const task = await manager.executeTask({
      type,
      description,
      result
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error('Failed to execute task:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to execute task' },
      { status: 500 }
    );
  }
}