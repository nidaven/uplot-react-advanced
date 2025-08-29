import React, { useState, useEffect, useRef } from 'react';
import { UPlotProvider, UPlotChart } from '../src';
import type { Options, AlignedData } from 'uplot';

// High-performance real-time data generator
function useRealTimeData(seriesCount: number = 3, pointsCount: number = 1000) {
  const [data, setData] = useState<AlignedData>(() => {
    const now = Date.now() / 1000;
    const timestamps = Array.from({ length: pointsCount }, (_, i) => now - (pointsCount - i));
    const series = Array.from({ length: seriesCount }, (_, seriesIdx) =>
      Array.from({ length: pointsCount }, (_, i) =>
        Math.sin(i / 20 + seriesIdx) * 50 + Math.random() * 20
      )
    );
    return [timestamps, ...series];
  });

  const intervalRef = useRef<NodeJS.Timeout>();
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setData(prevData => {
          const [timestamps, ...series] = prevData;
          const newTimestamp = Date.now() / 1000;
          
          // Add new point and remove oldest
          const newTimestamps = [...timestamps.slice(1), newTimestamp];
          const newSeries = series.map((s, seriesIdx) => [
            ...s.slice(1),
            Math.sin(newTimestamps.length / 20 + seriesIdx) * 50 + Math.random() * 20
          ]);
          
          return [newTimestamps, ...newSeries];
        });
      }, 50); // 20 FPS
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  return { data, isRunning, setIsRunning };
}

export function PerformanceDemoExample() {
  const { data, isRunning, setIsRunning } = useRealTimeData(5, 2000);
  const [metrics, setMetrics] = useState<any>({});

  const options: Options = {
    title: 'High Performance Real-time Chart (2000 points, 5 series)',
    width: 1000,
    height: 500,
    series: [
      { label: 'Time' },
      { label: 'Series 1', stroke: '#ff6b6b', width: 1, points: { show: false } },
      { label: 'Series 2', stroke: '#4ecdc4', width: 1, points: { show: false } },
      { label: 'Series 3', stroke: '#45b7d1', width: 1, points: { show: false } },
      { label: 'Series 4', stroke: '#f9ca24', width: 1, points: { show: false } },
      { label: 'Series 5', stroke: '#a55eea', width: 1, points: { show: false } },
    ],
    scales: {
      x: {
        time: true,
        auto: false,
        range: (u, dataMin, dataMax) => [dataMax - 120, dataMax], // Show last 2 minutes
      },
      y: {
        auto: true,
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
        values: (u, vals) => vals.map(v => v.toFixed(1)),
      },
    ],
    cursor: {
      lock: true,
      focus: { prox: 16 },
    },
    legend: {
      show: true,
    },
  };

  return (
    <UPlotProvider>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Performance Demonstration</h1>
        
        {/* Controls */}
        <div className="mb-6 flex items-center gap-4">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`px-4 py-2 rounded font-medium ${
              isRunning 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {isRunning ? 'Stop Stream' : 'Start Stream'}
          </button>
          
          <div className="text-sm text-gray-600">
            Status: {isRunning ? 'Streaming' : 'Stopped'} | 
            Points: {data[0]?.length || 0} | 
            Series: {data.length - 1}
          </div>
        </div>

        {/* Performance Metrics */}
        {metrics.renderTime && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-2">Performance Metrics:</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Render Time:</span>
                <div className="font-mono">{metrics.renderTime?.toFixed(2)}ms</div>
              </div>
              <div>
                <span className="text-gray-600">Update Time:</span>
                <div className="font-mono">{metrics.updateTime?.toFixed(2)}ms</div>
              </div>
              <div>
                <span className="text-gray-600">Data Points:</span>
                <div className="font-mono">{metrics.dataPoints?.toLocaleString()}</div>
              </div>
              <div>
                <span className="text-gray-600">Recreations:</span>
                <div className="font-mono">{metrics.recreations}</div>
              </div>
            </div>
          </div>
        )}

        {/* Chart */}
        <div className="bg-white p-4 rounded-lg shadow">
          <UPlotChart
            data={data}
            options={options}
            resetScales={false} // Don't reset scales on data updates for smooth streaming
            preserveCanvasOnUpdate={true}
            className="border rounded"
            onReady={(chart) => {
              console.log('High-performance chart ready with', data[0]?.length, 'points');
            }}
          />
        </div>

        {/* Performance Tips */}
        <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
          <h3 className="font-semibold text-yellow-800 mb-2">Performance Optimizations:</h3>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• <code>resetScales={false}</code> prevents scale recalculation on every update</li>
            <li>• <code>preserveCanvasOnUpdate={true}</code> maintains canvas state when possible</li>
            <li>• Smart data diffing prevents unnecessary re-renders</li>
            <li>• RAF-throttled updates ensure smooth 60fps performance</li>
            <li>• Memoized options prevent chart recreation unless necessary</li>
            <li>• Points are hidden for better performance with dense data</li>
          </ul>
        </div>

        {/* Stress Test Options */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">Want to stress test?</h3>
          <p className="text-sm text-blue-700 mb-3">
            This demo handles 2000 points across 5 series at 20 FPS. 
            The React wrapper maintains uPlot's native performance characteristics.
          </p>
          <div className="space-y-2 text-sm text-blue-700">
            <div>💡 Try zooming and panning while streaming</div>
            <div>💡 Check browser dev tools for performance metrics</div>
            <div>💡 Compare with other charting libraries</div>
          </div>
        </div>
      </div>
    </UPlotProvider>
  );
}