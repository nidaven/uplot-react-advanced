import { useState } from 'react';
import { Chart } from './Chart/Chart';
import { Legend } from './Legend/Legend';
import { generateTimeSeriesData } from '../utils/data';
import type { ChartPlugin } from '../types/chart';

export function ChartWithSeparatedLegend() {
  const [cursorIndex, setCursorIndex] = useState<number | null>(null);

  // Generate data ONCE - stable reference
  const data = useState(() => generateTimeSeriesData({ points: 50, timeStep: 60 }))[0];

  const options = useState(() => ({
    width: 600,
    height: 200,
    scales: {
      x: { time: true },
    },
    axes: [
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
    ],
    series: [
      { label: 'Time' },
      { 
        label: 'CPU Usage',
        stroke: '#ff4444',
        width: 2,
        points: { show: false },
      },
      { 
        label: 'Memory Usage',
        stroke: '#44ff44',
        width: 2,
        points: { show: false },
      },
    ],
    legend: { 
      show: true,
      live: true,
    },
  }))[0];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Phase 2.1: Separated Chart + Legend</h1>
      
      <div className="bg-white rounded-lg shadow p-6">
        <Chart 
          data={data} 
          options={options}
          onCursorChange={setCursorIndex}
        />
        
        <Legend 
          data={data} 
          cursorIndex={cursorIndex}
        />
      </div>
    </div>
  );
}