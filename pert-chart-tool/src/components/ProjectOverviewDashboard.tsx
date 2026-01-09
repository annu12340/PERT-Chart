import React from 'react';
import type { Task, Project } from '../types';
import { TaskStatus } from '../types';
import './ProjectOverviewDashboard.css';

interface ProjectOverviewDashboardProps {
  project: Project;
}

const ProjectOverviewDashboard: React.FC<ProjectOverviewDashboardProps> = ({
  project,
}) => {
  const { tasks, teams } = project;

  // Calculate overall completion percentage
  const calculateCompletionPercentage = (): number => {
    if (tasks.length === 0) return 0;
    const completedTasks = tasks.filter(task => task.status === TaskStatus.COMPLETED).length;
    return Math.round((completedTasks / tasks.length) * 100);
  };

  // Get active tasks (in progress or blocked)
  const getActiveTasks = (): Task[] => {
    return tasks.filter(task => 
      task.status === TaskStatus.IN_PROGRESS || task.status === TaskStatus.BLOCKED
    );
  };

  // Get blocked or overdue tasks
  const getBlockedOrOverdueTasks = (): Task[] => {
    const now = new Date();
    return tasks.filter(task => {
      // Task is blocked
      if (task.status === TaskStatus.BLOCKED) return true;
      
      // Task is overdue (for demo, consider tasks in progress for more than their duration as overdue)
      if (task.status === TaskStatus.IN_PROGRESS && task.endDate && task.endDate < now) {
        return true;
      }
      
      return false;
    });
  };

  // Get team name by ID
  const getTeamName = (teamId: string): string => {
    const team = teams.find(t => t.id === teamId);
    return team ? team.name : 'Unknown Team';
  };

  // Get team color by ID
  const getTeamColor = (teamId: string): string => {
    const team = teams.find(t => t.id === teamId);
    return team ? team.color : '#666666';
  };

  // Calculate task statistics by status
  const getTaskStatistics = () => {
    const stats = {
      [TaskStatus.NOT_STARTED]: 0,
      [TaskStatus.IN_PROGRESS]: 0,
      [TaskStatus.COMPLETED]: 0,
      [TaskStatus.BLOCKED]: 0,
    };

    tasks.forEach(task => {
      stats[task.status]++;
    });

    return stats;
  };

  const completionPercentage = calculateCompletionPercentage();
  const activeTasks = getActiveTasks();
  const blockedOrOverdueTasks = getBlockedOrOverdueTasks();
  const taskStats = getTaskStatistics();

  return (
    <div className="project-overview-dashboard">
      <h2>Project Overview</h2>
      
      {/* Project Completion Section */}
      <div className="completion-section">
        <div className="completion-card">
          <h3>Overall Progress</h3>
          <div className="completion-display">
            <div className="completion-circle">
              <div 
                className="completion-fill" 
                style={{ 
                  background: `conic-gradient(var(--success-color) ${completionPercentage * 3.6}deg, var(--surface-light) 0deg)` 
                }}
              >
                <div className="completion-inner">
                  <span className="completion-percentage">{completionPercentage}%</span>
                  <span className="completion-label">Complete</span>
                </div>
              </div>
            </div>
            <div className="completion-stats">
              <div className="stat-item">
                <span className="stat-value">{taskStats[TaskStatus.COMPLETED]}</span>
                <span className="stat-label">Completed</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{taskStats[TaskStatus.IN_PROGRESS]}</span>
                <span className="stat-label">In Progress</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{taskStats[TaskStatus.NOT_STARTED]}</span>
                <span className="stat-label">Not Started</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{taskStats[TaskStatus.BLOCKED]}</span>
                <span className="stat-label">Blocked</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Tasks Section */}
      <div className="active-tasks-section">
        <h3>Active Tasks</h3>
        {activeTasks.length > 0 ? (
          <div className="tasks-list">
            {activeTasks.map(task => (
              <div key={task.id} className="task-item">
                <div className="task-info">
                  <div className="task-header">
                    <span className="task-name">{task.name}</span>
                    <span 
                      className={`task-status ${task.status}`}
                      style={{ 
                        backgroundColor: task.status === TaskStatus.BLOCKED ? '#f44336' : '#2196F3',
                        color: 'white'
                      }}
                    >
                      {task.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <div className="task-details">
                    <span 
                      className="task-team"
                      style={{ color: getTeamColor(task.teamId) }}
                    >
                      {getTeamName(task.teamId)}
                    </span>
                    <span className="task-duration">{task.duration} days</span>
                    <span className="task-progress">{task.progress}% complete</span>
                  </div>
                </div>
                <div className="task-progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ 
                      width: `${task.progress}%`,
                      backgroundColor: getTeamColor(task.teamId)
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No active tasks at the moment.</p>
          </div>
        )}
      </div>

      {/* Blocked/Overdue Tasks Section */}
      {blockedOrOverdueTasks.length > 0 && (
        <div className="blocked-tasks-section">
          <h3>⚠️ Attention Required</h3>
          <div className="blocked-tasks-list">
            {blockedOrOverdueTasks.map(task => (
              <div key={task.id} className="blocked-task-item">
                <div className="blocked-task-info">
                  <div className="blocked-task-header">
                    <span className="blocked-task-name">{task.name}</span>
                    <span className="blocked-task-badge">
                      {task.status === TaskStatus.BLOCKED ? 'BLOCKED' : 'OVERDUE'}
                    </span>
                  </div>
                  <div className="blocked-task-details">
                    <span 
                      className="blocked-task-team"
                      style={{ color: getTeamColor(task.teamId) }}
                    >
                      {getTeamName(task.teamId)}
                    </span>
                    <span className="blocked-task-duration">{task.duration} days</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectOverviewDashboard;