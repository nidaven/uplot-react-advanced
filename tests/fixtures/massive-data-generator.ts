/**
 * Massive Dataset Generator for Stress Testing
 * Generates realistic sensor data for 80 sensors over 90 days with hourly intervals
 * 
 * Total data points: 80 sensors × 24 hours × 90 days = 172,800 points per sensor
 * Total dataset size: 13,824,000 data points across all sensors
 */

export interface SensorConfig {
  id: string;
  name: string;
  type: 'temperature' | 'humidity' | 'pressure' | 'cpu' | 'memory' | 'network' | 'power' | 'vibration';
  unit: string;
  baseValue: number;
  variance: number;
  trendFactor?: number; // Long-term trend
  seasonalFactor?: number; // Daily/weekly patterns
  noiseFactor?: number; // Random noise
  anomalyProbability?: number; // Chance of anomalies
}

export interface MassiveDatasetConfig {
  sensors: SensorConfig[];
  startDate: Date;
  endDate: Date;
  intervalHours: number;
  includeGaps?: boolean; // Simulate missing data
  includeAnomalies?: boolean; // Simulate sensor anomalies
  compressionLevel?: 'none' | 'light' | 'heavy'; // Data compression strategies
}

export interface GeneratedDataset {
  metadata: {
    sensorCount: number;
    totalPoints: number;
    timeRange: { start: Date; end: Date };
    generationTime: number;
    memoryUsage: number;
  };
  timestamps: number[];
  sensors: {
    [sensorId: string]: {
      config: SensorConfig;
      data: (number | null)[];
      statistics: {
        min: number;
        max: number;
        avg: number;
        gaps: number;
        anomalies: number;
      };
    };
  };
}

// Predefined sensor configurations for realistic IoT scenarios
export const SENSOR_TEMPLATES: SensorConfig[] = [
  // Temperature sensors (20 sensors)
  ...Array.from({ length: 20 }, (_, i) => ({
    id: `temp_${i.toString().padStart(2, '0')}`,
    name: `Temperature Sensor ${i + 1}`,
    type: 'temperature' as const,
    unit: '°C',
    baseValue: 22 + Math.random() * 8, // 22-30°C
    variance: 3 + Math.random() * 2,
    trendFactor: (Math.random() - 0.5) * 0.1,
    seasonalFactor: 0.8 + Math.random() * 0.4,
    noiseFactor: 0.2 + Math.random() * 0.3,
    anomalyProbability: 0.001 + Math.random() * 0.002,
  })),
  
  // Humidity sensors (15 sensors)
  ...Array.from({ length: 15 }, (_, i) => ({
    id: `humid_${i.toString().padStart(2, '0')}`,
    name: `Humidity Sensor ${i + 1}`,
    type: 'humidity' as const,
    unit: '%',
    baseValue: 45 + Math.random() * 30, // 45-75%
    variance: 5 + Math.random() * 5,
    seasonalFactor: 0.6 + Math.random() * 0.8,
    noiseFactor: 0.3 + Math.random() * 0.2,
    anomalyProbability: 0.0015,
  })),
  
  // CPU usage sensors (15 sensors)
  ...Array.from({ length: 15 }, (_, i) => ({
    id: `cpu_${i.toString().padStart(2, '0')}`,
    name: `CPU Usage ${i + 1}`,
    type: 'cpu' as const,
    unit: '%',
    baseValue: 25 + Math.random() * 40, // 25-65%
    variance: 15 + Math.random() * 10,
    trendFactor: (Math.random() - 0.5) * 0.05,
    seasonalFactor: 0.3 + Math.random() * 0.4,
    noiseFactor: 0.4 + Math.random() * 0.3,
    anomalyProbability: 0.003,
  })),
  
  // Memory usage sensors (10 sensors)
  ...Array.from({ length: 10 }, (_, i) => ({
    id: `mem_${i.toString().padStart(2, '0')}`,
    name: `Memory Usage ${i + 1}`,
    type: 'memory' as const,
    unit: '%',
    baseValue: 40 + Math.random() * 35, // 40-75%
    variance: 8 + Math.random() * 7,
    trendFactor: Math.random() * 0.1, // Usually trending up
    seasonalFactor: 0.2 + Math.random() * 0.3,
    noiseFactor: 0.2 + Math.random() * 0.2,
    anomalyProbability: 0.002,
  })),
  
  // Network traffic sensors (10 sensors)
  ...Array.from({ length: 10 }, (_, i) => ({
    id: `net_${i.toString().padStart(2, '0')}`,
    name: `Network Traffic ${i + 1}`,
    type: 'network' as const,
    unit: 'MB/s',
    baseValue: 10 + Math.random() * 50, // 10-60 MB/s
    variance: 20 + Math.random() * 30,
    seasonalFactor: 0.5 + Math.random() * 1.0,
    noiseFactor: 0.6 + Math.random() * 0.4,
    anomalyProbability: 0.004,
  })),
  
  // Power consumption sensors (10 sensors)
  ...Array.from({ length: 10 }, (_, i) => ({
    id: `power_${i.toString().padStart(2, '0')}`,
    name: `Power Consumption ${i + 1}`,
    type: 'power' as const,
    unit: 'W',
    baseValue: 150 + Math.random() * 300, // 150-450W
    variance: 50 + Math.random() * 100,
    trendFactor: (Math.random() - 0.5) * 0.02,
    seasonalFactor: 0.4 + Math.random() * 0.6,
    noiseFactor: 0.3 + Math.random() * 0.3,
    anomalyProbability: 0.0025,
  })),
];

