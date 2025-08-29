import React from 'react';
import ReactDOM from 'react-dom/client';
import { SimpleLegendDemo } from '../examples/simple-legend-demo';
import { OfficialWrapperSyncTest } from '../examples/official-wrapper-sync-test';
import './styles/globals.css';
import 'uplot/dist/uPlot.min.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <div>
      <div style={{ borderBottom: '2px solid #ccc', marginBottom: '20px', paddingBottom: '20px' }}>
        <h2 style={{ color: '#333' }}>Official Wrapper Sync Test (Working Drag)</h2>
        <OfficialWrapperSyncTest />
      </div>
      
      <div>
        <h2 style={{ color: '#333' }}>Simple Legend Demo (Not Working Drag)</h2>
        <SimpleLegendDemo />
      </div>
    </div>
  </React.StrictMode>
);