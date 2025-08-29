import React, { useState, useEffect, useRef, useCallback } from 'react';
import { UPlotProvider, UPlotChart } from '../src';
import uPlot, { type Options, type AlignedData } from 'uplot';

// Custom hook to generate and stream data
function useStreamingData(seriesCount: number = 2, pointsCount: number = 500, interval: number = 100) {
  const [data, setData] = useState<AlignedData>(() => {
    const now = Date.now() / 1000;
    const timestamps = Array.from({ length: pointsCount }, (_, i) => now - (pointsCount - i) * (interval / 1000));
    const series = Array.from({ length: seriesCount }, (_, seriesIdx) =>
      Array.from({ length: pointsCount }, (_, i) => Math.sin(i / (20 + seriesIdx)) * 20 + Math.random() * 5)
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
          const newTimestamps = [...timestamps.slice(1), newTimestamp];
          const newSeries = series.map((s, seriesIdx) => [
            ...s.slice(1),
            Math.sin(newTimestamps.length / (20 + seriesIdx)) * 20 + Math.random() * 5
          ]);
          return [newTimestamps, ...newSeries];
        });
      }, interval);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, interval]);

  return { data, isRunning, setIsRunning };
}

// Component to display logs
const LogDisplay = ({ logs }: { logs: string[] }) => (
  <div className="mt-4 p-2 bg-gray-900 text-white font-mono text-xs rounded h-48 overflow-y-auto">
    {logs.map((log, i) => (
      <div key={i}>{log}</div>
    ))}
  </div>
);

export function StreamingTestExample() {
  const { data, isRunning, setIsRunning } = useStreamingData(3, 1000, 100);
  const [logs, setLogs] = useState<string[]>([]);
  const [renderTime, setRenderTime] = useState(0);
  const [memory, setMemory] = useState<any>(null);
  const chartRef = useRef<uPlot | null>(null);
  const mountCount = useRef(0);

  const addLog = useCallback((message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prevLogs => [`[${timestamp}] ${message}`, ...prevLogs].slice(0, 100));
  }, []);

  useEffect(() => {
    mountCount.current += 1;
    addLog(`Component did mount. Mount count: ${mountCount.current}`);
    return () => {
      addLog(`Component will unmount. Mount count: ${mountCount.current}`);
    };
  }, [addLog]);

  useEffect(() => {
    if (isRunning) {
      const memInterval = setInterval(() => {
        if ('performance' in window && 'memory' in performance) {
          setMemory((performance as any).memory);
        }
      }, 1000);
      return () => clearInterval(memInterval);
    }
  }, [isRunning]);

  const options: Options = {
    title: 'Browser Streaming & Lifecycle Test',
    width: 1000,
    height: 400,
    series: [
      { label: 'Time' },
      { label: 'Temp', stroke: 'red', width: 1 },
      { label: 'Voltage', stroke: 'blue', width: 1 },
      { label: 'Power', stroke: 'green', width: 1 },
    ],
    hooks: {
      setSelect: [
        (u) => {
          if (u.select.width > 0) {
            addLog(`Event: setSelect - From ${u.posToVal(u.select.left, 'x').toFixed(2)} to ${u.posToVal(u.select.left + u.select.width, 'x').toFixed(2)}`);
          }
        },
      ],
      setCursor: [
        () => {
          // This can be very noisy, so we log it selectively or not at all
          // addLog('Event: setCursor');
        },
      ],
    },
  };

  const handleChartReady = (chart: uPlot) => {
    const end = performance.now();
    setRenderTime(end - (window as any).startTime);
    chartRef.current = chart;
    addLog(`Chart instance ready. Initial render time: ${(end - (window as any).startTime).toFixed(2)}ms`);
  };
  
  useEffect(() => {
    (window as any).startTime = performance.now();
  }, []);

  return (
    <UPlotProvider>
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">Streaming & Lifecycle Monitoring</h1>
        
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`px-4 py-2 rounded ${isRunning ? 'bg-red-500' : 'bg-green-500'} text-white`}
          >
            {isRunning ? 'Stop Streaming' : 'Start Streaming'}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-4 text-center">
          <div className="p-2 bg-gray-100 rounded">
            <div className="text-sm">Initial Render</div>
            <div className="text-lg font-bold">{renderTime.toFixed(2)} ms</div>
          </div>
          <div className="p-2 bg-gray-100 rounded">
            <div className="text-sm">JS Heap</div>
            <div className="text-lg font-bold">
              {memory ? `${(memory.usedJSHeapSize / 1e6).toFixed(2)} MB` : 'N/A'}
            </div>
          </div>
           <div className="p-2 bg-gray-100 rounded">
            <div className="text-sm">Remounts</div>
            <div className="text-lg font-bold">{mountCount.current}</div>
          </div>
        </div>

        <UPlotChart data={data} options={options} onReady={handleChartReady} />
        
        <LogDisplay logs={logs} />
      </div>
    </UPlotProvider>
  );
}