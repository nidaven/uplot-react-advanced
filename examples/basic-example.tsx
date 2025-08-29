import React from 'react';
import { UPlotProvider, UPlotChart } from '../src';
import type { Options, AlignedData } from 'uplot';

// Generate sample time-series data
function generateTimeSeriesData(points: number = 100): AlignedData {
  const now = Date.now() / 1000;
  const interval = 60; // 1 minute intervals
  
  const timestamps: number[] = [];
  const series1: number[] = [];
  const series2: number[] = [];
  
  for (let i = 0; i < points; i++) {
    const timestamp = now - (points - i) * interval;
    timestamps.push(timestamp);
    
    // Generate sine wave with noise
    series1.push(Math.sin(i / 10) * 50 + Math.random() * 10);
    
    // Generate cosine wave with different amplitude
    series2.push(Math.cos(i / 8) * 30 + Math.random() * 8);
  }
  
  return [timestamps, series1, series2];
}

export function BasicExample() {
  const data = generateTimeSeriesData(200);
  
  const options: Options = {
    title: 'Basic Time Series Chart',
    width: 800,
    height: 400,
    series: [
      {
        // First series is always the x-axis (time)
        label: 'Time',
      },
      {
        label: 'Temperature (°C)',
        stroke: 'blue',
        width: 2,
        fill: 'rgba(0, 100, 255, 0.1)',
        points: {
          show: false,
        },
      },
      {
        label: 'Humidity (%)',
        stroke: 'red',
        width: 2,
        fill: 'rgba(255, 0, 0, 0.1)',
        points: {
          show: false,
        },
      },
    ],
    scales: {
      x: {
        time: true,
      },
      y: {
        auto: true,
        range: (u, dataMin, dataMax) => {
          // Add 10% padding
          const padding = (dataMax - dataMin) * 0.1;
          return [dataMin - padding, dataMax + padding];
        },
      },
    },
    axes: [
      {
        // X-axis (time)
        stroke: '#333',
        grid: {
          stroke: '#f0f0f0',
          width: 1,
        },
      },
      {
        // Y-axis
        stroke: '#333',
        grid: {
          stroke: '#f0f0f0',
          width: 1,
        },
      },
    ],
    cursor: {
      lock: true,
      focus: {
        prox: 16,
      },
      sync: {
        key: 'basic-example',
      },
    },
  };

  return (
    <UPlotProvider>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Basic uPlot React Example</h1>
        
        <div className="bg-white p-4 rounded-lg shadow">
          <UPlotChart
            data={data}
            options={options}
            syncKey="basic-example"
            className="border rounded"
            onReady={(chart) => {
              console.log('Chart is ready:', chart);
            }}
          />
        </div>

        <div className="mt-4 text-sm text-gray-600">
          <p>
            This example demonstrates a basic time-series chart with two data series.
            The chart includes cursor synchronization and interactive features.
          </p>
        </div>
      </div>
    </UPlotProvider>
  );
}