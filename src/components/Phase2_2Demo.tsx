import React, { useState } from 'react';
import { Chart } from './Chart/Chart';
import { Legend } from './Legend/Legend';
import { generateTimeSeriesData } from '../utils/data';

// Phase 2.2 Plugin Configuration Demo
export function Phase2_2Demo() {
  const [cursorIndex, setCursorIndex] = useState<number | null>(null);
  const data = React.useMemo(() => 
    generateTimeSeriesData({ points: 50, timeStep: 60 }), 
    []
  );

  const options = React.useMemo(() => ({
    width: 600,
    height: 200,
    series: [
      { label: 'Time' },
      { label: 'CPU %', stroke: 'blue', fill: 'rgba(0,100,255,0.1)' },
      { label: 'Memory %', stroke: 'red', fill: 'rgba(255,0,0,0.1)' },
    ],
    axes: [
      {},
      {
        label: 'Percentage',
        labelSize: 20,
      }
    ]
  }), []);

  // Custom plugin example
  const customPlugin = React.useMemo(() => ({
    hooks: {
      ready: (u: any) => {
        console.log('Custom plugin: Chart ready with', u.data[0].length, 'points');
      },
      setSelect: (u: any) => {
        if (u.select && u.select.width > 0) {
          console.log('Custom plugin: Selection made', {
            width: u.select.width,
            left: u.select.left
          });
        }
      }
    }
  }), []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Phase 2.2: Plugin Configuration Props</h1>
      <p>
        This demo shows the new plugin configuration system with custom plugins,
        drag-to-zoom preservation, and configurable plugin behavior.
      </p>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>Features Demonstrated:</h3>
        <ul>
          <li>✅ Custom plugins via <code>plugins</code> prop</li>
          <li>✅ Built-in cursor plugin with drag detection</li>
          <li>✅ Plugin configuration via <code>pluginConfig</code></li>
          <li>✅ Drag-to-zoom preservation with custom plugins</li>
        </ul>
      </div>

      <Chart 
        data={data}
        options={options}
        onCursorChange={setCursorIndex}
        plugins={[customPlugin]}
        enableDragZoom={true}
        enableCursor={true}
        pluginConfig={{
          cursor: {
            sensitivity: 0.5,
            skipDuringDrag: true
          }
        }}
        pluginOrder="append"
      />
      
      <Legend data={data} cursorIndex={cursorIndex} />
      
      <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
        <h3>Testing Instructions:</h3>
        <ol>
          <li><strong>Hover</strong> over the chart to see legend updates</li>
          <li><strong>Drag horizontally</strong> to zoom (should work smoothly)</li>
          <li><strong>Check console</strong> for custom plugin messages</li>
          <li><strong>Verify</strong> that cursor updates are skipped during drag</li>
        </ol>
        
        <p><strong>Current cursor index:</strong> {cursorIndex !== null ? cursorIndex : 'null'}</p>
        
        <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
          <p>Open browser console to see plugin messages:</p>
          <ul>
            <li>"Custom plugin: Chart ready" - when chart initializes</li>
            <li>"Custom plugin: Selection made" - when drag selection occurs</li>
            <li>"Cursor plugin: Skipping state update during drag" - during zoom operations</li>
          </ul>
        </div>
      </div>
    </div>
  );
}