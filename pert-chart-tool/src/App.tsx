import React from 'react';
import type { AppState, Task, Team, Project, ChartSettings, TeamMetrics } from './types';
import { TaskStatus } from './types';
import PERTChart from './components/PERTChart';
import TaskEditor from './components/TaskEditor';
import ChartControls from './components/ChartControls';
import Dashboard from './components/Dashboard';
import { pertEngine } from './services/PERTEngine';
import MockDataService from './services/MockDataService';
import DataExportService from './utils/dataExport';
import './styles/theme.css';
import './App.css';

function App() {
  // Available mock projects
  const availableProjects = [
    { id: 'web-app-project', name: 'E-Commerce Web Application' },
    { id: 'office-building-project', name: '5-Story Office Building Construction' },
    { id: 'product-launch-campaign', name: 'Product Launch Marketing Campaign' },
    { id: 'simple-demo', name: 'Simple Demo Project' },
  ];

  // Initialize with the software project as default
  const defaultProjectData = MockDataService.getSoftwareProjectData();

  // Initialize with sample data for demonstration
  const [appState, setAppState] = React.useState<AppState>({
    currentProject: defaultProjectData.project,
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

  // Calculate team performance metrics
  const calculateTeamMetrics = React.useCallback((tasks: Task[], teams: Team[]): TeamMetrics[] => {
    return teams.map(team => {
      const teamTasks = tasks.filter(task => task.teamId === team.id);
      const completedTasks = teamTasks.filter(task => task.status === TaskStatus.COMPLETED);
      const inProgressTasks = teamTasks.filter(task => task.status === TaskStatus.IN_PROGRESS);
      
      // Calculate average completion time
      const avgCompletionTime = completedTasks.length > 0 
        ? completedTasks.reduce((sum, task) => sum + task.duration, 0) / completedTasks.length
        : 0;

      // Check if team is on critical path
      const onCriticalPath = appState.criticalPath?.taskIds.some(taskId => 
        tasks.find(task => task.id === taskId)?.teamId === team.id
      ) || false;

      // Calculate bottleneck risk based on task load and completion rate
      const taskLoad = teamTasks.length;
      const completionRate = teamTasks.length > 0 ? completedTasks.length / teamTasks.length : 0;
      let bottleneckRisk: 'low' | 'medium' | 'high' = 'low';
      
      if (taskLoad > 3 && completionRate < 0.5) {
        bottleneckRisk = 'high';
      } else if (taskLoad > 2 && completionRate < 0.7) {
        bottleneckRisk = 'medium';
      }

      return {
        teamId: team.id,
        completedTasks: completedTasks.length,
        inProgressTasks: inProgressTasks.length,
        averageCompletionTime: avgCompletionTime,
        onCriticalPath,
        bottleneckRisk,
      };
    });
  }, [appState.criticalPath]);

  // Calculate critical path when project changes
  React.useEffect(() => {
    if (appState.currentProject?.tasks) {
      try {
        const criticalPath = pertEngine.calculateCriticalPath(appState.currentProject.tasks);
        setAppState(prev => ({
          ...prev,
          criticalPath
        }));
      } catch (error) {
        console.error('Error calculating critical path:', error);
        setAppState(prev => ({
          ...prev,
          criticalPath: null
        }));
      }
    }
  }, [appState.currentProject?.tasks]);

  // Update team performance metrics when project or critical path changes
  React.useEffect(() => {
    if (appState.currentProject?.tasks && appState.currentProject?.teams) {
      const teamMetrics = calculateTeamMetrics(appState.currentProject.tasks, appState.currentProject.teams);
      setAppState(prev => ({
        ...prev,
        teamPerformance: teamMetrics
      }));
    }
  }, [appState.currentProject?.tasks, appState.currentProject?.teams, appState.criticalPath, calculateTeamMetrics]);

  const handleTaskUpdate = (taskId: string, updates: Partial<Task>) => {
    if (!appState.currentProject) return;

    const updatedTasks = appState.currentProject.tasks.map(task =>
      task.id === taskId ? { ...task, ...updates } : task
    );

    const updatedProject = {
      ...appState.currentProject,
      tasks: updatedTasks,
      updatedAt: new Date(),
    };

    setAppState(prev => ({
      ...prev,
      currentProject: updatedProject,
    }));
  };

  const handleSettingsChange = (newSettings: Partial<ChartSettings>) => {
    setAppState(prev => ({
      ...prev,
      chartSettings: {
        ...prev.chartSettings,
        ...newSettings,
      },
    }));
  };

  const handleTaskClick = (taskId: string) => {
    setAppState(prev => ({
      ...prev,
      selectedTask: taskId,
    }));
  };

  const handleCloseTaskEditor = () => {
    setAppState(prev => ({
      ...prev,
      selectedTask: null,
    }));
  };

  const handleTaskHover = (taskId: string) => {
    console.log('Task hovered:', taskId);
  };

  const handleDependencyClick = (fromId: string, toId: string) => {
    console.log('Dependency clicked:', fromId, '->', toId);
  };

  const handleViewModeChange = (mode: 'chart' | 'dashboard') => {
    setAppState(prev => ({
      ...prev,
      viewMode: mode,
    }));
  };

  const handleProjectChange = (projectId: string) => {
    let projectData;
    
    if (projectId === 'simple-demo') {
      projectData = MockDataService.getSimpleDemo();
    } else {
      projectData = MockDataService.getProjectById(projectId);
    }
    
    if (projectData) {
      setAppState(prev => ({
        ...prev,
        currentProject: projectData.project,
        selectedTask: null, // Clear selected task when switching projects
      }));
    }
  };

  const simulateProgress = () => {
    if (!appState.currentProject) return;

    const updatedTasks = appState.currentProject.tasks.map(task => {
      const updates = MockDataService.generateTaskUpdate(task);
      return { ...task, ...updates };
    });

    const updatedProject = {
      ...appState.currentProject,
      tasks: updatedTasks,
      updatedAt: new Date(),
    };

    setAppState(prev => ({
      ...prev,
      currentProject: updatedProject,
    }));
  };

  const handleExportData = () => {
    if (!appState.currentProject) return;

    const summary = DataExportService.generateProjectSummary(appState.currentProject);
    const filename = `${appState.currentProject.name.replace(/[^a-zA-Z0-9]/g, '_')}_summary.txt`;
    
    DataExportService.downloadAsFile(summary, filename);
  };

  const handleExportJSON = () => {
    if (!appState.currentProject) return;

    const jsonData = DataExportService.exportProjectAsJSON(appState.currentProject);
    const filename = `${appState.currentProject.name.replace(/[^a-zA-Z0-9]/g, '_')}_data.json`;
    
    DataExportService.downloadAsFile(jsonData, filename, 'application/json');
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>PERT Chart Tool</h1>
        <p>Project Management & Critical Path Analysis</p>
        
        {/* Project Selector */}
        <div className="project-selector">
          <label htmlFor="project-select">Select Project: </label>
          <select 
            id="project-select"
            value={appState.currentProject?.id || ''}
            onChange={(e) => handleProjectChange(e.target.value)}
            className="project-dropdown"
          >
            {availableProjects.map(project => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <button 
            onClick={simulateProgress}
            className="simulate-button"
            title="Simulate project progress"
          >
            Simulate Progress
          </button>
          <div className="export-buttons">
            <button 
              onClick={handleExportData}
              className="export-button"
              title="Export project summary"
            >
              Export Summary
            </button>
            <button 
              onClick={handleExportJSON}
              className="export-button"
              title="Export project data as JSON"
            >
              Export JSON
            </button>
          </div>
        </div>
        
        {/* View Mode Navigation */}
        <div className="view-navigation">
          <button 
            className={`nav-button ${appState.viewMode === 'chart' ? 'active' : ''}`}
            onClick={() => handleViewModeChange('chart')}
          >
            PERT Chart
          </button>
          <button 
            className={`nav-button ${appState.viewMode === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleViewModeChange('dashboard')}
          >
            Dashboard
          </button>
        </div>
      </header>
      
      <main className="app-main">
        <div className="app-content">
          {appState.currentProject ? (
            <div>
              <h2>Project: {appState.currentProject.name}</h2>
              
              {appState.viewMode === 'chart' ? (
                <>
                  {/* Chart Controls */}
                  <ChartControls
                    settings={appState.chartSettings}
                    onSettingsChange={handleSettingsChange}
                    criticalPathTaskCount={appState.criticalPath?.taskIds.length || 0}
                  />
                  
                  <div className="chart-section">
                    <PERTChart
                      tasks={appState.currentProject.tasks}
                      teams={appState.currentProject.teams}
                      criticalPath={appState.criticalPath}
                      settings={appState.chartSettings}
                      onTaskClick={handleTaskClick}
                      onTaskHover={handleTaskHover}
                      onDependencyClick={handleDependencyClick}
                    />
                  </div>
                </>
              ) : (
                <Dashboard 
                  project={appState.currentProject}
                  teamMetrics={appState.teamPerformance}
                />
              )}
              
              {/* Task Editor Modal */}
              {appState.selectedTask && (
                <TaskEditor
                  task={appState.currentProject.tasks.find(t => t.id === appState.selectedTask)!}
                  onTaskUpdate={handleTaskUpdate}
                  onClose={handleCloseTaskEditor}
                />
              )}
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
