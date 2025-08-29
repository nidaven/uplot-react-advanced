import { useMemo } from 'react';
import { UPlotChart } from '../src/components/UPlotChart';
import { UPlotProvider } from '../src/components/UPlotProvider';
import type { AlignedData } from 'uplot';

function generateData(): AlignedData {
  const points = 100;
  const timestamps = [];
  const series1 = [];
  const series2 = [];
  const series3 = [];
  
  const now = Date.now() / 1000;
  
  for (let i = 0; i < points; i++) {
    const timestamp = now - (points - i) * 60;
    timestamps.push(timestamp);
    series1.push(Math.sin(i / 10) * 50 + 100);
    series2.push(Math.cos(i / 15) * 30 + 80);
    series3.push(Math.sin(i / 8) * 40 + 120);
  }
  
  return [timestamps, series1, series2, series3];
}

export function LegendPositioningDemo() {
  const data = generateData();

  // Default legend (bottom)
  const defaultOptions = useMemo(() => ({
    width: 800,
    height: 300,
    title: 'Default Legend (Bottom)',
    scales: { x: { time: true } },
    axes: [
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
    ],
    series: [
      { label: 'Time' },
      { label: 'CPU Usage', stroke: '#ff4444', width: 2 },
      { label: 'Memory Usage', stroke: '#44ff44', width: 2 },
      { label: 'Network I/O', stroke: '#4444ff', width: 2 },
    ],
    legend: {
      show: true,
      live: true, // Enable live value updates
    },
  }), []);

  // Custom positioned legend (right side)
  const rightLegendOptions = useMemo(() => ({
    width: 600,
    height: 300,
    title: 'Right Side Legend',
    scales: { x: { time: true } },
    axes: [
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
    ],
    series: [
      { label: 'Time' },
      { label: 'CPU Usage', stroke: '#ff4444', width: 2 },
      { label: 'Memory Usage', stroke: '#44ff44', width: 2 },
      { label: 'Network I/O', stroke: '#4444ff', width: 2 },
    ],
    legend: {
      show: false, // Hide default legend since we have custom one
    },
  }), []);

  // Minimal legend (just values, no labels)
  const minimalLegendOptions = useMemo(() => ({
    width: 800,
    height: 300,
    title: 'Minimal Legend (Values Only)',
    scales: { x: { time: true } },
    axes: [
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
    ],
    series: [
      { label: 'Time' },
      { label: 'CPU', stroke: '#ff4444', width: 2 },
      { label: 'MEM', stroke: '#44ff44', width: 2 },
      { label: 'NET', stroke: '#4444ff', width: 2 },
    ],
    legend: {
      show: true,
      live: true,
      isolate: false,
      markers: {
        show: true,
        width: 12,
        height: 12,
      },
      values: {
        show: true,
        align: 'right',
      },
    },
  }), []);

  // No legend
  const noLegendOptions = useMemo(() => ({
    width: 800,
    height: 300,
    title: 'No Legend',
    scales: { x: { time: true } },
    axes: [
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
      { stroke: '#333', grid: { stroke: '#f0f0f0' } },
    ],
    series: [
      { label: 'Time' },
      { label: 'CPU Usage', stroke: '#ff4444', width: 2 },
      { label: 'Memory Usage', stroke: '#44ff44', width: 2 },
      { label: 'Network I/O', stroke: '#4444ff', width: 2 },
    ],
    legend: {
      show: false,
    },
  }), []);

  return (
    <UPlotProvider>
      <div className="p-6 space-y-8">
        <h1 className="text-3xl font-bold mb-6">Legend Positioning & Styling Demo</h1>
        
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <UPlotChart data={data} options={defaultOptions} />
          </div>

          <div className="bg-white p-6 rounded-lg shadow flex">
            <div className="flex-1">
              <UPlotChart data={data} options={rightLegendOptions} />
            </div>
            <div className="ml-4 p-4 bg-gray-50 rounded min-w-[200px]">
              <h4 className="font-semibold mb-2">Custom Legend</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-red-500 rounded mr-2"></div>
                  <span>CPU Usage: <span className="font-mono">87.3%</span></span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
                  <span>Memory: <span className="font-mono">65.2%</span></span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded mr-2"></div>
                  <span>Network: <span className="font-mono">142.8 MB/s</span></span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <UPlotChart data={data} options={minimalLegendOptions} />
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <UPlotChart data={data} options={noLegendOptions} />
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">Legend Configuration Options:</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• <code>show: true/false</code> - Toggle legend visibility</li>
            <li>• <code>live: true</code> - Update values on cursor hover</li>
            <li>• <code>isolate: false</code> - Disable series isolation on click</li>
            <li>• <code>markers.width/height</code> - Customize marker size</li>
            <li>• <code>values.align</code> - Align values (left/right)</li>
            <li>• Custom legend can be built outside uPlot for full control</li>
          </ul>
        </div>
      </div>
    </UPlotProvider>
  );
}