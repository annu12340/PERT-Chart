import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import type { Task, Team, TeamMetrics } from '../types';
import './TeamPerformanceCharts.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

interface TeamPerformanceChartsProps {
  tasks: Task[];
  teams: Team[];
  teamMetrics: TeamMetrics[];
}

const TeamPerformanceCharts: React.FC<TeamPerformanceChartsProps> = ({
  tasks,
  teams,
}) => {
  // Calculate team completion times for bar chart
  const getTeamCompletionData = () => {
    const teamCompletionTimes = teams.map(team => {
      const teamTasks = tasks.filter(task => task.teamId === team.id);
      const completedTasks = teamTasks.filter(task => task.status === 'completed');
      
      if (completedTasks.length === 0) return 0;
      
      const totalTime = completedTasks.reduce((sum, task) => sum + task.duration, 0);
      return totalTime / completedTasks.length;
    });

    return {
      labels: teams.map(team => team.name),
      datasets: [
        {
          label: 'Average Completion Time (days)',
          data: teamCompletionTimes,
          backgroundColor: teams.map(team => team.color + '80'), // Add transparency
          borderColor: teams.map(team => team.color),
          borderWidth: 2,
        },
      ],
    };
  };

  // Calculate task distribution by team for pie chart
  const getTaskDistributionData = () => {
    const taskCounts = teams.map(team => 
      tasks.filter(task => task.teamId === team.id).length
    );

    return {
      labels: teams.map(team => team.name),
      datasets: [
        {
          label: 'Task Distribution',
          data: taskCounts,
          backgroundColor: teams.map(team => team.color + '80'),
          borderColor: teams.map(team => team.color),
          borderWidth: 2,
        },
      ],
    };
  };

  // Calculate team progress over time for line chart
  const getProgressOverTimeData = () => {
    // For demo purposes, generate sample progress data
    // In a real app, this would come from historical data
    const timeLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Current'];
    
    const datasets = teams.map(team => {
      const teamTasks = tasks.filter(task => task.teamId === team.id);
      const completedCount = teamTasks.filter(task => task.status === 'completed').length;
      
      // Generate sample progress data (in real app, this would be historical)
      const progressData = [
        0,
        Math.floor(completedCount * 0.2),
        Math.floor(completedCount * 0.4),
        Math.floor(completedCount * 0.7),
        completedCount,
      ];

      return {
        label: team.name,
        data: progressData,
        borderColor: team.color,
        backgroundColor: team.color + '20',
        tension: 0.1,
        fill: false,
      };
    });

    return {
      labels: timeLabels,
      datasets,
    };
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Team Average Completion Times',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Days',
        },
      },
    },
  };

  const pieChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right' as const,
      },
      title: {
        display: true,
        text: 'Task Distribution by Team',
      },
    },
  };

  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Team Progress Over Time',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Completed Tasks',
        },
      },
    },
  };

  return (
    <div className="team-performance-charts">
      <h3>Team Performance Analytics</h3>
      
      <div className="charts-grid">
        <div className="chart-container">
          <Bar data={getTeamCompletionData()} options={barChartOptions} />
        </div>
        
        <div className="chart-container">
          <Pie data={getTaskDistributionData()} options={pieChartOptions} />
        </div>
        
        <div className="chart-container chart-wide">
          <Line data={getProgressOverTimeData()} options={lineChartOptions} />
        </div>
      </div>
    </div>
  );
};

export default TeamPerformanceCharts;