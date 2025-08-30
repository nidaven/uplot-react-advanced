import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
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

describe('Phase 2.2: Plugin Configuration Props', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockInstances.length = 0;
  });

  afterEach(() => {
    cleanup();
  });

  describe('FAILING TESTS - Plugin Configuration Requirements', () => {
    it('should accept custom plugins via props', async () => {
      // This will FAIL because Chart doesn't have plugins prop yet
      const customPlugin = {
        hooks: {
          setCursor: vi.fn(),
          setSelect: vi.fn()
        }
      };
      
      const { Chart } = await import('../Chart/Chart');
      const data = generateTimeSeriesData({ points: 10 });
      
      render(
        <Chart 
          data={data}
          options={{
            width: 400,
            height: 200,
            series: [{ label: 'Time' }, { label: 'CPU' }]
          }}
          plugins={[customPlugin]}  // NEW PROP - will fail
        />
      );
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      // Should include the custom plugin in final options
      const chartInstance = mockInstances[0];
      expect(chartInstance.options.plugins).toContain(customPlugin);
    });

    it('should merge custom plugins with built-in cursor plugin', async () => {
      // Test that custom plugins don't override our cursor tracking
      const customPlugin = {
        hooks: {
          setSelect: vi.fn((u: uPlot) => {
            console.log('Custom select plugin called');
          })
        }
      };
      
      const onCursorChange = vi.fn();
      const { Chart } = await import('../Chart/Chart');
      const data = generateTimeSeriesData({ points: 10 });
      
      render(
        <Chart 
          data={data}
          options={{
            width: 400,
            height: 200,
            series: [{ label: 'Time' }, { label: 'CPU' }]
          }}
          onCursorChange={onCursorChange}
          plugins={[customPlugin]}
        />
      );
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const chartInstance = mockInstances[0];
      
      // Should have both cursor plugin AND custom plugin
      expect(chartInstance.options.plugins).toHaveLength(2);
      
      // First should be our cursor plugin (with drag detection)
      const cursorPlugin = chartInstance.options.plugins[0];
      expect(cursorPlugin.hooks.setCursor).toBeDefined();
      
      // Second should be custom plugin
      const customPluginInOptions = chartInstance.options.plugins[1];
      expect(customPluginInOptions).toBe(customPlugin);
    });

    it('should support plugin configuration options', async () => {
      // Test plugin factories and configuration
      const { Chart } = await import('../Chart/Chart');
      const data = generateTimeSeriesData({ points: 10 });
      
      render(
        <Chart 
          data={data}
          options={{
            width: 400,
            height: 200,
            series: [{ label: 'Time' }, { label: 'CPU' }]
          }}
          enableDragZoom={true}        // NEW PROP - will fail
          enableCursor={true}          // NEW PROP - will fail  
          pluginConfig={{              // NEW PROP - will fail
            cursor: { sensitivity: 0.5 },
            zoom: { wheelZoomRate: 0.75 }
          }}
        />
      );
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const chartInstance = mockInstances[0];
      expect(chartInstance.options.plugins).toBeDefined();
    });

    it('should preserve drag-to-zoom with custom plugins', async () => {
      // CRITICAL: Custom plugins must not break drag-to-zoom
      const noisyPlugin = {
        hooks: {
          setCursor: vi.fn((u: uPlot) => {
            // This plugin tries to do something on every cursor change
            console.log('Noisy plugin cursor change:', u.cursor.idx);
          }),
          setSelect: vi.fn((u: uPlot) => {
            // This plugin tries to do something on selection
            console.log('Noisy plugin selection:', u.select);
          })
        }
      };
      
      const onCursorChange = vi.fn();
      const { Chart } = await import('../Chart/Chart');
      const data = generateTimeSeriesData({ points: 20 });
      
      render(
        <Chart 
          data={data}
          options={{
            width: 600,
            height: 200,
            series: [{ label: 'Time' }, { label: 'CPU' }]
          }}
          onCursorChange={onCursorChange}
          plugins={[noisyPlugin]}
        />
      );
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const chartInstance = mockInstances[0];
      
      // Get our cursor plugin (should be first)
      const cursorPlugin = chartInstance.options.plugins[0];
      
      // Test that drag detection still works
      const mockChart = {
        cursor: { idx: 15 },
        select: { width: 100, height: 50 } // Active drag
      };
      
      // Our cursor plugin should skip state updates during drag
      expect(() => {
        cursorPlugin.hooks.setCursor(mockChart);
      }).not.toThrow();
      
      // Should not have called onCursorChange during drag
      expect(onCursorChange).not.toHaveBeenCalled();
      
      // Test normal cursor (no drag)
      const normalChart = {
        cursor: { idx: 15 },
        select: { width: 0, height: 0 } // No drag
      };
      
      cursorPlugin.hooks.setCursor(normalChart);
      expect(onCursorChange).toHaveBeenCalledWith(15);
    });

    it('should support disabling built-in plugins', async () => {
      // Test ability to disable automatic cursor plugin
      const { Chart } = await import('../Chart/Chart');
      const data = generateTimeSeriesData({ points: 10 });
      
      render(
        <Chart 
          data={data}
          options={{
            width: 400,
            height: 200,
            series: [{ label: 'Time' }, { label: 'CPU' }]
          }}
          onCursorChange={vi.fn()}
          disableBuiltinPlugins={true}  // NEW PROP - will fail
        />
      );
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const chartInstance = mockInstances[0];
      
      // Should not have automatic cursor plugin
      expect(chartInstance.options.plugins).toHaveLength(0);
    });

    it('should support plugin ordering', async () => {
      // Test that plugin order is preserved and configurable
      const plugin1 = { hooks: { setCursor: vi.fn() } };
      const plugin2 = { hooks: { setSelect: vi.fn() } };
      const plugin3 = { hooks: { ready: vi.fn() } };
      
      const { Chart } = await import('../Chart/Chart');
      const data = generateTimeSeriesData({ points: 10 });
      
      render(
        <Chart 
          data={data}
          options={{
            width: 400,
            height: 200,
            series: [{ label: 'Time' }, { label: 'CPU' }]
          }}
          onCursorChange={vi.fn()}
          plugins={[plugin1, plugin2, plugin3]}
          pluginOrder="append"  // NEW PROP - will fail ("prepend" | "append" | "replace")
        />
      );
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const chartInstance = mockInstances[0];
      
      // Should have cursor plugin first, then custom plugins
      expect(chartInstance.options.plugins).toHaveLength(4);
      expect(chartInstance.options.plugins[1]).toBe(plugin1);
      expect(chartInstance.options.plugins[2]).toBe(plugin2);
      expect(chartInstance.options.plugins[3]).toBe(plugin3);
    });
  });

  describe('Plugin Factory Functions', () => {
    it('should provide common plugin factories', async () => {
      // Test that we provide factory functions for common plugins
      const { createZoomPlugin, createCursorPlugin, createTooltipPlugin } = await import('../Chart/plugins');
      
      // These imports will FAIL because plugin factories don't exist yet
      expect(typeof createZoomPlugin).toBe('function');
      expect(typeof createCursorPlugin).toBe('function');
      expect(typeof createTooltipPlugin).toBe('function');
      
      // Test factory usage
      const zoomPlugin = createZoomPlugin({ 
        wheelZoomRate: 0.75,
        dragZoom: true 
      });
      
      expect(zoomPlugin.hooks).toBeDefined();
    });

    it('should create plugins with proper configuration', async () => {
      const { createCursorPlugin } = await import('../Chart/plugins');
      
      const cursorPlugin = createCursorPlugin({
        sensitivity: 0.5,
        onCursorChange: vi.fn(),
        skipDuringDrag: true
      });
      
      expect(cursorPlugin.hooks.setCursor).toBeDefined();
    });
  });

  describe('TypeScript Interface Requirements', () => {
    it('Chart component should accept plugin props', () => {
      // TypeScript interface test - will fail until we update ChartProps
      const mockProps = {
        data: generateTimeSeriesData({ points: 5 }),
        options: { width: 400, height: 200, series: [] },
        plugins: [{ hooks: { setCursor: vi.fn() } }],        // NEW
        enableDragZoom: true,                                // NEW
        enableCursor: true,                                  // NEW
        pluginConfig: { cursor: { sensitivity: 0.5 } },     // NEW
        disableBuiltinPlugins: false,                        // NEW
        pluginOrder: 'append' as const                       // NEW
      };
      
      // These props should be valid according to ChartProps interface
      expect(mockProps.plugins).toBeDefined();
      expect(mockProps.enableDragZoom).toBe(true);
      expect(mockProps.pluginConfig).toBeDefined();
    });
  });
});