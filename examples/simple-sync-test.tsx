import React from 'react';
import { UPlotProvider, UPlotChart } from '../src';
import type { Options, AlignedData } from 'uplot';

// Generate simple small dataset (only 20 points)
function generateSmallTestData(): {
  chart1: AlignedData;
  chart2: AlignedData;
  chart3: AlignedData;
} {
  const points = 20;
  const timestamps: number[] = [];
  const data1: number[] = [];
  const data2: number[] = [];
  const data3: number[] = [];
  
  const now = Date.now() / 1000;
  
  for (let i = 0; i < points; i++) {
    const timestamp = now - (points - i) * 60; // 1 minute intervals
    timestamps.push(timestamp);
    
    // Simple sine wave patterns
    data1.push(Math.sin(i / 3) * 50 + 50);
    data2.push(Math.cos(i / 4) * 30 + 40);  
    data3.push(Math.sin(i / 2) * 20 + 60);
  }
  
  return {
    chart1: [timestamps, data1],
    chart2: [timestamps, data2], 
    chart3: [timestamps, data3],
  };
}

export function SimpleSyncTest() {
  const data = generateSmallTestData();
  const syncKey = 'simple-sync-test';

  const baseOptions: Options = {
    width: 600,
    height: 200,
    scales: {
      x: { time: true },
    },
    axes: [
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
    ],
  };

  const chart1Options: Options = {
    ...baseOptions,
    title: 'Chart 1 (Red - Sine Wave)',
    series: [
      { label: 'Time' },
      { 
        label: 'Series 1',
        stroke: '#ff4444',
        width: 2,
        points: { show: false },
      },
    ],
  };

  const chart2Options: Options = {
    ...baseOptions,
    title: 'Chart 2 (Blue - Cosine Wave)',
    series: [
      { label: 'Time' },
      { 
        label: 'Series 2',
        stroke: '#4444ff',
        width: 2,
        points: { show: false },
      },
    ],
  };

  const chart3Options: Options = {
    ...baseOptions,  
    title: 'Chart 3 (Green - Fast Sine)',
    series: [
      { label: 'Time' },
      { 
        label: 'Series 3',
        stroke: '#44ff44',
        width: 2,
        points: { show: false },
      },
    ],
  };

  return (
    <UPlotProvider>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Simple Sync Test (20 data points)</h1>
        
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">Test Instructions:</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Move cursor over any chart - cursor should sync across all 3 charts</li>
            <li>• Drag to zoom on any chart - zoom should sync across all 3 charts</li>
            <li>• Use mouse wheel to zoom - should sync across all 3 charts</li>
            <li>• Click and drag to pan - should sync across all 3 charts</li>
          </ul>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <UPlotChart
              data={data.chart1}
              options={chart1Options}
              syncKey={syncKey}
              syncCursor={true}
              syncZoom={true}
              className="border rounded"
            />
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <UPlotChart
              data={data.chart2}
              options={chart2Options}
              syncKey={syncKey}
              syncCursor={true}
              syncZoom={true}
              className="border rounded"
            />
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <UPlotChart
              data={data.chart3}
              options={chart3Options}
              syncKey={syncKey}
              syncCursor={true}
              syncZoom={true}
              className="border rounded"
            />
          </div>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-2">Debug Info:</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>• Data Points: 20 per chart</li>
            <li>• Sync Key: "{syncKey}"</li>
            <li>• All charts have syncCursor=true and syncZoom=true</li>
            <li>• Check browser console for any sync errors</li>
          </ul>
        </div>
      </div>
    </UPlotProvider>
  );
}