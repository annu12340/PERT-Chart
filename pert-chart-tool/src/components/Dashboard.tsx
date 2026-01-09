import React from 'react';
import type { Project, TeamMetrics } from '../types';
import ProjectOverviewDashboard from './ProjectOverviewDashboard';
import TeamPerformanceCharts from './TeamPerformanceCharts';
import './Dashboard.css';

interface DashboardProps {
  project: Project;
  teamMetrics: TeamMetrics[];
}

const Dashboard: React.FC<DashboardProps> = ({ project, teamMetrics }) => {
  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Project Dashboard</h1>
        <p>Real-time insights into {project.name} progress and team performance</p>
      </div>
      
      <div className="dashboard-content">
        <ProjectOverviewDashboard project={project} />
        <TeamPerformanceCharts 
          tasks={project.tasks} 
          teams={project.teams} 
          teamMetrics={teamMetrics} 
        />
      </div>
    </div>
  );
};

export default Dashboard;