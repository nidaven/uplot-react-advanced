import React from 'react';
import type { LegendProps, LegendValues } from '../../types/chart';

export function Legend({ data, cursorIndex, className, style }: LegendProps) {
  const currentValues: LegendValues = React.useMemo(() => {
    const idx = cursorIndex ?? data[0].length - 1;
    return {
      cpu: data[1][idx]?.toFixed(1) || '0',
      memory: data[2][idx]?.toFixed(1) || '0',
      timestamp: new Date((data[0][idx] || 0) * 1000).toLocaleTimeString(),
    };
  }, [data, cursorIndex]);

  return (
    <div className={`mt-4 flex gap-4 ${className || ''}`} style={style}>
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 bg-red-500 rounded"></div>
        <span>CPU: {currentValues.cpu}%</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 bg-green-500 rounded"></div>
        <span>Memory: {currentValues.memory}%</span>
      </div>
      <div className="text-gray-600">
        Time: {currentValues.timestamp}
      </div>
      <div className="text-gray-500">
        Point: {cursorIndex ?? 'latest'}
      </div>
    </div>
  );
}