import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { UPlotChart } from '../../src/components/UPlotChart';
import { AlignedData, Options } from 'uplot';
import { UPlotSyncProvider } from '../../src/context/sync-context';

describe('UPlotChart', () => {
  it('should render without crashing', () => {
    const options: Options = {
      title: 'My Chart',
      width: 400,
      height: 300,
      series: [
        {},
        {
          stroke: 'red',
        },
      ],
    };
    const data: AlignedData = [
      [1, 2, 3],
      [4, 5, 6],
    ];
    render(
      <UPlotSyncProvider>
        <UPlotChart options={options} data={data} />
      </UPlotSyncProvider>
    );
    expect(screen.getByText('My Chart')).toBeInTheDocument();
  });
});