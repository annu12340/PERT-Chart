// Data Export Utilities for PERT Chart Tool
// Helps users understand and export project data

import type { Project, Task, Team } from '../types';

export class DataExportService {
  
  /**
   * Export project data as JSON
   */
  static exportProjectAsJSON(project: Project): string {
    return JSON.stringify(project, null, 2);
  }

  /**
   * Export project data as CSV (tasks only)
   */
  static exportTasksAsCSV(tasks: Task[], teams: Team[]): string {
    const teamMap = new Map(teams.map(team => [team.id, team.name]));
    
    const headers = [
      'Task ID',
      'Task Name', 
      'Duration (days)',
      'Status',
      'Team',
      'Progress (%)',
      'Dependencies',
      'Start Date',
      'End Date'
    ];
    
    const rows = tasks.map(task => [
      task.id,
      `"${task.name}"`, // Quote to handle commas in names
      task.duration.toString(),
      task.status,
      teamMap.get(task.teamId) || 'Unknown',
      task.progress.toString(),
      `"${task.dependencies.join(', ')}"`,
      task.startDate?.toISOString().split('T')[0] || '',
      task.endDate?.toISOString().split('T')[0] || ''
    ]);
    
    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  }

  /**
   * Generate project summary report
   */
  static generateProjectSummary(project: Project): string {
    const totalTasks = project.tasks.length;
    const completedTasks = project.tasks.filter(t => t.status === 'completed').length;
    const inProgressTasks = project.tasks.filter(t => t.status === 'in_progress').length;
    const notStartedTasks = project.tasks.filter(t => t.status === 'not_started').length;
    const blockedTasks = project.tasks.filter(t => t.status === 'blocked').length;
    
    const totalDuration = project.tasks.reduce((sum, task) => sum + task.duration, 0);
    const avgProgress = project.tasks.reduce((sum, task) => sum + task.progress, 0) / totalTasks;
    
    const teamTaskCounts = project.teams.map(team => ({
      name: team.name,
      taskCount: project.tasks.filter(t => t.teamId === team.id).length,
      completedCount: project.tasks.filter(t => t.teamId === team.id && t.status === 'completed').length
    }));

    return `
PROJECT SUMMARY: ${project.name}
=====================================

Overview:
- Total Tasks: ${totalTasks}
- Completed: ${completedTasks} (${((completedTasks / totalTasks) * 100).toFixed(1)}%)
- In Progress: ${inProgressTasks} (${((inProgressTasks / totalTasks) * 100).toFixed(1)}%)
- Not Started: ${notStartedTasks} (${((notStartedTasks / totalTasks) * 100).toFixed(1)}%)
- Blocked: ${blockedTasks} (${((blockedTasks / totalTasks) * 100).toFixed(1)}%)

Project Metrics:
- Total Estimated Duration: ${totalDuration} days
- Average Progress: ${avgProgress.toFixed(1)}%
- Number of Teams: ${project.teams.length}

Team Breakdown:
${teamTaskCounts.map(team => 
  `- ${team.name}: ${team.taskCount} tasks (${team.completedCount} completed)`
).join('\n')}

Created: ${project.createdAt.toLocaleDateString()}
Last Updated: ${project.updatedAt.toLocaleDateString()}
    `.trim();
  }

  /**
   * Download data as file
   */
  static downloadAsFile(content: string, filename: string, mimeType: string = 'text/plain'): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  }

  /**
   * Copy data to clipboard
   */
  static async copyToClipboard(content: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(content);
      return true;
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      return false;
    }
  }
}

export default DataExportService;