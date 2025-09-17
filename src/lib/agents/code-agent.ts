import { BaseAgent } from './base-agent';
import { Task, AgentCapability } from '@/types/agent';

export class CodeAgent extends BaseAgent {
  constructor() {
    const capabilities: AgentCapability[] = [
      {
        name: 'analyze_code',
        description: 'Analyze code quality, structure, and potential issues',
        parameters: { code: 'string', language: 'string' }
      },
      {
        name: 'generate_code',
        description: 'Generate code based on specifications',
        parameters: { specification: 'string', language: 'string' }
      },
      {
        name: 'refactor_code',
        description: 'Refactor existing code for better structure',
        parameters: { code: 'string', goals: 'array' }
      },
      {
        name: 'review_code',
        description: 'Perform code review and suggest improvements',
        parameters: { code: 'string', criteria: 'array' }
      }
    ];

    super('code', 'Code Assistant', 'Analyzes, generates, and reviews code', capabilities);
  }

  async executeTask(task: Task): Promise<any> {
    switch (task.type) {
      case 'analyze_code':
        return this.analyzeCode(task);
      case 'generate_code':
        return this.generateCode(task);
      case 'refactor_code':
        return this.refactorCode(task);
      case 'review_code':
        return this.reviewCode(task);
      default:
        throw new Error(`Unknown task type: ${task.type}`);
    }
  }

  private async analyzeCode(task: Task): Promise<any> {
    await this.simulateWork(2000);
    
    const { code, language = 'javascript' } = task.result || {};
    
    if (!code) {
      throw new Error('No code provided for analysis');
    }

    const issues = [
      {
        type: 'warning',
        line: 1,
        message: 'Consider using const instead of let for immutable variables',
        severity: 'medium'
      },
      {
        type: 'info',
        line: 5,
        message: 'Function could benefit from JSDoc documentation',
        severity: 'low'
      }
    ];

    return {
      language,
      codeMetrics: {
        linesOfCode: code.split('\n').length,
        complexity: Math.floor(Math.random() * 10) + 1,
        maintainabilityIndex: Math.floor(Math.random() * 40) + 60
      },
      issues,
      suggestions: [
        'Add error handling',
        'Improve variable naming',
        'Add unit tests'
      ],
      qualityScore: 0.85
    };
  }

  private async generateCode(task: Task): Promise<any> {
    await this.simulateWork(3000);
    
    const { specification, language = 'javascript' } = task.result || {};
    
    if (!specification) {
      throw new Error('No specification provided for code generation');
    }

    const generatedCode = this.generateSampleCode(specification, language);
    
    return {
      specification,
      language,
      generatedCode,
      explanation: `Generated ${language} code based on the provided specification.`,
      features: [
        'Error handling included',
        'Type safety implemented',
        'Clean code principles followed'
      ]
    };
  }

  private async refactorCode(task: Task): Promise<any> {
    await this.simulateWork(2500);
    
    const { code, goals = [] } = task.result || {};
    
    if (!code) {
      throw new Error('No code provided for refactoring');
    }

    return {
      originalCode: code,
      refactoredCode: this.refactorSampleCode(code),
      improvements: [
        'Extracted utility functions',
        'Improved variable naming',
        'Added error handling',
        'Optimized performance'
      ],
      goalsAchieved: goals,
      impactAssessment: {
        readability: '+25%',
        maintainability: '+30%',
        performance: '+15%'
      }
    };
  }

  private async reviewCode(task: Task): Promise<any> {
    await this.simulateWork(2000);
    
    const { code, criteria = [] } = task.result || {};
    
    if (!code) {
      throw new Error('No code provided for review');
    }

    return {
      overallRating: 4.2,
      criteriaScores: criteria.map((criterion: string) => ({
        criterion,
        score: Math.random() * 2 + 3,
        feedback: `Code meets ${criterion} requirements well.`
      })),
      strengths: [
        'Clean and readable code structure',
        'Good error handling practices',
        'Proper use of design patterns'
      ],
      improvements: [
        'Add more comprehensive unit tests',
        'Consider edge case handling',
        'Optimize algorithm efficiency'
      ],
      recommendations: [
        'Follow up with integration tests',
        'Document complex logic sections',
        'Consider performance profiling'
      ]
    };
  }

  private generateSampleCode(specification: string, language: string): string {
    const templates: Record<string, string> = {
      javascript: `
// Generated code for: ${specification}
function implementSolution(input) {
  try {
    // Implementation based on specification
    const result = processInput(input);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

function processInput(input) {
  // Process the input according to specification
  return input;
}

module.exports = { implementSolution };`,
      
      python: `
# Generated code for: ${specification}
def implement_solution(input_data):
    """
    Implementation based on specification: ${specification}
    """
    try:
        result = process_input(input_data)
        return {"success": True, "data": result}
    except Exception as error:
        return {"success": False, "error": str(error)}

def process_input(input_data):
    """Process the input according to specification"""
    return input_data`
    };

    return templates[language] || templates.javascript;
  }

  private refactorSampleCode(code: string): string {
    return `// Refactored version\n${code}\n\n// Added improvements:\n// - Better error handling\n// - Improved naming\n// - Added documentation`;
  }

  private async simulateWork(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}