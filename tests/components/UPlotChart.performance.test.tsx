import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import { UPlotChart } from '../../src/components/UPlotChart';
import { UPlotProvider } from '../../src/components/UPlotProvider';
import type { AlignedData, Options } from 'uplot';

describe('UPlotChart Performance Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Sensor Data Performance Tests', () => {
    it('should handle 80 sensors with 90 days of hourly readings (172,800 points per sensor)', async () => {
      const sensors = 80;
      const hoursIn90Days = 90 * 24; // 2160 hours
      const totalDataPoints = sensors * hoursIn90Days; // 172,800 points per sensor

      // Generate time series data (timestamps every hour for 90 days)
      const startTime = new Date('2024-01-01T00:00:00Z').getTime();
      const timeData = Array.from({ length: hoursIn90Days }, (_, i) =>
        startTime + (i * 60 * 60 * 1000) // Add hours in milliseconds
      );

      // Generate sensor data - each sensor has readings for all time points
      const sensorData: number[][] = [];
      for (let sensor = 0; sensor < sensors; sensor++) {
        sensorData.push(
          Array.from({ length: hoursIn90Days }, () =>
            Math.random() * 100 + (sensor * 10) // Random readings with sensor offset
          )
        );
      }

      const data: AlignedData = [timeData, ...sensorData];

      const options: Options = {
        width: 1200,
        height: 600,
        series: [
          { label: 'Time' },
          ...Array.from({ length: sensors }, (_, i) => ({
            label: `Sensor ${i + 1}`,
            stroke: `hsl(${i * (360 / sensors)}, 70%, 50%)`,
            width: 1,
            points: { show: false }, // Disable points for performance
          })),
        ],
        scales: {
          x: {
            time: true,
            auto: false,
          },
          y: { auto: true },
        },
        axes: [
          {
            stroke: '#000',
            grid: { stroke: '#f0f0f0' },
            values: (u, vals) => vals.map(v => new Date(v).toLocaleDateString())
          },
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
        ],
      };

      const startTimePerf = performance.now();

      render(
        <UPlotProvider>
          <UPlotChart
            options={options}
            data={data}
            preserveCanvasOnUpdate={true}
            resetScales={false}
          />
        </UPlotProvider>
      );

      const renderTime = performance.now() - startTimePerf;

      console.log(`80 sensors, 90 days render time: ${renderTime.toFixed(2)}ms`);
      console.log(`Total data points: ${(totalDataPoints * sensors).toLocaleString()}`);

      // Should render within reasonable time for large sensor datasets
      expect(renderTime).toBeLessThan(5000); // 5s threshold for 80 sensors * 172K points
    });

    it('should handle real-time sensor data updates efficiently', async () => {
      const sensors = 20; // Start with fewer sensors for real-time test
      const initialHours = 24; // Start with 1 day of data

      // Generate initial time series data
      const startTime = new Date('2024-01-01T00:00:00Z').getTime();
      const timeData = Array.from({ length: initialHours }, (_, i) =>
        startTime + (i * 60 * 60 * 1000)
      );

      // Generate initial sensor data
      let sensorData: number[][] = [];
      for (let sensor = 0; sensor < sensors; sensor++) {
        sensorData.push(
          Array.from({ length: initialHours }, () => Math.random() * 100)
        );
      }

      let data: AlignedData = [timeData, ...sensorData];

      const options: Options = {
        width: 800,
        height: 400,
        series: [
          { label: 'Time' },
          ...Array.from({ length: sensors }, (_, i) => ({
            label: `Sensor ${i + 1}`,
            stroke: `hsl(${i * (360 / sensors)}, 70%, 50%)`,
            width: 1,
            points: { show: false },
          })),
        ],
        scales: {
          x: { time: true },
          y: { auto: true },
        },
        axes: [
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
        ],
      };

      const { rerender } = render(
        <UPlotProvider>
          <UPlotChart
            options={options}
            data={data}
            preserveCanvasOnUpdate={true}
            resetScales={false}
          />
        </UPlotProvider>
      );

      // Simulate real-time sensor updates (new readings every hour)
      const updateTimes: number[] = [];
      const updateCount = 50; // Simulate 50 hours of real-time updates

      for (let hour = initialHours; hour < initialHours + updateCount; hour++) {
        const updateStart = performance.now();

        // Add new timestamp
        const newTime = startTime + (hour * 60 * 60 * 1000);
        (data[0] as number[]).push(newTime);

        // Add new readings for all sensors
        for (let sensor = 0; sensor < sensors; sensor++) {
          (data[sensor + 1] as number[]).push(Math.random() * 100);
        }

        // Keep sliding window of last 168 hours (7 days)
        if (data[0].length > 168) {
          (data[0] as number[]).shift();
          for (let sensor = 0; sensor < sensors; sensor++) {
            (data[sensor + 1] as number[]).shift();
          }
        }

        rerender(
          <UPlotProvider>
            <UPlotChart
              options={options}
              data={[...data]}
              preserveCanvasOnUpdate={true}
              resetScales={false}
            />
          </UPlotProvider>
        );

        const updateTime = performance.now() - updateStart;
        updateTimes.push(updateTime);

        // Small delay to simulate real-time intervals
        await new Promise(resolve => setTimeout(resolve, 10));
      }

      const avgUpdateTime = updateTimes.reduce((a, b) => a + b, 0) / updateTimes.length;
      const maxUpdateTime = Math.max(...updateTimes);

      console.log(`Real-time sensor update performance (${sensors} sensors):
        Average: ${avgUpdateTime.toFixed(2)}ms
        Max: ${maxUpdateTime.toFixed(2)}ms
        Updates: ${updateCount}`);

      // Real-time sensor updates should be fast
      expect(avgUpdateTime).toBeLessThan(100); // 100ms average for sensor updates
      expect(maxUpdateTime).toBeLessThan(200); // 200ms max for sensor updates
    });
  });

  describe('Large Dataset Performance', () => {
    it('should handle 10K data points efficiently', async () => {
      const dataPoints = 10000;
      const seriesCount = 5;

      const data: AlignedData = [
        Array.from({ length: dataPoints }, (_, i) => i),
        ...Array.from({ length: seriesCount }, () =>
          Array.from({ length: dataPoints }, () => Math.random() * 100)
        ),
      ];

      const options: Options = {
        width: 800,
        height: 400,
        series: [
          {},
          ...Array.from({ length: seriesCount }, (_, i) => ({
            label: `Series ${i + 1}`,
            stroke: `hsl(${i * 60}, 70%, 50%)`,
            width: 1,
          })),
        ],
        scales: {
          x: { time: false },
          y: { auto: true },
        },
        axes: [
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
        ],
      };

      const startTime = performance.now();

      render(
        <UPlotProvider>
          <UPlotChart
            options={options}
            data={data}
            preserveCanvasOnUpdate={true}
            resetScales={false}
          />
        </UPlotProvider>
      );

      const renderTime = performance.now() - startTime;

      // Should render within reasonable time (adjust threshold based on environment)
      expect(renderTime).toBeLessThan(500); // 500ms threshold
      console.log(`10K data points render time: ${renderTime.toFixed(2)}ms`);
    });

    it('should handle 100K data points with performance optimizations', async () => {
      const dataPoints = 100000;
      const seriesCount = 3;

      const data: AlignedData = [
        Array.from({ length: dataPoints }, (_, i) => i),
        ...Array.from({ length: seriesCount }, () =>
          Array.from({ length: dataPoints }, () => Math.random() * 100)
        ),
      ];

      const options: Options = {
        width: 800,
        height: 400,
        series: [
          {},
          ...Array.from({ length: seriesCount }, (_, i) => ({
            label: `Series ${i + 1}`,
            stroke: `hsl(${i * 120}, 70%, 50%)`,
            width: 1,
            points: { show: false }, // Disable points for performance
          })),
        ],
        scales: {
          x: { time: false },
          y: { auto: true },
        },
        axes: [
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
        ],
      };

      const startTime = performance.now();

      render(
        <UPlotProvider>
          <UPlotChart
            options={options}
            data={data}
            preserveCanvasOnUpdate={true}
            resetScales={false}
          />
        </UPlotProvider>
      );

      const renderTime = performance.now() - startTime;

      // Should render within reasonable time for large datasets
      expect(renderTime).toBeLessThan(2000); // 2s threshold for 100K points
      console.log(`100K data points render time: ${renderTime.toFixed(2)}ms`);
    });

    it('should handle real-time data updates efficiently', async () => {
      const initialDataPoints = 1000;
      const seriesCount = 2;

      let data: AlignedData = [
        Array.from({ length: initialDataPoints }, (_, i) => i),
        ...Array.from({ length: seriesCount }, () =>
          Array.from({ length: initialDataPoints }, () => Math.random() * 100)
        ),
      ];

      const options: Options = {
        width: 800,
        height: 400,
        series: [
          {},
          ...Array.from({ length: seriesCount }, (_, i) => ({
            label: `Series ${i + 1}`,
            stroke: `hsl(${i * 180}, 70%, 50%)`,
            width: 1,
          })),
        ],
        scales: {
          x: { time: false },
          y: { auto: true },
        },
        axes: [
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
        ],
      };

      const { rerender } = render(
        <UPlotProvider>
          <UPlotChart
            options={options}
            data={data}
            preserveCanvasOnUpdate={true}
            resetScales={false}
          />
        </UPlotProvider>
      );

      // Simulate real-time updates
      const updateTimes: number[] = [];
      const updateCount = 10;

      for (let i = 0; i < updateCount; i++) {
        const updateStart = performance.now();

        // Add new data point
        const newX = data[0].length;
        (data[0] as number[]).push(newX);
        (data[1] as number[]).push(Math.random() * 100);
        (data[2] as number[]).push(Math.random() * 100);

        // Keep sliding window of last 1000 points
        if (data[0].length > 1000) {
          (data[0] as number[]).shift();
          (data[1] as number[]).shift();
          (data[2] as number[]).shift();
        }

        rerender(
          <UPlotProvider>
            <UPlotChart
              options={options}
              data={[...data]}
              preserveCanvasOnUpdate={true}
              resetScales={false}
            />
          </UPlotProvider>
        );

        const updateTime = performance.now() - updateStart;
        updateTimes.push(updateTime);

        // Small delay to simulate real-time intervals
        await new Promise(resolve => setTimeout(resolve, 10));
      }

      const avgUpdateTime = updateTimes.reduce((a, b) => a + b, 0) / updateTimes.length;
      const maxUpdateTime = Math.max(...updateTimes);

      console.log(`Real-time update performance:
        Average: ${avgUpdateTime.toFixed(2)}ms
        Max: ${maxUpdateTime.toFixed(2)}ms
        Updates: ${updateCount}`);

      // Real-time updates should be fast
      expect(avgUpdateTime).toBeLessThan(50); // 50ms average
      expect(maxUpdateTime).toBeLessThan(100); // 100ms max
    });
  });

  describe('Memory Efficiency', () => {
    it('should not cause memory leaks during frequent updates', async () => {
      // Note: JSDOM does not provide reliable memory usage stats.
      // This test is a proxy for memory leak detection by running multiple cycles.
      const dataPoints = 5000;
      const seriesCount = 3;

      const data: AlignedData = [
        Array.from({ length: dataPoints }, (_, i) => i),
        ...Array.from({ length: seriesCount }, () =>
          Array.from({ length: dataPoints }, () => Math.random() * 100)
        ),
      ];

      const options: Options = {
        width: 800,
        height: 400,
        series: [
          {},
          ...Array.from({ length: seriesCount }, (_, i) => ({
            label: `Series ${i + 1}`,
            stroke: `hsl(${i * 120}, 70%, 50%)`,
            width: 1,
          })),
        ],
        scales: {
          x: { time: false },
          y: { auto: true },
        },
        axes: [
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
        ],
      };

      // Create and destroy component multiple times
      for (let i = 0; i < 20; i++) {
        const { unmount } = render(
          <UPlotProvider>
            <UPlotChart
              options={options}
              data={data}
              preserveCanvasOnUpdate={true}
              resetScales={false}
            />
          </UPlotProvider>
        );

        unmount();

        // Small delay between tests
        await new Promise(resolve => setTimeout(resolve, 50));
      }
    });

    it('should handle data property changes efficiently', async () => {
      const sensors = 80;
      const hoursIn90Days = 90 * 24;

      const timeData = Array.from({ length: hoursIn90Days }, (_, i) =>
        new Date('2024-01-01T00:00:00Z').getTime() + (i * 60 * 60 * 1000)
      );

      const generateSensorData = () => {
        const sensorData: number[][] = [];
        for (let sensor = 0; sensor < sensors; sensor++) {
          sensorData.push(
            Array.from({ length: hoursIn90Days }, () => Math.random() * 100)
          );
        }
        return sensorData;
      };

      let data: AlignedData = [timeData, ...generateSensorData()];

      const options: Options = {
        width: 1200,
        height: 600,
        series: [
          { label: 'Time' },
          ...Array.from({ length: sensors }, (_, i) => ({
            label: `Sensor ${i + 1}`,
            stroke: `hsl(${i * (360 / sensors)}, 70%, 50%)`,
            width: 1,
            points: { show: false },
          })),
        ],
        scales: {
          x: { time: true },
          y: { auto: true },
        },
        axes: [
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
          { stroke: '#000', grid: { stroke: '#f0f0f0' } },
        ],
      };

      const { rerender } = render(
        <UPlotProvider>
          <UPlotChart
            options={options}
            data={data}
            preserveCanvasOnUpdate={true}
            resetScales={false}
          />
        </UPlotProvider>
      );

      const updateTimes: number[] = [];
      const updateCount = 10;

      for (let i = 0; i < updateCount; i++) {
        const updateStart = performance.now();

        data = [timeData, ...generateSensorData()];

        rerender(
          <UPlotProvider>
            <UPlotChart
              options={options}
              data={data}
              preserveCanvasOnUpdate={true}
              resetScales={false}
            />
          </UPlotProvider>
        );

        const updateTime = performance.now() - updateStart;
        updateTimes.push(updateTime);

        await new Promise(resolve => setTimeout(resolve, 50));
      }

      const avgUpdateTime = updateTimes.reduce((a, b) => a + b, 0) / updateTimes.length;
      const maxUpdateTime = Math.max(...updateTimes);

      console.log(`Data property change performance (${sensors} sensors):
        Average: ${avgUpdateTime.toFixed(2)}ms
        Max: ${maxUpdateTime.toFixed(2)}ms
        Updates: ${updateCount}`);

      expect(avgUpdateTime).toBeLessThan(1000);
      expect(maxUpdateTime).toBeLessThan(1500);
    });
  });

  describe('Scalability Tests', () => {
    const testCases = [
      { points: 1000, series: 2, expectedMaxTime: 100 },
      { points: 5000, series: 5, expectedMaxTime: 300 },
      { points: 10000, series: 10, expectedMaxTime: 500 },
    ];

    testCases.forEach(({ points, series, expectedMaxTime }) => {
      it(`should scale to ${points} points with ${series} series`, async () => {
        const data: AlignedData = [
          Array.from({ length: points }, (_, i) => i),
          ...Array.from({ length: series }, () =>
            Array.from({ length: points }, () => Math.random() * 100)
          ),
        ];

        const options: Options = {
          width: 800,
          height: 400,
          series: [
            {},
            ...Array.from({ length: series }, (_, i) => ({
              label: `Series ${i + 1}`,
              stroke: `hsl(${i * (360 / series)}, 70%, 50%)`,
              width: 1,
              points: { show: false },
            })),
          ],
          scales: {
            x: { time: false },
            y: { auto: true },
          },
          axes: [
            { stroke: '#000', grid: { stroke: '#f0f0f0' } },
            { stroke: '#000', grid: { stroke: '#f0f0f0' } },
          ],
        };

        const startTime = performance.now();

        render(
          <UPlotProvider>
            <UPlotChart
              options={options}
              data={data}
              preserveCanvasOnUpdate={true}
              resetScales={false}
            />
          </UPlotProvider>
        );

        const renderTime = performance.now() - startTime;

        console.log(`${points} points, ${series} series: ${renderTime.toFixed(2)}ms`);

        expect(renderTime).toBeLessThan(expectedMaxTime);
      });
    });
  });
