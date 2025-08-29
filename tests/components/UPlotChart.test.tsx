import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '../test-utils';
import userEvent from '@testing-library/user-event';
import { UPlotChart } from '../../src/components/UPlotChart';
import type { AlignedData, Options } from 'uplot';

describe('UPlotChart Component', () => {
  const mockData: AlignedData = [
    [1, 2, 3, 4, 5],
    [10, 20, 30, 40, 50],
    [100, 200, 300, 400, 500],
  ];

  const mockOptions: Options = {
    title: 'Test Chart',
    width: 400,
    height: 300,
    series: [
      {},
      { label: 'Series 1', stroke: 'red', width: 2 },
      { label: 'Series 2', stroke: 'blue', width: 1 },
    ],
    scales: {
      x: { time: false },
      y: { auto: true },
    },
    axes: [
      { stroke: '#000', grid: { stroke: '#f0f0f0' } },
      { stroke: '#000', grid: { stroke: '#f0f0f0' } },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing with valid props', () => {
      render(<UPlotChart options={mockOptions} data={mockData} />);

      const chartContainer = document.querySelector('.uplot-chart');
      expect(chartContainer).toBeInTheDocument();
    });

    it('should apply custom className', () => {
      const customClass = 'my-custom-chart';
      render(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          className={customClass}
        />
      );

      const chartContainer = document.querySelector('.uplot-chart');
      expect(chartContainer).toHaveClass(customClass);
    });

    it('should apply custom styles', () => {
      const customStyle = { border: '2px solid red', margin: '10px' };
      render(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          style={customStyle}
        />
      );

      const chartContainer = document.querySelector('.uplot-chart');
      expect(chartContainer).toHaveStyle(customStyle);
    });

    it('should render with data-ready attribute when chart is ready', async () => {
      render(<UPlotChart options={mockOptions} data={mockData} />);

      const chartContainer = document.querySelector('.uplot-chart');
      await waitFor(
        () => {
          expect(chartContainer).toHaveAttribute('data-ready', 'true');
        },
        { timeout: 2000 }
      );
    });
  });

  describe('Event Callbacks', () => {
    it('should call onInit when chart is initialized', async () => {
      const onInit = vi.fn();
      render(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          onInit={onInit}
        />
      );

      await waitFor(() => {
        expect(onInit).toHaveBeenCalled();
        expect(onInit).toHaveBeenCalledWith(expect.any(Object));
      });
    });

    it('should call onReady when chart is ready', async () => {
      const onReady = vi.fn();
      render(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          onReady={onReady}
        />
      );

      await waitFor(() => {
        expect(onReady).toHaveBeenCalled();
        expect(onReady).toHaveBeenCalledWith(expect.any(Object));
      });
    });

    it('should call onDestroy when component unmounts', () => {
      const onDestroy = vi.fn();
      const { unmount } = render(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          onDestroy={onDestroy}
        />
      );

      unmount();

      expect(onDestroy).toHaveBeenCalled();
      expect(onDestroy).toHaveBeenCalledWith(expect.any(Object));
    });
  });

  describe('Data Updates', () => {
    it('should handle data updates correctly', async () => {
      const { rerender } = render(
        <UPlotChart options={mockOptions} data={mockData} />
      );

      const newData: AlignedData = [
        [1, 2, 3, 4, 5, 6],
        [10, 20, 30, 40, 50, 60],
        [100, 200, 300, 400, 500, 600],
      ];

      rerender(
        <UPlotChart options={mockOptions} data={newData} />
      );

      await waitFor(() => {
        // Chart should still be rendered and ready
        const chartContainer = document.querySelector('.uplot-chart');
        expect(chartContainer).toHaveAttribute('data-ready', 'true');
      });
    });

    it('should handle options updates correctly', async () => {
      const { rerender } = render(
        <UPlotChart options={mockOptions} data={mockData} />
      );

      const newOptions: Options = {
        ...mockOptions,
        title: 'Updated Chart',
        width: 500,
        height: 400,
      };

      rerender(
        <UPlotChart options={newOptions} data={mockData} />
      );

      await waitFor(() => {
        const chartContainer = document.querySelector('.uplot-chart');
        expect(chartContainer).toHaveAttribute('data-ready', 'true');
      });
    });
  });

  describe('Performance Optimization Flags', () => {
    it('should handle resetScales flag', () => {
      render(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          resetScales={false}
        />
      );

      const chartContainer = document.querySelector('.uplot-chart');
      expect(chartContainer).toBeInTheDocument();
    });

    it('should handle preserveCanvasOnUpdate flag', () => {
      render(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          preserveCanvasOnUpdate={true}
        />
      );

      const chartContainer = document.querySelector('.uplot-chart');
      expect(chartContainer).toBeInTheDocument();
    });
  });

  describe('Sync Functionality', () => {
    it('should render with sync configuration', () => {
      render(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          syncKey="test-sync"
          syncCursor={true}
          syncZoom={true}
          syncSelect={true}
        />
      );

      const chartContainer = document.querySelector('.uplot-chart');
      expect(chartContainer).toBeInTheDocument();
    });

    it('should handle sync without provider', () => {
      render(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          syncKey="test-sync"
        />
      );

      const chartContainer = document.querySelector('.uplot-chart');
      expect(chartContainer).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid data gracefully', () => {
      const invalidData: AlignedData = [
        [],
        [],
      ];

      expect(() => {
        render(<UPlotChart options={mockOptions} data={invalidData} />);
      }).not.toThrow();
    });

    it('should handle invalid options gracefully', () => {
      const invalidOptions: Options = {
        ...mockOptions,
        series: [],
      };

      expect(() => {
        render(<UPlotChart options={invalidOptions} data={mockData} />);
      }).not.toThrow();
    });
  });

  describe('Ref Functionality', () => {
    it('should expose chart instance through ref', async () => {
      const ref = React.createRef<any>();

      render(
        <UPlotChart
          ref={ref}
          options={mockOptions}
          data={mockData}
        />
      );

      await waitFor(() => {
        expect(ref.current).toBeDefined();
        expect(ref.current).toHaveProperty('chart');
        expect(ref.current).toHaveProperty('recreate');
        expect(ref.current).toHaveProperty('updateData');
        expect(ref.current).toHaveProperty('updateOptions');
      });
    });

    it('should allow imperative chart updates through ref', async () => {
      const ref = React.createRef<any>();

      render(
        <UPlotChart
          ref={ref}
          options={mockOptions}
          data={mockData}
        />
      );

      await waitFor(() => {
        expect(ref.current).toBeDefined();
      });

      const newData: AlignedData = [
        [6, 7, 8],
        [60, 70, 80],
        [600, 700, 800],
      ];

      expect(() => {
        ref.current.updateData(newData);
      }).not.toThrow();
    });
  });

  describe('Accessibility', () => {
    it('should support custom aria attributes', () => {
      render(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          aria-label="Test chart for accessibility"
          role="img"
        />
      );

      const chartContainer = document.querySelector('.uplot-chart');
      expect(chartContainer).toHaveAttribute('aria-label', 'Test chart for accessibility');
      expect(chartContainer).toHaveAttribute('role', 'img');
    });
  });

  describe('Lifecycle', () => {
    it('should cleanup resources on unmount', () => {
      const onDestroy = vi.fn();
      const { unmount } = render(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          onDestroy={onDestroy}
        />
      );

      unmount();

      expect(onDestroy).toHaveBeenCalled();
    });

    it('should handle multiple mount/unmount cycles', () => {
      const onInit = vi.fn();
      const onDestroy = vi.fn();

      const { rerender, unmount } = render(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          onInit={onInit}
          onDestroy={onDestroy}
        />
      );

      expect(onInit).toHaveBeenCalled();

      rerender(
        <UPlotChart
          options={mockOptions}
          data={mockData}
          onInit={onInit}
          onDestroy={onDestroy}
        />
      );

      unmount();

      expect(onDestroy).toHaveBeenCalled();
    });
  });
});