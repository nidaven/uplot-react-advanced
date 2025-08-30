import React from 'react';
import ReactDOM from 'react-dom/client';
import { ChartWithSeparatedLegend } from './components/ChartWithSeparatedLegend';
import './styles/globals.css';
import 'uplot/dist/uPlot.min.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ChartWithSeparatedLegend />
  </React.StrictMode>
);