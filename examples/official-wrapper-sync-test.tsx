import React, { useMemo } from 'react';
import uPlot from 'uplot';
import OfficialUplotReact from './utils/official-uplot-react';
import type { AlignedData } from 'uplot';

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

export function OfficialWrapperSyncTest() {
  const data = generateSmallTestData();
  const syncKey = 'official-wrapper-sync';

  // Create sync instance following uPlot demos exactly
  const uplotSync = useMemo(() => {
    return (uPlot as any).sync(syncKey);
  }, [syncKey]);

  // Match functions from uPlot demos - simplified like working demo
  const matchSyncKeys = (own: any, ext: any) => own == ext;

  const baseOptions = useMemo(() => ({
    width: 600,
    height: 200,
    scales: {
      x: { time: true },
    },
    axes: [
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
    ],
    cursor: {
      lock: true,
      focus: { prox: 16 },
      sync: {
        key: syncKey,
        setSeries: true,
        filters: {
          pub: () => true,
        },
        match: [matchSyncKeys, matchSyncKeys] as any,
      },
      // No explicit drag configuration - let uPlot use defaults
    },
  }), [syncKey]);

  const chart1Options = useMemo(() => ({
    ...baseOptions,
    title: 'Official Wrapper Chart 1 (Red)',
    series: [
      { label: 'Time' },
      { 
        label: 'Series 1',
        stroke: '#ff4444',
        width: 2,
        points: { show: false },
      },
    ],
  }), [baseOptions]);

  const chart2Options = useMemo(() => ({
    ...baseOptions,
    title: 'Official Wrapper Chart 2 (Blue)',
    series: [
      { label: 'Time' },
      { 
        label: 'Series 2',
        stroke: '#4444ff',
        width: 2,
        points: { show: false },
      },
    ],
  }), [baseOptions]);

  const chart3Options = useMemo(() => ({
    ...baseOptions,  
    title: 'Official Wrapper Chart 3 (Green)',
    series: [
      { label: 'Time' },
      { 
        label: 'Series 3',
        stroke: '#44ff44',
        width: 2,
        points: { show: false },
      },
    ],
  }), [baseOptions]);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Official uPlot Wrapper Sync Test</h1>
      
      <div className="mb-6 p-4 bg-green-50 rounded-lg">
        <h3 className="font-semibold text-green-800 mb-2">Official Wrapper Test:</h3>
        <ul className="text-sm text-green-700 space-y-1">
          <li>• Uses official uplot-wrappers/react/uplot-react.tsx</li>
          <li>• Sync configured exactly like uPlot demos</li>
          <li>• Move cursor over any chart - should sync across all 3</li>
          <li>• Drag to zoom on any chart - should sync across all 3</li>
          <li>• After zoom, cursor sync should still work</li>
        </ul>
      </div>

      <div className="space-y-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <OfficialUplotReact
            options={chart1Options}
            data={data.chart1}
            onCreate={(chart) => {
              console.log('Official Chart 1 created:', chart);
              uplotSync.sub(chart);
            }}
            onDelete={(chart) => {
              console.log('Official Chart 1 destroyed:', chart);
              uplotSync.unsub(chart);
            }}
            className="border rounded"
          />
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <OfficialUplotReact
            options={chart2Options}
            data={data.chart2}
            onCreate={(chart) => {
              console.log('Official Chart 2 created:', chart);
              uplotSync.sub(chart);
            }}
            onDelete={(chart) => {
              console.log('Official Chart 2 destroyed:', chart);
              uplotSync.unsub(chart);
            }}
            className="border rounded"
          />
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <OfficialUplotReact
            options={chart3Options}
            data={data.chart3}
            onCreate={(chart) => {
              console.log('Official Chart 3 created:', chart);
              uplotSync.sub(chart);
            }}
            onDelete={(chart) => {
              console.log('Official Chart 3 destroyed:', chart);
              uplotSync.unsub(chart);
            }}
            className="border rounded"
          />
        </div>
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold mb-2">Debug Info (Official Wrapper):</h3>
        <ul className="text-sm text-gray-700 space-y-1">
          <li>• Using uplot-wrappers/react/uplot-react.tsx directly</li>
          <li>• Sync Key: "{syncKey}"</li>
          <li>• Manual sync registration in onCreate/onDelete</li>
          <li>• Cursor config with sync embedded in options</li>
          <li>• Check browser console for chart lifecycle logs</li>
        </ul>
      </div>
    </div>
  );
}