import { useState, useEffect } from 'react';
import { useTimeRangeController } from '@/context/time-range-context';
import type { TimeRange, TimeRangeControllerProps } from '@/types';

/**
 * External time range controller component.
 * This component provides UI controls for setting time ranges that affect multiple charts.
 */
export function TimeRangeController({
  initialRange,
  onRangeChange,
  syncKey = 'default',
}: TimeRangeControllerProps) {
  const { setRange, getRange, subscribe } = useTimeRangeController(syncKey);
  const [currentRange, setCurrentRange] = useState<TimeRange>(
    initialRange || getRange() || { min: Date.now() - 3600000, max: Date.now() }
  );

  useEffect(() => {
    const unsubscribe = subscribe((range: TimeRange) => {
      setCurrentRange(range);
      onRangeChange?.(range);
    });

    return unsubscribe;
  }, [subscribe, onRangeChange]);

  const handleRangeChange = (newRange: TimeRange) => {
    setCurrentRange(newRange);
    setRange(newRange);
  };

  // Note: These handlers are for future date input controls
  // const handleMinChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const min = parseInt(event.target.value);
  //   handleRangeChange({ ...currentRange, min });
  // };

  // const handleMaxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const max = parseInt(event.target.value);
  //   handleRangeChange({ ...currentRange, max });
  // };

  const handleQuickRange = (hours: number) => {
    const now = Date.now();
    handleRangeChange({
      min: now - (hours * 60 * 60 * 1000),
      max: now,
    });
  };

  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="time-range-controller p-4 border rounded-lg bg-white shadow-sm">
      <h3 className="text-lg font-semibold mb-3">Time Range Controller</h3>
      
      {/* Quick Range Buttons */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => handleQuickRange(1)}
          className="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 rounded"
        >
          Last Hour
        </button>
        <button
          onClick={() => handleQuickRange(24)}
          className="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 rounded"
        >
          Last 24H
        </button>
        <button
          onClick={() => handleQuickRange(168)}
          className="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 rounded"
        >
          Last Week
        </button>
      </div>

      {/* Manual Range Inputs */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">From:</label>
          <input
            type="datetime-local"
            value={new Date(currentRange.min).toISOString().slice(0, 16)}
            onChange={(e) => {
              const timestamp = new Date(e.target.value).getTime();
              handleRangeChange({ ...currentRange, min: timestamp });
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="text-xs text-gray-500 mt-1">
            {formatDateTime(currentRange.min)}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">To:</label>
          <input
            type="datetime-local"
            value={new Date(currentRange.max).toISOString().slice(0, 16)}
            onChange={(e) => {
              const timestamp = new Date(e.target.value).getTime();
              handleRangeChange({ ...currentRange, max: timestamp });
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="text-xs text-gray-500 mt-1">
            {formatDateTime(currentRange.max)}
          </div>
        </div>
      </div>

      {/* Range Duration Display */}
      <div className="mt-3 text-sm text-gray-600">
        Duration: {Math.round((currentRange.max - currentRange.min) / (1000 * 60 * 60))} hours
      </div>
    </div>
  );
}