export class MassiveDataGenerator {
  private config: MassiveDatasetConfig;
  private startTime: number;

  constructor(config: Partial<MassiveDatasetConfig> = {}) {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (90 * 24 * 60 * 60 * 1000)); // 90 days ago

    this.config = {
      sensors: SENSOR_TEMPLATES,
      startDate,
      endDate,
      intervalHours: 1,
      includeGaps: true,
      includeAnomalies: true,
      compressionLevel: 'none',
      ...config,
    };

    this.startTime = performance.now();
  }

  /**
   * Generate the complete massive dataset
   */
  public generateDataset(): GeneratedDataset {
    console.log('🚀 Starting massive dataset generation...');
    console.log(`📊 Configuration: ${this.config.sensors.length} sensors, ${this.getTimePointsCount()} time points each`);
    
    const generationStart = performance.now();
    const memoryStart = this.getMemoryUsage();

    // Generate time series
    const timestamps = this.generateTimestamps();
    console.log(`⏰ Generated ${timestamps.length} timestamps`);

    // Generate sensor data
    const sensors: GeneratedDataset['sensors'] = {};
    let processedSensors = 0;

    for (const sensorConfig of this.config.sensors) {
      const sensorData = this.generateSensorData(sensorConfig, timestamps);
      sensors[sensorConfig.id] = sensorData;
      
      processedSensors++;
      if (processedSensors % 10 === 0) {
        console.log(`📈 Processed ${processedSensors}/${this.config.sensors.length} sensors`);
        // Force garbage collection hint
        if (global.gc) global.gc();
      }
    }

    const generationTime = performance.now() - generationStart;
    const memoryEnd = this.getMemoryUsage();
    
    const totalPoints = timestamps.length * this.config.sensors.length;
    
    console.log('✅ Dataset generation complete!');
    console.log(`📊 Total data points: ${totalPoints.toLocaleString()}`);
    console.log(`⚡ Generation time: ${(generationTime / 1000).toFixed(2)}s`);
    console.log(`🧠 Memory usage: ${((memoryEnd - memoryStart) / 1024 / 1024).toFixed(2)}MB`);

    return {
      metadata: {
        sensorCount: this.config.sensors.length,
        totalPoints,
        timeRange: { start: this.config.startDate, end: this.config.endDate },
        generationTime,
        memoryUsage: memoryEnd - memoryStart,
      },
      timestamps,
      sensors,
    };
  }

  /**
   * Generate streaming dataset for real-time testing
   */
  public *generateStreamingDataset(chunkSize: number = 100): Generator<{
    timestamps: number[];
    sensorData: { [sensorId: string]: (number | null)[] };
    chunkIndex: number;
    isComplete: boolean;
  }> {
    const allTimestamps = this.generateTimestamps();
    let chunkIndex = 0;

    for (let i = 0; i < allTimestamps.length; i += chunkSize) {
      const chunkTimestamps = allTimestamps.slice(i, i + chunkSize);
      const sensorData: { [sensorId: string]: (number | null)[] } = {};

      for (const sensorConfig of this.config.sensors) {
        sensorData[sensorConfig.id] = this.generateSensorDataForTimeRange(
          sensorConfig,
          chunkTimestamps,
          i // offset for continuity
        );
      }

      yield {
        timestamps: chunkTimestamps,
        sensorData,
        chunkIndex: chunkIndex++,
        isComplete: i + chunkSize >= allTimestamps.length,
      };
    }
  }

  private generateTimestamps(): number[] {
    const timestamps: number[] = [];
    const intervalMs = this.config.intervalHours * 60 * 60 * 1000;
    
    let currentTime = this.config.startDate.getTime();
    const endTime = this.config.endDate.getTime();

    while (currentTime <= endTime) {
      timestamps.push(Math.floor(currentTime / 1000)); // uPlot expects seconds
      currentTime += intervalMs;
    }

    return timestamps;
  }

  private generateSensorData(sensorConfig: SensorConfig, timestamps: number[]): GeneratedDataset['sensors'][string] {
    const data = this.generateSensorDataForTimeRange(sensorConfig, timestamps, 0);
    
    // Calculate statistics
    const validData = data.filter((v): v is number => v !== null);
    const statistics = {
      min: Math.min(...validData),
      max: Math.max(...validData),
      avg: validData.reduce((a, b) => a + b, 0) / validData.length,
      gaps: data.filter(v => v === null).length,
      anomalies: 0, // TODO: Count anomalies during generation
    };

    return {
      config: sensorConfig,
      data,
      statistics,
    };
  }

  private generateSensorDataForTimeRange(
    sensorConfig: SensorConfig,
    timestamps: number[],
    offset: number
  ): (number | null)[] {
    const data: (number | null)[] = [];
    
    for (let i = 0; i < timestamps.length; i++) {
      const globalIndex = offset + i;
      const timestamp = timestamps[i];
      
      // Simulate data gaps
      if (this.config.includeGaps && Math.random() < 0.001) {
        data.push(null);
        continue;
      }

      // Generate realistic sensor value
      let value = sensorConfig.baseValue;
      
      // Add trend
      if (sensorConfig.trendFactor) {
        value += sensorConfig.trendFactor * globalIndex * 0.001;
      }
      
      // Add seasonal patterns (daily/weekly cycles)
      if (sensorConfig.seasonalFactor) {
        const hourOfDay = new Date(timestamp * 1000).getHours();
        const dayOfWeek = new Date(timestamp * 1000).getDay();
        
        // Daily cycle
        const dailyCycle = Math.sin((hourOfDay / 24) * 2 * Math.PI) * sensorConfig.seasonalFactor;
        // Weekly cycle (reduced amplitude)
        const weeklyCycle = Math.sin((dayOfWeek / 7) * 2 * Math.PI) * sensorConfig.seasonalFactor * 0.3;
        
        value += dailyCycle + weeklyCycle;
      }
      
      // Add noise
      if (sensorConfig.noiseFactor) {
        value += (Math.random() - 0.5) * sensorConfig.variance * sensorConfig.noiseFactor;
      }
      
      // Add anomalies
      if (this.config.includeAnomalies && sensorConfig.anomalyProbability) {
        if (Math.random() < sensorConfig.anomalyProbability) {
          // Create anomaly: spike or drop
          const anomalyMultiplier = Math.random() > 0.5 ? 2 + Math.random() * 2 : 0.2 + Math.random() * 0.3;
          value *= anomalyMultiplier;
        }
      }
      
      // Apply sensor-specific constraints
      value = this.applySensorConstraints(value, sensorConfig);
      
      data.push(Number(value.toFixed(2)));
    }
    
    return data;
  }

  private applySensorConstraints(value: number, config: SensorConfig): number {
    switch (config.type) {
      case 'humidity':
        return Math.max(0, Math.min(100, value)); // 0-100%
      case 'cpu':
      case 'memory':
        return Math.max(0, Math.min(100, value)); // 0-100%
      case 'temperature':
        return Math.max(-50, Math.min(150, value)); // Reasonable temperature range
      case 'network':
      case 'power':
        return Math.max(0, value); // Non-negative
      default:
        return value;
    }
  }

  private getTimePointsCount(): number {
    const intervalMs = this.config.intervalHours * 60 * 60 * 1000;
    return Math.floor((this.config.endDate.getTime() - this.config.startDate.getTime()) / intervalMs) + 1;
  }

  private getMemoryUsage(): number {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      return process.memoryUsage().heapUsed;
    }
    // Fallback for browser environment
    return (performance as any).memory?.usedJSHeapSize || 0;
  }
}