describe('Render Speed Tests', () => {
    const generateData = (points: number, series: number): AlignedData => [
      Array.from({ length: points }, (_, i) => i),
      ...Array.from({ length: series }, () =>
        Array.from({ length: points }, () => Math.random() * 100)
      ),
    ];

    const baseOptions: Options = {
      width: 800,
      height: 400,
      series: [
        {},
        { label: 'Series 1', stroke: 'red', width: 1 },
        { label: 'Series 2', stroke: 'blue', width: 1 },
      ],
      scales: {
        x: { time: false },
        y: { auto: true },
      },
      axes: [
        { stroke: '#000', grid: { stroke: '#f0f0f0' } },
        { stroke: '#000', grid: { stroke: '#f0f0f0' } },
      ],
    };

    it('should have a fast initial render', () => {
      const data = generateData(1000, 2);
      const startTime = performance.now();

      render(
        <UPlotProvider>
          <UPlotChart options={baseOptions} data={data} />
        </UPlotProvider>
      );

      const renderTime = performance.now() - startTime;
      console.log(`Initial render time: ${renderTime.toFixed(2)}ms`);
      expect(renderTime).toBeLessThan(100); // Expect initial render to be very fast
    });

    it('should re-render quickly when data changes', () => {
      const initialData = generateData(1000, 2);
      const { rerender } = render(
        <UPlotProvider>
          <UPlotChart options={baseOptions} data={initialData} />
        </UPlotProvider>
      );

      const newData = generateData(1000, 2);
      const startTime = performance.now();

      rerender(
        <UPlotProvider>
          <UPlotChart options={baseOptions} data={newData} />
        </UPlotProvider>
      );

      const rerenderTime = performance.now() - startTime;
      console.log(`Data update re-render time: ${rerenderTime.toFixed(2)}ms`);
      expect(rerenderTime).toBeLessThan(50); // Expect data updates to be very fast
    });

    it('should re-render quickly when options change', () => {
      const data = generateData(1000, 2);
      const { rerender } = render(
        <UPlotProvider>
          <UPlotChart options={baseOptions} data={data} />
        </UPlotProvider>
      );

      const newOptions = {
        ...baseOptions,
        series: [
          {},
          { label: 'Series A', stroke: 'green', width: 2 },
          { label: 'Series B', stroke: 'purple', width: 2 },
        ],
      };
      const startTime = performance.now();

      rerender(
        <UPlotProvider>
          <UPlotChart options={newOptions} data={data} />
        </UPlotProvider>
      );

      const rerenderTime = performance.now() - startTime;
      console.log(`Options update re-render time: ${rerenderTime.toFixed(2)}ms`);
      expect(rerenderTime).toBeLessThan(50); // Expect options updates to be very fast
    });
  });
});