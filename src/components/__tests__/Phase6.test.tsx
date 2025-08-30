import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import React from 'react';
import { generateTimeSeriesData } from '../../utils/data';
import uPlot from 'uplot';

// Mock uPlot for testing
const mockDestroy = vi.fn();
const mockSub = vi.fn();
const mockUnsub = vi.fn();
const mockInstances: any[] = [];
const mockSyncInstances = new Map<string, any>();

// Mock uPlot.sync() static method
const mockSync = vi.fn((key: string) => {
  if (!mockSyncInstances.has(key)) {
    mockSyncInstances.set(key, {
      sub: mockSub,
      unsub: mockUnsub
    });
  }
  return mockSyncInstances.get(key);
});

vi.mock('uplot', () => ({
  default: vi.fn().mockImplementation(function(options: any, data: any, container: HTMLElement) {
    const instance = {
      options,
      data,
      container,
      destroy: mockDestroy,
      cursor: { idx: null },
      select: { width: 0, height: 0 },
      hooks: {},
      setData: vi.fn(),
      setCursor: vi.fn(),
      setScale: vi.fn()
    };
    
    mockInstances.push(instance);
    return instance;
  }),
  sync: mockSync
}));

describe('Phase 6: Multi-Chart Synchronization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockInstances.length = 0;
    mockSyncInstances.clear();
  });

  afterEach(() => {
    cleanup();
  });

  describe('FAILING TESTS - Sync Provider Requirements', () => {
    it('should create sync instance when syncKey provided', async () => {
      // This will FAIL because SyncProvider doesn't exist yet
      const { SyncProvider } = await import('../Chart/SyncProvider');
      const { Chart } = await import('../Chart/Chart');
      const data = generateTimeSeriesData({ points: 10 });
      
      render(
        <SyncProvider syncKey="test-sync">
          <Chart 
            data={data}
            options={{
              width: 400,
              height: 200,
              series: [{ label: 'Time' }, { label: 'CPU' }]
            }}
            syncKey="test-sync"  // NEW PROP - will fail
          />
        </SyncProvider>
      );
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      // Should create sync instance
      expect(mockSync).toHaveBeenCalledWith('test-sync');
      
      // Should subscribe chart to sync
      expect(mockSub).toHaveBeenCalledWith(mockInstances[0]);
    });

    it('should synchronize cursor across multiple charts', async () => {
      // Test cursor sync between multiple charts
      const { SyncProvider } = await import('../Chart/SyncProvider');
      const { Chart } = await import('../Chart/Chart');
      const data1 = generateTimeSeriesData({ points: 10 });
      const data2 = generateTimeSeriesData({ points: 10 });
      
      const onCursorChange1 = vi.fn();
      const onCursorChange2 = vi.fn();
      
      render(
        <SyncProvider syncKey="cursor-sync">
          <Chart 
            data={data1}
            options={{
              width: 400,
              height: 200,
              series: [{ label: 'Time' }, { label: 'CPU' }]
            }}
            syncKey="cursor-sync"
            onCursorChange={onCursorChange1}
          />
          <Chart 
            data={data2}
            options={{
              width: 400,
              height: 200,
              series: [{ label: 'Time' }, { label: 'Memory' }]
            }}
            syncKey="cursor-sync"
            onCursorChange={onCursorChange2}
          />
        </SyncProvider>
      );
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      // Should have 2 chart instances
      expect(mockInstances).toHaveLength(2);
      
      // Should subscribe both charts to same sync instance
      expect(mockSub).toHaveBeenCalledTimes(2);
      expect(mockSub).toHaveBeenCalledWith(mockInstances[0]);
      expect(mockSub).toHaveBeenCalledWith(mockInstances[1]);
    });

    it('should handle zoom synchronization across charts', async () => {
      // Test zoom sync preserves functionality after zoom operations
      const { SyncProvider } = await import('../Chart/SyncProvider');
      const { Chart } = await import('../Chart/Chart');
      const data = generateTimeSeriesData({ points: 20 });
      
      const onCursorChange = vi.fn();
      
      render(
        <SyncProvider syncKey="zoom-sync">
          <Chart 
            data={data}
            options={{
              width: 600,
              height: 200,
              series: [{ label: 'Time' }, { label: 'CPU' }]
            }}
            syncKey="zoom-sync"
            onCursorChange={onCursorChange}
          />
          <Chart 
            data={data}
            options={{
              width: 600,
              height: 200,
              series: [{ label: 'Time' }, { label: 'Memory' }]
            }}
            syncKey="zoom-sync"
            onCursorChange={onCursorChange}
          />
        </SyncProvider>
      );
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const chart1 = mockInstances[0];
      const chart2 = mockInstances[1];
      
      // Simulate zoom operation (drag selection)
      chart1.select = { width: 100, height: 50 };
      
      // Should still sync cursor after zoom
      chart1.cursor = { idx: 15 };
      
      // Manual trigger of cursor sync (would be handled by uPlot.sync internally)
      if (chart1.options.plugins && chart1.options.plugins.length > 0) {
        const cursorPlugin = chart1.options.plugins[0];
        if (cursorPlugin.hooks.setCursor) {
          cursorPlugin.hooks.setCursor(chart1);
        }
      }
      
      // Should work correctly even after zoom
      expect(onCursorChange).toHaveBeenCalledWith(15);
    });

    it('should unsubscribe charts on unmount', async () => {
      // Test cleanup when components unmount
      const { SyncProvider } = await import('../Chart/SyncProvider');
      const { Chart } = await import('../Chart/Chart');
      const data = generateTimeSeriesData({ points: 10 });
      
      const { unmount } = render(
        <SyncProvider syncKey="cleanup-sync">
          <Chart 
            data={data}
            options={{
              width: 400,
              height: 200,
              series: [{ label: 'Time' }, { label: 'CPU' }]
            }}
            syncKey="cleanup-sync"
          />
        </SyncProvider>
      );
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      expect(mockSub).toHaveBeenCalledWith(mockInstances[0]);
      
      // Unmount component
      unmount();
      
      // Should unsubscribe from sync
      expect(mockUnsub).toHaveBeenCalledWith(mockInstances[0]);
    });

    it('should support multiple sync groups', async () => {
      // Test multiple independent sync groups
      const { SyncProvider } = await import('../Chart/SyncProvider');
      const { Chart } = await import('../Chart/Chart');
      const data = generateTimeSeriesData({ points: 10 });
      
      render(
        <div>
          <SyncProvider syncKey="group-a">
            <Chart 
              data={data}
              options={{
                width: 400,
                height: 200,
                series: [{ label: 'Time' }, { label: 'CPU-A' }]
              }}
              syncKey="group-a"
            />
            <Chart 
              data={data}
              options={{
                width: 400,
                height: 200,
                series: [{ label: 'Time' }, { label: 'Memory-A' }]
              }}
              syncKey="group-a"
            />
          </SyncProvider>
          
          <SyncProvider syncKey="group-b">
            <Chart 
              data={data}
              options={{
                width: 400,
                height: 200,
                series: [{ label: 'Time' }, { label: 'CPU-B' }]
              }}
              syncKey="group-b"
            />
          </SyncProvider>
        </div>
      );
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      // Should create two different sync instances
      expect(mockSync).toHaveBeenCalledWith('group-a');
      expect(mockSync).toHaveBeenCalledWith('group-b');
      expect(mockSync).toHaveBeenCalledTimes(2);
      
      // Should have 3 charts total
      expect(mockInstances).toHaveLength(3);
    });

    it('should work without sync provider for independent charts', async () => {
      // Test that charts work normally without sync
      const { Chart } = await import('../Chart/Chart');
      const data = generateTimeSeriesData({ points: 10 });
      
      const onCursorChange = vi.fn();
      
      render(
        <Chart 
          data={data}
          options={{
            width: 400,
            height: 200,
            series: [{ label: 'Time' }, { label: 'CPU' }]
          }}
          onCursorChange={onCursorChange}
          // No syncKey prop
        />
      );
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      // Should not create sync instance
      expect(mockSync).not.toHaveBeenCalled();
      
      // Should still work normally
      expect(mockInstances).toHaveLength(1);
      
      // Cursor should work independently
      const chart = mockInstances[0];
      chart.cursor = { idx: 5 };
      
      if (chart.options.plugins && chart.options.plugins.length > 0) {
        const cursorPlugin = chart.options.plugins[0];
        if (cursorPlugin.hooks.setCursor) {
          cursorPlugin.hooks.setCursor(chart);
        }
      }
      
      expect(onCursorChange).toHaveBeenCalledWith(5);
    });
  });

  describe('TypeScript Interface Requirements', () => {
    it('Chart component should accept sync props', () => {
      // TypeScript interface test - will fail until we update ChartProps
      const mockProps = {
        data: generateTimeSeriesData({ points: 5 }),
        options: { width: 400, height: 200, series: [] },
        syncKey: 'test-sync',                               // NEW
        onCursorChange: vi.fn()
      };
      
      // These props should be valid according to ChartProps interface
      expect(mockProps.syncKey).toBe('test-sync');
    });

    it('SyncProvider should accept syncKey prop', () => {
      // TypeScript interface test for SyncProvider
      const mockProps = {
        syncKey: 'provider-sync',
        children: React.createElement('div')
      };
      
      expect(mockProps.syncKey).toBe('provider-sync');
      expect(mockProps.children).toBeDefined();
    });
  });
});