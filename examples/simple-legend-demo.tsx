import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { UPlotChart } from '../src/components/UPlotChart';
import { UPlotProvider } from '../src/components/UPlotProvider';
import type { AlignedData } from 'uplot';

function generateData(): AlignedData {
  const points = 50;
  const timestamps = [];
  const series1 = [];
  const series2 = [];
  
  const now = Date.now() / 1000;
  
  for (let i = 0; i < points; i++) {
    const timestamp = now - (points - i) * 60;
    timestamps.push(timestamp);
    series1.push(Math.sin(i / 10) * 50 + 100);
    series2.push(Math.cos(i / 8) * 30 + 80);
  }
  
  return [timestamps, series1, series2];
}

export function SimpleLegendDemo() {
  const data = generateData();
  const [cursorIndex, setCursorIndex] = useState<number | null>(null);
  const chartRef = useRef<any>(null);

  // Create a plugin for cursor tracking like the official example
  const cursorPlugin = useMemo(() => ({
    hooks: {
      setCursor: (u: any) => {
        const idx = u.cursor.idx;
        setCursorIndex(idx !== null && idx !== undefined ? idx : null);
      }
    }
  }), []);

  const options = useMemo(() => ({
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
    plugins: [cursorPlugin],
    legend: { 
      show: true,
      live: true, // This makes values update on cursor hover
    },
  }), [cursorPlugin]);

  // Using plugin approach instead of manual event handling

  const currentValues = useMemo(() => {
    const idx = cursorIndex ?? data[0].length - 1;
    return {
      cpu: data[1][idx]?.toFixed(1) || '0',
      memory: data[2][idx]?.toFixed(1) || '0',
      timestamp: new Date((data[0][idx] || 0) * 1000).toLocaleTimeString(),
    };
  }, [data, cursorIndex]);

  const resetZoom = () => {
    if (chartRef.current?.chart) {
      chartRef.current.chart.setScale('x', { min: data[0][0], max: data[0][data[0].length - 1] });
    }
  };

  return (
    <UPlotProvider>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Simple Legend Demo</h1>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-4">
            <button 
              onClick={resetZoom}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Reset Zoom
            </button>
            <span className="ml-4 text-gray-600">Drag horizontally to zoom</span>
          </div>
          
          <UPlotChart 
            ref={chartRef}
            data={data} 
            options={options}
          />
          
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
              Point: {cursorIndex ?? 'latest'} (State: {cursorIndex})
            </div>
          </div>
        </div>
      </div>
    </UPlotProvider>
  );
}