// Utility functions for testing
export function createMassiveDatasetConfig(overrides: Partial<MassiveDatasetConfig> = {}): MassiveDatasetConfig {
  return {
    sensors: SENSOR_TEMPLATES,
    startDate: new Date(Date.now() - (90 * 24 * 60 * 60 * 1000)),
    endDate: new Date(),
    intervalHours: 1,
    includeGaps: true,
    includeAnomalies: true,
    compressionLevel: 'none',
    ...overrides,
  };
}

export function validateDatasetIntegrity(dataset: GeneratedDataset): {
  isValid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validate timestamp consistency
  const timestamps = dataset.timestamps;
  for (let i = 1; i < timestamps.length; i++) {
    if (timestamps[i] <= timestamps[i - 1]) {
      errors.push(`Timestamp order violation at index ${i}`);
    }
  }

  // Validate sensor data lengths
  for (const [sensorId, sensorData] of Object.entries(dataset.sensors)) {
    if (sensorData.data.length !== timestamps.length) {
      errors.push(`Data length mismatch for sensor ${sensorId}: expected ${timestamps.length}, got ${sensorData.data.length}`);
    }

    // Check for excessive gaps
    const gapPercentage = (sensorData.statistics.gaps / sensorData.data.length) * 100;
    if (gapPercentage > 10) {
      warnings.push(`High gap percentage (${gapPercentage.toFixed(1)}%) for sensor ${sensorId}`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}