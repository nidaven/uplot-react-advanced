import { describe, it, expect } from 'vitest';
import { generateTimeSeriesData } from '../data';
import type { DataGenerationOptions } from '../data';

describe('Data Generation Utilities', () => {
  describe('generateTimeSeriesData', () => {
    it('should generate data with default parameters', () => {
      const data = generateTimeSeriesData();
      
      expect(data).toHaveLength(3); // timestamps, series1, series2
      expect(data[0]).toHaveLength(50); // default points
      expect(data[1]).toHaveLength(50);
      expect(data[2]).toHaveLength(50);
    });

    it('should respect custom point count', () => {
      const options: DataGenerationOptions = { points: 20 };
      const data = generateTimeSeriesData(options);
      
      expect(data[0]).toHaveLength(20);
      expect(data[1]).toHaveLength(20);
      expect(data[2]).toHaveLength(20);
    });

    it('should respect custom time step', () => {
      const options: DataGenerationOptions = { points: 3, timeStep: 30 };
      const data = generateTimeSeriesData(options);
      
      const timestamps = data[0];
      expect(timestamps).toHaveLength(3);
      
      // Check time differences (should be 30 seconds apart)
      expect(timestamps[1] - timestamps[0]).toBe(30);
      expect(timestamps[2] - timestamps[1]).toBe(30);
    });

    it('should generate valid timestamp sequence', () => {
      const data = generateTimeSeriesData({ points: 10 });
      const timestamps = data[0];
      
      // Timestamps should be in ascending order
      for (let i = 1; i < timestamps.length; i++) {
        expect(timestamps[i]).toBeGreaterThan(timestamps[i - 1]);
      }
      
      // Should be reasonable Unix timestamps (after 2020)
      expect(timestamps[0]).toBeGreaterThan(1577836800); // Jan 1, 2020
      expect(timestamps[timestamps.length - 1]).toBeLessThan(Date.now() / 1000 + 3600); // Within 1 hour of now
    });

    it('should generate realistic CPU usage data', () => {
      const data = generateTimeSeriesData({ points: 100 });
      const cpuData = data[1];
      
      // CPU data should be in reasonable range (typically 50-150 based on formula)
      cpuData.forEach(value => {
        expect(value).toBeGreaterThanOrEqual(40); // Math.sin range + base
        expect(value).toBeLessThanOrEqual(160);
        expect(typeof value).toBe('number');
        expect(isNaN(value)).toBe(false);
      });
    });

    it('should generate realistic memory usage data', () => {
      const data = generateTimeSeriesData({ points: 100 });
      const memoryData = data[2];
      
      // Memory data should be in reasonable range (typically 50-110 based on formula)
      memoryData.forEach(value => {
        expect(value).toBeGreaterThanOrEqual(40); // Math.cos range + base
        expect(value).toBeLessThanOrEqual(120);
        expect(typeof value).toBe('number');
        expect(isNaN(value)).toBe(false);
      });
    });

    it('should generate deterministic data patterns', () => {
      // Data should follow predictable mathematical patterns
      const data1 = generateTimeSeriesData({ points: 10, timeStep: 60 });
      const data2 = generateTimeSeriesData({ points: 10, timeStep: 60 });
      
      // Since we use current time, timestamps will be different
      // but the mathematical patterns in series data should be similar in shape
      const series1_1 = data1[1];
      const series1_2 = data2[1];
      
      // Both should follow sin wave pattern - check relative differences
      for (let i = 1; i < series1_1.length; i++) {
        const diff1 = series1_1[i] - series1_1[i-1];
        const diff2 = series1_2[i] - series1_2[i-1];
        
        // Differences should be very similar (within floating point precision)
        expect(Math.abs(diff1 - diff2)).toBeLessThan(0.0001);
      }
    });

    it('should handle edge cases', () => {
      // Single point
      const singlePoint = generateTimeSeriesData({ points: 1 });
      expect(singlePoint[0]).toHaveLength(1);
      expect(singlePoint[1]).toHaveLength(1);
      expect(singlePoint[2]).toHaveLength(1);
      
      // Large dataset
      const largeDataset = generateTimeSeriesData({ points: 10000 });
      expect(largeDataset[0]).toHaveLength(10000);
      expect(largeDataset[1]).toHaveLength(10000);
      expect(largeDataset[2]).toHaveLength(10000);
      
      // Very small time step
      const smallStep = generateTimeSeriesData({ points: 5, timeStep: 1 });
      const timestamps = smallStep[0];
      for (let i = 1; i < timestamps.length; i++) {
        expect(timestamps[i] - timestamps[i-1]).toBe(1);
      }
    });

    it('should be compatible with uPlot AlignedData format', () => {
      const data = generateTimeSeriesData();
      
      // Should be array of arrays
      expect(Array.isArray(data)).toBe(true);
      expect(data.every(series => Array.isArray(series))).toBe(true);
      
      // First series should be timestamps (x-axis)
      expect(data[0].every(value => typeof value === 'number')).toBe(true);
      
      // Subsequent series should be numeric data
      expect(data[1].every(value => typeof value === 'number')).toBe(true);
      expect(data[2].every(value => typeof value === 'number')).toBe(true);
      
      // All series should have same length
      const length = data[0].length;
      expect(data.every(series => series.length === length)).toBe(true);
    });

    it('should work with useState pattern as intended', () => {
      // Simulate the usage pattern from ChartDemo
      const mockSetState = (initializer: () => any) => {
        if (typeof initializer === 'function') {
          return [initializer(), () => {}];
        }
        return [initializer, () => {}];
      };
      
      // Simulate: useState(() => generateTimeSeriesData(...))[0]
      const [data] = mockSetState(() => generateTimeSeriesData({ points: 10 }));
      
      expect(data).toBeDefined();
      expect(data).toHaveLength(3);
      expect(data[0]).toHaveLength(10);
    });
  });
});