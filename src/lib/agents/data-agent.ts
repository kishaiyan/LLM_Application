import { BaseAgent } from './base-agent';
import { Task, AgentCapability } from '@/types/agent';

export class DataAgent extends BaseAgent {
  constructor() {
    const capabilities: AgentCapability[] = [
      {
        name: 'process_data',
        description: 'Process and transform data',
        parameters: { data: 'any', transformations: 'array' }
      },
      {
        name: 'analyze_data',
        description: 'Perform statistical analysis on data',
        parameters: { data: 'any', analysisType: 'string' }
      },
      {
        name: 'visualize_data',
        description: 'Create data visualizations',
        parameters: { data: 'any', chartType: 'string' }
      },
      {
        name: 'validate_data',
        description: 'Validate data quality and integrity',
        parameters: { data: 'any', schema: 'object' }
      }
    ];

    super('data', 'Data Processor', 'Processes, analyzes, and visualizes data', capabilities);
  }

  async executeTask(task: Task): Promise<any> {
    switch (task.type) {
      case 'process_data':
        return this.processData(task);
      case 'analyze_data':
        return this.analyzeData(task);
      case 'visualize_data':
        return this.visualizeData(task);
      case 'validate_data':
        return this.validateData(task);
      default:
        throw new Error(`Unknown task type: ${task.type}`);
    }
  }

  private async processData(task: Task): Promise<any> {
    await this.simulateWork(2000);
    
    const { data, transformations = [] } = task.result || {};
    
    if (!data) {
      throw new Error('No data provided for processing');
    }

    const processedData = Array.isArray(data) ? data : [data];
    
    return {
      originalCount: processedData.length,
      processedCount: processedData.length,
      transformationsApplied: transformations,
      processedData: processedData.map((item, index) => ({
        ...item,
        id: index + 1,
        processedAt: new Date().toISOString()
      })),
      summary: {
        totalRecords: processedData.length,
        transformations: transformations.length,
        processingTime: '2.1s'
      }
    };
  }

  private async analyzeData(task: Task): Promise<any> {
    await this.simulateWork(3000);
    
    const { data, analysisType = 'descriptive' } = task.result || {};
    
    if (!data) {
      throw new Error('No data provided for analysis');
    }

    const dataArray = Array.isArray(data) ? data : [data];
    const numericValues = dataArray
      .map(item => typeof item === 'number' ? item : Object.values(item).find(v => typeof v === 'number'))
      .filter(v => v !== undefined) as number[];

    const statistics = this.calculateStatistics(numericValues);

    return {
      analysisType,
      dataSize: dataArray.length,
      statistics,
      insights: [
        'Data shows normal distribution pattern',
        'No significant outliers detected',
        'Strong correlation between key variables'
      ],
      recommendations: [
        'Consider additional data collection',
        'Investigate seasonal patterns',
        'Apply predictive modeling'
      ]
    };
  }

  private async visualizeData(task: Task): Promise<any> {
    await this.simulateWork(1500);
    
    const { data, chartType = 'bar' } = task.result || {};
    
    if (!data) {
      throw new Error('No data provided for visualization');
    }

    const chartConfig = {
      type: chartType,
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
        datasets: [{
          label: 'Sample Data',
          data: [12, 19, 3, 5, 2],
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    };

    return {
      chartType,
      chartConfig,
      description: `${chartType} chart visualization of the provided data`,
      insights: [
        'Clear trends visible in the data',
        'Peak values identified in specific periods',
        'Overall positive growth pattern'
      ]
    };
  }

  private async validateData(task: Task): Promise<any> {
    await this.simulateWork(1000);
    
    const { data, schema } = task.result || {};
    
    if (!data) {
      throw new Error('No data provided for validation');
    }

    const dataArray = Array.isArray(data) ? data : [data];
    const validationResults = dataArray.map((item, index) => ({
      index,
      isValid: Math.random() > 0.1, // 90% validity rate
      errors: Math.random() > 0.8 ? ['Missing required field'] : [],
      warnings: Math.random() > 0.7 ? ['Data format inconsistency'] : []
    }));

    const validCount = validationResults.filter(r => r.isValid).length;
    const errorCount = validationResults.filter(r => r.errors.length > 0).length;

    return {
      totalRecords: dataArray.length,
      validRecords: validCount,
      invalidRecords: dataArray.length - validCount,
      errorCount,
      validationRate: (validCount / dataArray.length) * 100,
      schemaUsed: schema ? 'Custom schema' : 'Default validation',
      validationResults,
      summary: {
        status: validCount === dataArray.length ? 'passed' : 'failed',
        issues: errorCount > 0 ? `${errorCount} records with errors` : 'No issues found'
      }
    };
  }

  private calculateStatistics(values: number[]): Record<string, number> {
    if (values.length === 0) {
      return { count: 0, mean: 0, median: 0, std: 0, min: 0, max: 0 };
    }

    const sorted = [...values].sort((a, b) => a - b);
    const count = values.length;
    const sum = values.reduce((acc, val) => acc + val, 0);
    const mean = sum / count;
    
    const median = count % 2 === 0 
      ? (sorted[count / 2 - 1] + sorted[count / 2]) / 2
      : sorted[Math.floor(count / 2)];
    
    const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / count;
    const std = Math.sqrt(variance);

    return {
      count,
      mean: Number(mean.toFixed(2)),
      median: Number(median.toFixed(2)),
      std: Number(std.toFixed(2)),
      min: Math.min(...values),
      max: Math.max(...values)
    };
  }

  private async simulateWork(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}