import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { UPlotProvider, UPlotSyncProvider } from '../src';

const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <UPlotProvider>
      <UPlotSyncProvider>{children}</UPlotSyncProvider>
    </UPlotProvider>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react';
export { customRender as render };