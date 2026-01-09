import React from 'react';
import type { AppState, Task, Team, Project, ChartSettings } from './types';
import { TaskStatus } from './types';
import PERTChart from './components/PERTChart';
import TaskEditor from './components/TaskEditor';
import ChartControls from './components/ChartControls';
import { pertEngine } from './services/PERTEngine';
import './styles/theme.css';
import './App.css';

function App() {
  // Sample data for testing the PERT chart
  const sampleTeams: Team[] = [
    {
      id: 'team-1',
      name: 'Frontend',
      color: '#4CAF50',
      members: 3,
      averageCompletionTime: 5.2,
    },
    {
      id: 'team-2',
      name: 'Backend',
      color: '#2196F3',
      members: 4,
      averageCompletionTime: 6.8,
    },
    {
      id: 'team-3',
      name: 'DevOps',
      color: '#FF9800',
      members: 2,
      averageCompletionTime: 4.1,
    },
  ];

  const sampleTasks: Task[] = [
    {
      id: 'task-1',
      name: 'Setup Infrastructure',
      duration: 3,
      status: TaskStatus.COMPLETED,
      teamId: 'team-3',
      dependencies: [],
      progress: 100,
    },
    {
      id: 'task-2',
      name: 'Database Design',
      duration: 5,
      status: TaskStatus.COMPLETED,
      teamId: 'team-2',
      dependencies: ['task-1'],
      progress: 100,
    },
    {
      id: 'task-3',
      name: 'API Development',
      duration: 8,
      status: TaskStatus.IN_PROGRESS,
      teamId: 'team-2',
      dependencies: ['task-2'],
      progress: 60,
    },
    {
      id: 'task-4',
      name: 'UI Components',
      duration: 6,
      status: TaskStatus.IN_PROGRESS,
      teamId: 'team-1',
      dependencies: ['task-1'],
      progress: 40,
    },
    {
      id: 'task-5',
      name: 'Integration',
      duration: 4,
      status: TaskStatus.NOT_STARTED,
      teamId: 'team-1',
      dependencies: ['task-3', 'task-4'],
      progress: 0,
    },
    {
      id: 'task-6',
      name: 'Testing',
      duration: 3,
      status: TaskStatus.NOT_STARTED,
      teamId: 'team-3',
      dependencies: ['task-5'],
      progress: 0,
    },
  ];

  const sampleProject: Project = {
    id: 'project-1',
    name: 'Cluster Build Demo',
    tasks: sampleTasks,
    teams: sampleTeams,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Initialize with sample data for demonstration
  const [appState, setAppState] = React.useState<AppState>({
    currentProject: sampleProject,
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
