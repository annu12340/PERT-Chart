import React from 'react';
import type { ChartSettings } from '../types';
import './ChartControls.css';

interface ChartControlsProps {
  settings: ChartSettings;
  onSettingsChange: (settings: Partial<ChartSettings>) => void;
  criticalPathTaskCount?: number;
}

export const ChartControls: React.FC<ChartControlsProps> = ({
  settings,
  onSettingsChange,
  criticalPathTaskCount = 0,
}) => {
  const handleToggle = (key: keyof ChartSettings) => {
    onSettingsChange({
      [key]: !settings[key],
    });
  };

  const handleZoomChange = (delta: number) => {
    const newZoom = Math.max(0.1, Math.min(3, settings.zoomLevel + delta));
    onSettingsChange({
      zoomLevel: newZoom,
    });
  };

  const handleLayoutChange = () => {
    onSettingsChange({
      layoutDirection: settings.layoutDirection === 'horizontal' ? 'vertical' : 'horizontal',
    });
  };

  return (
    <div className="chart-controls-panel">
      <div className="controls-section">
        <h4>Display Options</h4>
        
        <div className="control-group">
          <label className="toggle-control">
            <input
              type="checkbox"
              checked={settings.showTeamColors}
              onChange={() => handleToggle('showTeamColors')}
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">Team Colors</span>
          </label>
        </div>

        <div className="control-group">
          <label className="toggle-control">
            <input
              type="checkbox"
              checked={settings.showDurations}
              onChange={() => handleToggle('showDurations')}
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">Show Durations</span>
          </label>
        </div>

        <div className="control-group critical-path-control">
          <label className="toggle-control">
            <input
              type="checkbox"
              checked={settings.highlightCriticalPath}
              onChange={() => handleToggle('highlightCriticalPath')}
            />
            <span className="toggle-slider critical-path"></span>
            <span className="toggle-label">
              Critical Path
              {criticalPathTaskCount > 0 && (
                <span className="task-count">({criticalPathTaskCount} tasks)</span>
              )}
            </span>
          </label>
          {settings.highlightCriticalPath && (
            <div className="critical-path-info">
              <div className="legend-item">
                <div className="legend-color critical-node"></div>
                <span>Critical Tasks</span>
              </div>
              <div className="legend-item">
                <div className="legend-color critical-edge"></div>
                <span>Critical Dependencies</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="controls-section">
        <h4>Layout</h4>
        
        <div className="control-group">
          <button 
            className="layout-button"
            onClick={handleLayoutChange}
            title={`Switch to ${settings.layoutDirection === 'horizontal' ? 'vertical' : 'horizontal'} layout`}
          >
            {settings.layoutDirection === 'horizontal' ? '↕️' : '↔️'}
            {settings.layoutDirection === 'horizontal' ? 'Vertical' : 'Horizontal'}
          </button>
        </div>
      </div>

      <div className="controls-section">
        <h4>Zoom</h4>
        
        <div className="zoom-controls">
          <button 
            className="zoom-button"
            onClick={() => handleZoomChange(-0.2)}
            disabled={settings.zoomLevel <= 0.1}
            title="Zoom Out"
          >
            −
          </button>
          
          <span className="zoom-level">
            {Math.round(settings.zoomLevel * 100)}%
          </span>
          
          <button 
            className="zoom-button"
            onClick={() => handleZoomChange(0.2)}
            disabled={settings.zoomLevel >= 3}
            title="Zoom In"
          >
            +
          </button>
        </div>
        
        <button 
          className="reset-zoom-button"
          onClick={() => onSettingsChange({ zoomLevel: 1 })}
          disabled={settings.zoomLevel === 1}
        >
          Reset Zoom
        </button>
      </div>
    </div>
  );
};

export default ChartControls;