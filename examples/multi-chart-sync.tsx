import React, { useState } from 'react';
import { UPlotProvider, UPlotChart, TimeRangeController } from '../src';
import type { Options, AlignedData } from 'uplot';

// Generate sample data for multiple charts
function generateMultiSeriesData(points: number = 300): {
  cpu: AlignedData;
  memory: AlignedData;
  network: AlignedData;
} {
  const now = Date.now() / 1000;
  const interval = 15; // 15 second intervals
  
  const timestamps: number[] = [];
  const cpuData: number[] = [];
  const memoryData: number[] = [];
  const networkIn: number[] = [];
  const networkOut: number[] = [];
  
  for (let i = 0; i < points; i++) {
    const timestamp = now - (points - i) * interval;
    timestamps.push(timestamp);
    
    // CPU usage simulation
    cpuData.push(30 + Math.sin(i / 20) * 20 + Math.random() * 15);
    
    // Memory usage simulation
    memoryData.push(60 + Math.cos(i / 15) * 10 + Math.random() * 8);
    
    // Network traffic simulation
    networkIn.push(Math.max(0, 100 + Math.sin(i / 10) * 50 + Math.random() * 30));
    networkOut.push(Math.max(0, 80 + Math.cos(i / 12) * 40 + Math.random() * 25));
  }
  
  return {
    cpu: [timestamps, cpuData],
    memory: [timestamps, memoryData],
    network: [timestamps, networkIn, networkOut],
  };
}

export function MultiChartSyncExample() {
  const data = generateMultiSeriesData(500);
  const [syncKey] = useState('dashboard-sync');

  const commonOptions = {
    width: 800,
    height: 300,
    scales: {
      x: {
        time: true,
      },
    },
    axes: [
      {
        stroke: '#333',
        grid: { stroke: '#f0f0f0', width: 1 },
      },
      {
        stroke: '#333',
        grid: { stroke: '#f0f0f0', width: 1 },
      },
    ],
  };

  const cpuOptions: Options = {
    ...commonOptions,
    title: 'CPU Usage (%)',
    series: [
      { label: 'Time' },
      {
        label: 'CPU %',
        stroke: '#ff6b6b',
        width: 2,
        fill: 'rgba(255, 107, 107, 0.1)',
        points: { show: false },
      },
    ],
    scales: {
      ...commonOptions.scales,
      y: {
        auto: true,
        range: [0, 100],
      },
    },
  };

  const memoryOptions: Options = {
    ...commonOptions,
    title: 'Memory Usage (%)',
    series: [
      { label: 'Time' },
      {
        label: 'Memory %',
        stroke: '#4ecdc4',
        width: 2,
        fill: 'rgba(78, 205, 196, 0.1)',
        points: { show: false },
      },
    ],
    scales: {
      ...commonOptions.scales,
      y: {
        auto: true,
        range: [0, 100],
      },
    },
  };

  const networkOptions: Options = {
    ...commonOptions,
    title: 'Network Traffic (MB/s)',
    series: [
      { label: 'Time' },
      {
        label: 'Inbound',
        stroke: '#45b7d1',
        width: 2,
        fill: 'rgba(69, 183, 209, 0.1)',
        points: { show: false },
      },
      {
        label: 'Outbound',
        stroke: '#f9ca24',
        width: 2,
        fill: 'rgba(249, 202, 36, 0.1)',
        points: { show: false },
      },
    ],
    scales: {
      ...commonOptions.scales,
      y: {
        auto: true,
      },
    },
  };

  return (
    <UPlotProvider>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Multi-Chart Synchronization Dashboard</h1>
        
        {/* External Time Range Controller */}
        <div className="mb-6">
          <TimeRangeController 
            syncKey={syncKey}
            onRangeChange={(range) => {
              console.log('Global time range changed:', range);
            }}
          />
        </div>

        {/* Synchronized Charts Grid */}
        <div className="grid gap-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <UPlotChart
              data={data.cpu}
              options={cpuOptions}
              syncKey={syncKey}
              syncCursor={true}
              syncZoom={true}
              className="border rounded"
            />
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <UPlotChart
              data={data.memory}
              options={memoryOptions}
              syncKey={syncKey}
              syncCursor={true}
              syncZoom={true}
              className="border rounded"
            />
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <UPlotChart
              data={data.network}
              options={networkOptions}
              syncKey={syncKey}
              syncCursor={true}
              syncZoom={true}
              className="border rounded"
            />
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">Features Demonstrated:</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Cursor synchronization across multiple charts</li>
            <li>• Zoom synchronization - zoom on one chart affects all others</li>
            <li>• External time range controller</li>
            <li>• Performance-optimized rendering with minimal re-renders</li>
            <li>• Grafana-style dashboard layout</li>
          </ul>
        </div>
      </div>
    </UPlotProvider>
  );
}