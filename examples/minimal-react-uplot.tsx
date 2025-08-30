import { useEffect, useRef, useState } from 'react';
import uPlot from 'uplot';
import type { AlignedData } from 'uplot';

interface MinimalUPlotProps {
  data: AlignedData;
  options: uPlot.Options;
}

// Ultra-minimal React wrapper that creates chart ONCE and never touches it again
function MinimalUPlot({ data, options }: MinimalUPlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<uPlot | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    console.log('Effect running', { 
      hasContainer: !!containerRef.current, 
      mounted: mountedRef.current,
      hasData: !!data?.length,
      hasOptions: !!options
    });
    
    if (!containerRef.current) {
      console.log('No container ref');
      return;
    }
    
    if (mountedRef.current) {
      console.log('Already mounted');
      return;
    }
    
    try {
      console.log('Creating chart with data:', data.length, 'series');
      // Create chart exactly once, never recreate
      const chart = new uPlot(options, data, containerRef.current);
      chartRef.current = chart;
      mountedRef.current = true;
      
      console.log('Chart created successfully');
    } catch (error) {
      console.error('Error creating chart:', error);
    }

    return () => {
      if (chartRef.current) {
        console.log('Destroying chart');
        chartRef.current.destroy();
        chartRef.current = null;
        mountedRef.current = false; // Reset so it can be created again
      }
    };
  }, []); // Completely empty deps - never recreate

  return <div ref={containerRef} />;
}

// Test component with plugin
export function MinimalLegendTest() {
  const [cursorIndex, setCursorIndex] = useState<number | null>(null);
  const setCursorIndexRef = useRef(setCursorIndex);
  setCursorIndexRef.current = setCursorIndex;

  // Generate data ONCE - stable reference
  const data: AlignedData = useState(() => {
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
  })[0];

  // Plugin created ONCE with stable reference
  const [cursorPlugin] = useState(() => ({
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

  const currentValues = (() => {
    const idx = cursorIndex ?? data[0].length - 1;
    return {
      cpu: data[1][idx]?.toFixed(1) || '0',
      memory: data[2][idx]?.toFixed(1) || '0',
      timestamp: new Date((data[0][idx] || 0) * 1000).toLocaleTimeString(),
    };
  })();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Minimal React uPlot Test</h1>
      
      <div className="bg-white rounded-lg shadow p-6">
        <MinimalUPlot data={data} options={options} />
        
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