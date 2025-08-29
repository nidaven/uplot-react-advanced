import React from 'react';
import { SimpleSyncTest } from './simple-sync-test';
import { OfficialWrapperSyncTest } from './official-wrapper-sync-test';

export function SideBySideSyncComparison() {
  return (
    <div className="p-6">
      <h1 className="text-4xl font-bold text-center mb-8">
        Side-by-Side Sync Comparison
      </h1>
      
      <div className="mb-8 p-6 bg-blue-50 rounded-lg">
        <h2 className="text-xl font-semibold text-blue-800 mb-4">Test Instructions:</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-blue-700 mb-2">Left Side - Our Implementation:</h3>
            <ul className="text-sm text-blue-600 space-y-1">
              <li>• Uses our custom UPlotChart component</li>
              <li>• Uses our UPlotProvider and sync context</li>
              <li>• Complex sync configuration</li>
              <li>• Test if cursor sync breaks after zoom</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-green-700 mb-2">Right Side - Official Wrapper:</h3>
            <ul className="text-sm text-green-600 space-y-1">
              <li>• Uses official uplot-wrappers/react</li>
              <li>• Manual sync registration in callbacks</li>
              <li>• Direct uPlot sync configuration</li>
              <li>• Should work correctly as reference</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="border-2 border-blue-200 rounded-lg p-4">
          <h2 className="text-2xl font-semibold text-blue-800 mb-4 text-center">
            Our Implementation
          </h2>
          <SimpleSyncTest />
        </div>

        <div className="border-2 border-green-200 rounded-lg p-4">
          <h2 className="text-2xl font-semibold text-green-800 mb-4 text-center">
            Official Wrapper
          </h2>
          <OfficialWrapperSyncTest />
        </div>
      </div>

      <div className="mt-8 p-6 bg-yellow-50 rounded-lg">
        <h2 className="text-xl font-semibold text-yellow-800 mb-4">What to Test:</h2>
        <ol className="text-yellow-700 space-y-2">
          <li><strong>1. Initial Cursor Sync:</strong> Move cursor over charts in both sides - should sync within each side</li>
          <li><strong>2. Zoom Sync:</strong> Drag to zoom on one chart - should zoom all charts in that side</li>
          <li><strong>3. Post-Zoom Cursor Sync:</strong> After zooming, move cursor again - does it still sync?</li>
          <li><strong>4. Compare Behavior:</strong> Does the official wrapper work better than our implementation?</li>
          <li><strong>5. Console Logs:</strong> Check browser console for lifecycle and error messages</li>
        </ol>
      </div>
    </div>
  );
}