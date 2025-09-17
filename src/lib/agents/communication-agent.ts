import { BaseAgent } from './base-agent';
import { Task, AgentCapability } from '@/types/agent';

export class CommunicationAgent extends BaseAgent {
  constructor() {
    const capabilities: AgentCapability[] = [
      {
        name: 'send_email',
        description: 'Send email notifications',
        parameters: { to: 'string', subject: 'string', content: 'string' }
      },
      {
        name: 'api_request',
        description: 'Make external API requests',
        parameters: { url: 'string', method: 'string', data: 'object' }
      },
      {
        name: 'webhook_call',
        description: 'Call webhook endpoints',
        parameters: { url: 'string', payload: 'object' }
      },
      {
        name: 'format_message',
        description: 'Format messages for different channels',
        parameters: { content: 'string', format: 'string' }
      }
    ];

    super('communication', 'Communication Hub', 'Handles external communications and API integrations', capabilities);
  }

  async executeTask(task: Task): Promise<any> {
    switch (task.type) {
      case 'send_email':
        return this.sendEmail(task);
      case 'api_request':
        return this.makeApiRequest(task);
      case 'webhook_call':
        return this.callWebhook(task);
      case 'format_message':
        return this.formatMessage(task);
      default:
        throw new Error(`Unknown task type: ${task.type}`);
    }
  }

  private async sendEmail(task: Task): Promise<any> {
    await this.simulateWork(1500);
    
    const { to, subject, content } = task.result || {};
    
    if (!to || !subject || !content) {
      throw new Error('Missing required email parameters: to, subject, content');
    }

    return {
      messageId: `email_${Date.now()}`,
      to,
      subject,
      status: 'sent',
      deliveryTime: new Date().toISOString(),
      provider: 'mock-email-service',
      tracking: {
        delivered: true,
        opened: false,
        clicked: false
      }
    };
  }

  private async makeApiRequest(task: Task): Promise<any> {
    await this.simulateWork(2000);
    
    const { url, method = 'GET', data } = task.result || {};
    
    if (!url) {
      throw new Error('URL is required for API request');
    }

    const mockResponse = {
      status: 200,
      statusText: 'OK',
      data: {
        message: 'API request successful',
        timestamp: new Date().toISOString(),
        requestMethod: method,
        requestUrl: url,
        requestData: data
      },
      headers: {
        'content-type': 'application/json',
        'x-api-version': '1.0'
      },
      responseTime: Math.floor(Math.random() * 500) + 100
    };

    return {
      request: {
        url,
        method,
        data,
        timestamp: new Date().toISOString()
      },
      response: mockResponse,
      success: true
    };
  }

  private async callWebhook(task: Task): Promise<any> {
    await this.simulateWork(1000);
    
    const { url, payload } = task.result || {};
    
    if (!url) {
      throw new Error('Webhook URL is required');
    }

    return {
      webhookUrl: url,
      payload,
      status: 'delivered',
      responseCode: 200,
      deliveryAttempts: 1,
      deliveryTime: new Date().toISOString(),
      response: {
        acknowledged: true,
        processedAt: new Date().toISOString()
      }
    };
  }

  private async formatMessage(task: Task): Promise<any> {
    await this.simulateWork(500);
    
    const { content, format = 'plain' } = task.result || {};
    
    if (!content) {
      throw new Error('Content is required for message formatting');
    }

    const formatters: Record<string, (content: string) => any> = {
      plain: (text) => ({ text, format: 'plain' }),
      html: (text) => ({ 
        html: `<div><p>${text}</p></div>`, 
        format: 'html' 
      }),
      markdown: (text) => ({ 
        markdown: `## Message\n\n${text}`, 
        format: 'markdown' 
      }),
      json: (text) => ({ 
        json: JSON.stringify({ message: text, timestamp: new Date().toISOString() }), 
        format: 'json' 
      }),
      slack: (text) => ({
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*Message:* ${text}`
            }
          }
        ],
        format: 'slack'
      })
    };

    const formatter = formatters[format] || formatters.plain;
    const formattedMessage = formatter(content);

    return {
      originalContent: content,
      targetFormat: format,
      formattedMessage,
      metadata: {
        formattedAt: new Date().toISOString(),
        characterCount: content.length,
        wordCount: content.split(/\s+/).length
      }
    };
  }

  private async simulateWork(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}