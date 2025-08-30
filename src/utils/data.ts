import type { AlignedData } from 'uplot';

export interface DataGenerationOptions {
  points?: number;
  timeStep?: number; // seconds between data points
}

export function generateTimeSeriesData(options: DataGenerationOptions = {}): AlignedData {
  const { points = 50, timeStep = 60 } = options;
  
  const timestamps = [];
  const series1 = [];
  const series2 = [];
  
  const now = Date.now() / 1000;
  
  for (let i = 0; i < points; i++) {
    const timestamp = now - (points - i) * timeStep;
    timestamps.push(timestamp);
    series1.push(Math.sin(i / 10) * 50 + 100);
    series2.push(Math.cos(i / 8) * 30 + 80);
  }
  
  return [timestamps, series1, series2];
}