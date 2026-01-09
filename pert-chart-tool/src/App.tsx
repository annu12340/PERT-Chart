import React from 'react';
import type { AppState } from './types';
import './App.css';

function App() {
  // Initialize with empty state - will be replaced with proper state management
  const [appState] = React.useState<AppState>({
    currentProject: null,
    selectedTask: null,
    viewMode: 'chart',
    chartSettings: {
      zoomLevel: 1,
      showTeamColors: true,
      showDurations: true,
      highlightCriticalPath: true,
      layoutDirection: 'horizontal',
    },
    teamPerformance: [],
    criticalPath: null,
  });

  return (
    <div className="app">
      <header className="app-header">
        <h1>PERT Chart Tool</h1>
        <p>Cluster Build Progress Tracking</p>
      </header>
      
      <main className="app-main">
        <div className="app-content">
          {appState.currentProject ? (
            <div>
              <h2>Project: {appState.currentProject.name}</h2>
              <p>View Mode: {appState.viewMode}</p>
              {/* Chart and Dashboard components will be added here */}
            </div>
          ) : (
            <div className="welcome-screen">
              <h2>Welcome to PERT Chart Tool</h2>
              <p>Create a new project or load an existing one to get started.</p>
              {/* Project creation/loading components will be added here */}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
