import { useState, useRef } from 'react';
import uPlot from 'uplot';
import { Chart } from './Chart/Chart';
import { generateTimeSeriesData } from '../utils/data';
import type { CursorState, LegendValues, ChartPlugin } from '../types/chart';

export function ChartDemo() {
  const [cursorIndex, setCursorIndex] = useState<number | null>(null);
  const setCursorIndexRef = useRef(setCursorIndex);
  setCursorIndexRef.current = setCursorIndex;

  // Generate data ONCE - stable reference
  const data = useState(() => generateTimeSeriesData({ points: 50, timeStep: 60 }))[0];

  // Plugin created ONCE with stable reference
  const [cursorPlugin] = useState((): ChartPlugin => ({
    hooks: {
      setCursor: (u: uPlot) => {
        // Don't update state if we're in the middle of a drag operation
        if (u.select && (u.select.width > 0 || u.select.height > 0)) {
          console.log('Skipping state update during drag');
          return;
        }
        
        const idx = u.cursor.idx;
        setCursorIndexRef.current(idx !== null && idx !== undefined ? idx : null);
      }
    }
  }));

  const options: uPlot.Options = useState(() => ({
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
    // No explicit cursor config - let uPlot use defaults like vanilla version
    plugins: [cursorPlugin],
    legend: { 
      show: true,
      live: true,
    },
  }))[0];

  const currentValues: LegendValues = (() => {
    const idx = cursorIndex ?? data[0].length - 1;
    return {
      cpu: data[1][idx]?.toFixed(1) || '0',
      memory: data[2][idx]?.toFixed(1) || '0',
      timestamp: new Date((data[0][idx] || 0) * 1000).toLocaleTimeString(),
    };
  })();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">React uPlot Chart Demo</h1>
      
      <div className="bg-white rounded-lg shadow p-6">
        <Chart data={data} options={options} />
        
        <div className="mt-4 flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span>CPU: {currentValues.cpu}%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span>Memory: {currentValues.memory}%</span>
          </div>
          <div className="text-gray-600">
            Time: {currentValues.timestamp}
          </div>
          <div className="text-gray-500">
            Point: {cursorIndex ?? 'latest'}
          </div>
        </div>
      </div>
    </div>
  );
}