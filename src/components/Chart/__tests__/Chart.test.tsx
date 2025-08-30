import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Chart } from '../Chart';
import { generateTimeSeriesData } from '../../../utils/data';
import uPlot from 'uplot';

// Mock uPlot but keep the real implementation structure
const mockDestroy = vi.fn();
const mockSetData = vi.fn();
const mockSetSize = vi.fn();

const mockInstances: any[] = [];

vi.mock('uplot', () => ({
  default: vi.fn().mockImplementation(function(options: any, data: any, container: HTMLElement) {
    const instance = {
      options,
      data,
      container,
      destroy: mockDestroy,
      setData: mockSetData,
      setSize: mockSetSize,
      cursor: { idx: null },
      select: { width: 0, height: 0 },
      hooks: {}
    };
    
    mockInstances.push(instance);
    return instance;
  })
}));

describe('Chart Component', () => {
  const testData = generateTimeSeriesData({ points: 10 });
  const testOptions = {
    width: 400,
    height: 200,
    series: [
      { label: 'Time' },
      { label: 'Series 1', stroke: 'blue' }
    ]
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockInstances.length = 0;
  });

  afterEach(() => {
    cleanup();
  });

  describe('Basic Functionality', () => {
    it('should render without crashing', () => {
      const { container } = render(<Chart data={testData} options={testOptions} />);
      
      expect(container.firstChild).toBeInTheDocument();
      expect(container.firstChild).toBeInstanceOf(HTMLDivElement);
    });

    it('should create uPlot instance with correct parameters', async () => {
      render(<Chart data={testData} options={testOptions} />);
      
      // Wait for effect to run
      await new Promise(resolve => setTimeout(resolve, 10));
      
      expect(mockInstances).toHaveLength(1);
      
      const instance = mockInstances[0];
      expect(instance.options).toEqual(testOptions);
      expect(instance.data).toBe(testData);
      expect(instance.container).toBeInstanceOf(HTMLDivElement);
    });

    it('should not recreate chart on re-render with same props', async () => {
      const { rerender } = render(<Chart data={testData} options={testOptions} />);
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      expect(mockInstances).toHaveLength(1);
      
      // Re-render with same props
      rerender(<Chart data={testData} options={testOptions} />);
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      // Should still only have one instance
      expect(mockInstances).toHaveLength(1);
    });

    it('should call destroy on unmount', async () => {
      const { unmount } = render(<Chart data={testData} options={testOptions} />);
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const instance = mockInstances[0];
      
      expect(mockDestroy).not.toHaveBeenCalled();
      
      unmount();
      
      expect(mockDestroy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Props Handling', () => {
    it('should pass through options unchanged', async () => {
      const complexOptions = {
        ...testOptions,
        plugins: [{ hooks: { setCursor: vi.fn() } }],
        cursor: { lock: true },
        select: { show: true }
      };
      
      render(<Chart data={testData} options={complexOptions} />);
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const instance = mockInstances[0];
      
      expect(instance.options).toEqual(complexOptions);
      expect(instance.options.plugins).toBe(complexOptions.plugins);
    });

    it('should handle data prop correctly', async () => {
      render(<Chart data={testData} options={testOptions} />);
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const instance = mockInstances[0];
      
      expect(instance.data).toBe(testData);
      expect(instance.data).toHaveLength(3); // timestamps + 2 series
      expect(instance.data[0]).toHaveLength(10); // 10 data points
    });
  });

  describe('Error Handling', () => {
    it('should handle uPlot constructor errors gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      // Make uPlot constructor throw
      vi.mocked(uPlot).mockImplementationOnce(() => {
        throw new Error('uPlot construction failed');
      });
      
      expect(() => {
        render(<Chart data={testData} options={testOptions} />);
      }).not.toThrow();
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error creating chart:',
        expect.any(Error)
      );
      
      consoleSpy.mockRestore();
    });
  });

  describe('Integration with generateTimeSeriesData', () => {
    it('should work with real generated data', async () => {
      const realData = generateTimeSeriesData({ points: 20, timeStep: 30 });
      
      render(<Chart data={realData} options={testOptions} />);
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const instance = mockInstances[0];
      
      expect(instance.data).toBe(realData);
      expect(instance.data[0]).toHaveLength(20);
      expect(typeof instance.data[0][0]).toBe('number');
      expect(typeof instance.data[1][0]).toBe('number');
      expect(typeof instance.data[2][0]).toBe('number');
    });
  });
});