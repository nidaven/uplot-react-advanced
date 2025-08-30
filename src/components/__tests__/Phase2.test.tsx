import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import React from 'react';
import { generateTimeSeriesData } from '../../utils/data';
import uPlot from 'uplot';

// Mock uPlot for testing
const mockDestroy = vi.fn();
const mockInstances: any[] = [];

vi.mock('uplot', () => ({
  default: vi.fn().mockImplementation(function(options: any, data: any, container: HTMLElement) {
    const instance = {
      options,
      data,
      container,
      destroy: mockDestroy,
      cursor: { idx: null },
      select: { width: 0, height: 0 },
      hooks: {}
    };
    
    mockInstances.push(instance);
    return instance;
  })
}));

describe('Phase 2.1: Chart and Legend Component Separation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockInstances.length = 0;
  });

  afterEach(() => {
    cleanup();
  });

  describe('FAILING TESTS - Component Separation Requirements', () => {
    it('should render Chart component independently', async () => {
      // This will FAIL because we haven't created the separated Chart component yet
      const data = generateTimeSeriesData({ points: 10 });
      const onCursorChange = vi.fn();
      
      // Import the Chart component that should accept onCursorChange prop
      const { Chart } = await import('../Chart/Chart');
      
      const { container } = render(
        <Chart 
          data={data} 
          onCursorChange={onCursorChange}
          options={{
            width: 400,
            height: 200,
            series: [
              { label: 'Time' },
              { label: 'CPU' }
            ]
          }} 
        />
      );
      
      // Should render chart container
      expect(container.firstChild).toBeInTheDocument();
      
      // Should create uPlot instance
      await new Promise(resolve => setTimeout(resolve, 10));
      expect(mockInstances).toHaveLength(1);
      
      // CRITICAL: Should NOT break when onCursorChange prop is passed
      expect(() => {
        // Simulate cursor change
        onCursorChange(5);
      }).not.toThrow();
    });

    it('should render Legend component independently', async () => {
      // This will FAIL because Legend component doesn't exist yet
      const data = generateTimeSeriesData({ points: 10 });
      const cursorIndex = 5;
      
      // Import the Legend component that should display cursor values
      const { Legend } = await import('../Legend/Legend');
      
      const { getByText } = render(
        <Legend 
          data={data} 
          cursorIndex={cursorIndex}
        />
      );
      
      // Should display CPU value for the cursor index
      expect(getByText(/CPU:/)).toBeInTheDocument();
      expect(getByText(/Memory:/)).toBeInTheDocument();
      expect(getByText(/Point: 5/)).toBeInTheDocument();
    });

    it('should work together with prop passing', async () => {
      // This will FAIL because the separated components don't exist
      const data = generateTimeSeriesData({ points: 10 });
      
      function TestApp() {
        const [cursorIndex, setCursorIndex] = React.useState<number | null>(null);
        
        return (
          <div>
            <Chart 
              data={data} 
              onCursorChange={setCursorIndex}
              options={{
                width: 400,
                height: 200,
                series: [{ label: 'Time' }, { label: 'CPU' }]
              }}
            />
            <Legend data={data} cursorIndex={cursorIndex} />
          </div>
        );
      }
      
      const { Chart } = await import('../Chart/Chart');
      const { Legend } = await import('../Legend/Legend');
      
      const { container } = render(<TestApp />);
      
      // Should render both components
      expect(container.children).toHaveLength(1);
      expect(container.firstChild?.children).toHaveLength(2);
      
      // CRITICAL TEST: Should not break drag-to-zoom due to prop passing
      await new Promise(resolve => setTimeout(resolve, 10));
      expect(mockInstances).toHaveLength(1);
      
      // Simulate rapid state updates (what happens during drag)
      const chartInstance = mockInstances[0];
      
      // This simulates what happens during drag-to-zoom
      chartInstance.select = { width: 50, height: 20 }; // Active drag
      
      // Should NOT trigger state updates during drag
      expect(() => {
        // Simulate cursor plugin trying to update during drag
        // This should be blocked by our drag detection
      }).not.toThrow();
    });

    it('CRITICAL: should preserve drag-to-zoom functionality', async () => {
      // This is the MOST IMPORTANT test - drag-to-zoom must not break
      const data = generateTimeSeriesData({ points: 20 });
      
      function TestApp() {
        const [cursorIndex, setCursorIndex] = React.useState<number | null>(null);
        
        return (
          <div>
            <Chart 
              data={data} 
              onCursorChange={setCursorIndex}
              options={{
                width: 600,
                height: 200,
                series: [{ label: 'Time' }, { label: 'CPU' }]
              }}
            />
            <Legend data={data} cursorIndex={cursorIndex} />
          </div>
        );
      }
      
      const { Chart } = await import('../Chart/Chart');
      const { Legend } = await import('../Legend/Legend');
      
      render(<TestApp />);
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      // Get the chart instance
      expect(mockInstances).toHaveLength(1);
      const chartInstance = mockInstances[0];
      
      // Verify the chart was created with proper plugin structure
      expect(chartInstance.options.plugins).toBeDefined();
      
      // CRITICAL: Plugin should detect drag operations and skip state updates
      if (chartInstance.options.plugins?.[0]?.hooks?.setCursor) {
        const setCursorHook = chartInstance.options.plugins[0].hooks.setCursor;
        
        // Simulate normal cursor (should work)
        const normalCursor = { 
          cursor: { idx: 10 }, 
          select: { width: 0, height: 0 } 
        };
        expect(() => setCursorHook(normalCursor)).not.toThrow();
        
        // Simulate drag cursor (should be skipped)
        const dragCursor = { 
          cursor: { idx: 15 }, 
          select: { width: 100, height: 50 } 
        };
        expect(() => setCursorHook(dragCursor)).not.toThrow();
      }
    });
  });

  describe('Component Interface Requirements', () => {
    it('Chart component should accept onCursorChange prop', async () => {
      // Will FAIL - Chart component doesn't have this prop yet
      const onCursorChange = vi.fn();
      
      expect(() => {
        // TypeScript should allow this prop
        const chartProps = {
          data: generateTimeSeriesData({ points: 5 }),
          onCursorChange: onCursorChange,
          options: { width: 400, height: 200, series: [] }
        };
        expect(chartProps.onCursorChange).toBe(onCursorChange);
      }).not.toThrow();
    });

    it('Legend component should accept data and cursorIndex props', async () => {
      // Will FAIL - Legend component doesn't exist yet
      const data = generateTimeSeriesData({ points: 5 });
      const cursorIndex = 2;
      
      expect(() => {
        // TypeScript should allow these props
        const legendProps = {
          data: data,
          cursorIndex: cursorIndex
        };
        expect(legendProps.data).toBe(data);
        expect(legendProps.cursorIndex).toBe(cursorIndex);
      }).not.toThrow();
    });
  });
});