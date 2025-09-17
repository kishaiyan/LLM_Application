import { Agent, AgentMessage } from '@/types/agent';

interface AgentMessagesProps {
  messages: AgentMessage[];
  agents: Agent[];
}

export function AgentMessages({ messages, agents }: AgentMessagesProps) {
  const getAgentById = (agentId: string) => {
    return agents.find(agent => agent.id === agentId);
  };

  const getMessageTypeIcon = (type: string) => {
    switch (type) {
      case 'success':
        return (
          <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'error':
        return (
          <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      case 'progress':
        return (
          <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  const getMessageTypeColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-50 border-green-200';
      case 'error': return 'bg-red-50 border-red-200';
      case 'progress': return 'bg-blue-50 border-blue-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const getAgentColor = (agentType: string) => {
    const colors: Record<string, string> = {
      research: 'bg-blue-500',
      code: 'bg-green-500',
      data: 'bg-purple-500',
      communication: 'bg-orange-500',
      coordinator: 'bg-gray-500'
    };
    return colors[agentType] || 'bg-gray-500';
  };

  const groupedMessages = messages.reduce((groups, message) => {
    const date = new Date(message.timestamp).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {} as Record<string, AgentMessage[]>);

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Agent Communication Log</h3>
          <p className="text-sm text-gray-500 mt-1">Real-time messages from all agents</p>
        </div>
      </div>

      {Object.keys(groupedMessages).length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8">
          <div className="text-center py-12 text-gray-500">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="font-medium">No messages yet</p>
            <p className="text-sm mt-1">Agent communications will appear here</p>
          </div>
        </div>
      ) : (
        Object.entries(groupedMessages)
          .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
          .map(([date, dayMessages]) => (
            <div key={date} className="space-y-4">
              <div className="sticky top-0 bg-gray-50 px-4 py-2 rounded-lg">
                <h4 className="font-medium text-gray-900">{date}</h4>
              </div>
              <div className="space-y-3">
                {dayMessages
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                  .map((message) => {
                    const agent = getAgentById(message.agentId);
                    return (
                      <div
                        key={message.id}
                        className={`border rounded-lg p-4 ${getMessageTypeColor(message.type)}`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getAgentColor(agent?.type || 'unknown')}`}>
                              <span className="text-white font-bold text-xs">
                                {agent?.type?.charAt(0).toUpperCase() || '?'}
                              </span>
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-medium text-gray-900">
                                {agent?.name || 'Unknown Agent'}
                              </span>
                              <span className="text-sm text-gray-500">
                                ({agent?.type || 'unknown'})
                              </span>
                              <div className="flex items-center space-x-1">
                                {getMessageTypeIcon(message.type)}
                              </div>
                            </div>
                            <p className="text-gray-700 mb-2">{message.content}</p>
                            <div className="text-xs text-gray-500">
                              {new Date(message.timestamp).toLocaleTimeString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          ))
      )}

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Message Statistics</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-gray-900">{messages.length}</div>
              <div className="text-sm text-gray-500">Total Messages</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600">
                {messages.filter(m => m.type === 'success').length}
              </div>
              <div className="text-sm text-gray-500">Success</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-red-600">
                {messages.filter(m => m.type === 'error').length}
              </div>
              <div className="text-sm text-gray-500">Errors</div>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {messages.filter(m => m.type === 'progress').length}
              </div>
              <div className="text-sm text-gray-500">In Progress</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}