// Data validation utilities for PERT Chart Tool

import type { Task, Team, Project } from '../types';
import { TaskStatus } from '../types';

/**
 * Type guard to check if a value is a valid TaskStatus
 */
export function isValidTaskStatus(status: any): status is TaskStatus {
  return Object.values(TaskStatus).includes(status);
}

/**
 * Validates a Task object
 */
export function validateTask(task: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check required fields
  if (!task.id || typeof task.id !== 'string' || task.id.trim() === '') {
    errors.push('Task ID is required and must be a non-empty string');
  }

  if (!task.name || typeof task.name !== 'string' || task.name.trim() === '') {
    errors.push('Task name is required and must be a non-empty string');
  }

  if (typeof task.duration !== 'number' || task.duration <= 0) {
    errors.push('Task duration must be a positive number');
  }

  if (!isValidTaskStatus(task.status)) {
    errors.push(`Task status must be one of: ${Object.values(TaskStatus).join(', ')}`);
  }

  if (!task.teamId || typeof task.teamId !== 'string' || task.teamId.trim() === '') {
    errors.push('Task teamId is required and must be a non-empty string');
  }

  if (!Array.isArray(task.dependencies)) {
    errors.push('Task dependencies must be an array');
  } else {
    // Validate each dependency is a string
    task.dependencies.forEach((dep: any, index: number) => {
      if (typeof dep !== 'string' || dep.trim() === '') {
        errors.push(`Dependency at index ${index} must be a non-empty string`);
      }
    });
  }

  if (typeof task.progress !== 'number' || task.progress < 0 || task.progress > 100) {
    errors.push('Task progress must be a number between 0 and 100');
  }

  // Optional date validation
  if (task.startDate !== undefined && !(task.startDate instanceof Date)) {
    errors.push('Task startDate must be a Date object if provided');
  }

  if (task.endDate !== undefined && !(task.endDate instanceof Date)) {
    errors.push('Task endDate must be a Date object if provided');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validates a Team object
 */
export function validateTeam(team: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!team.id || typeof team.id !== 'string' || team.id.trim() === '') {
    errors.push('Team ID is required and must be a non-empty string');
  }

  if (!team.name || typeof team.name !== 'string' || team.name.trim() === '') {
    errors.push('Team name is required and must be a non-empty string');
  }

  if (!team.color || typeof team.color !== 'string' || team.color.trim() === '') {
    errors.push('Team color is required and must be a non-empty string');
  }

  if (typeof team.members !== 'number' || team.members < 0) {
    errors.push('Team members must be a non-negative number');
  }

  if (typeof team.averageCompletionTime !== 'number' || team.averageCompletionTime < 0) {
    errors.push('Team averageCompletionTime must be a non-negative number');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validates a Project object
 */
export function validateProject(project: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!project.id || typeof project.id !== 'string' || project.id.trim() === '') {
    errors.push('Project ID is required and must be a non-empty string');
  }

  if (!project.name || typeof project.name !== 'string' || project.name.trim() === '') {
    errors.push('Project name is required and must be a non-empty string');
  }

  if (!Array.isArray(project.tasks)) {
    errors.push('Project tasks must be an array');
  } else {
    // Validate each task
    project.tasks.forEach((task: any, index: number) => {
      const taskValidation = validateTask(task);
      if (!taskValidation.isValid) {
        errors.push(`Task at index ${index}: ${taskValidation.errors.join(', ')}`);
      }
    });
  }

  if (!Array.isArray(project.teams)) {
    errors.push('Project teams must be an array');
  } else {
    // Validate each team
    project.teams.forEach((team: any, index: number) => {
      const teamValidation = validateTeam(team);
      if (!teamValidation.isValid) {
        errors.push(`Team at index ${index}: ${teamValidation.errors.join(', ')}`);
      }
    });
  }

  if (!(project.createdAt instanceof Date)) {
    errors.push('Project createdAt must be a Date object');
  }

  if (!(project.updatedAt instanceof Date)) {
    errors.push('Project updatedAt must be a Date object');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Creates a new Task with default values
 */
export function createTask(
  id: string,
  name: string,
  duration: number,
  teamId: string,
  dependencies: string[] = []
): Task {
  return {
    id: id.trim(),
    name: name.trim(),
    duration,
    status: TaskStatus.NOT_STARTED,
    teamId: teamId.trim(),
    dependencies,
    progress: 0
  };
}

/**
 * Creates a new Team with default values
 */
export function createTeam(
  id: string,
  name: string,
  color: string,
  members: number = 1
): Team {
  return {
    id: id.trim(),
    name: name.trim(),
    color: color.trim(),
    members,
    averageCompletionTime: 0
  };
}

/**
 * Creates a new Project with default values
 */
export function createProject(
  id: string,
  name: string,
  tasks: Task[] = [],
  teams: Team[] = []
): Project {
  const now = new Date();
  return {
    id: id.trim(),
    name: name.trim(),
    tasks,
    teams,
    createdAt: now,
    updatedAt: now
  };
}

/**
 * Checks if a task exceeds its expected duration threshold
 */
export function isTaskOverdue(task: Task, thresholdPercentage: number = 20): boolean {
  // If no expected duration is set, use the original duration as expected
  const expectedDuration = task.expectedDuration || task.duration;
  
  // Calculate threshold duration (expected + threshold percentage)
  const thresholdDuration = expectedDuration * (1 + thresholdPercentage / 100);
  
  // For completed tasks, check if actual duration exceeded threshold
  if (task.status === TaskStatus.COMPLETED) {
    return task.duration > thresholdDuration;
  }
  
  // For in-progress tasks, check if current duration exceeds threshold
  if (task.status === TaskStatus.IN_PROGRESS && task.actualStartDate) {
    const currentDate = new Date();
    const daysSinceStart = Math.ceil((currentDate.getTime() - task.actualStartDate.getTime()) / (1000 * 60 * 60 * 24));
    return daysSinceStart > thresholdDuration;
  }
  
  // For tasks with end dates, check if they're past due
  if (task.endDate && task.status !== TaskStatus.COMPLETED) {
    const currentDate = new Date();
    return currentDate > task.endDate;
  }
  
  return false;
}

/**
 * Gets all overdue tasks from a project
 */
export function getOverdueTasks(tasks: Task[], thresholdPercentage: number = 20): Task[] {
  return tasks.filter(task => isTaskOverdue(task, thresholdPercentage));
}

/**
 * Calculates bottleneck risk for a task based on duration and dependencies
 */
export function calculateBottleneckRisk(task: Task, allTasks: Task[], thresholdPercentage: number = 20): 'low' | 'medium' | 'high' {
  const isOverdue = isTaskOverdue(task, thresholdPercentage);
  const dependentTasks = allTasks.filter(t => t.dependencies.includes(task.id));
  const dependentCount = dependentTasks.length;
  
  // High risk: overdue task with many dependents
  if (isOverdue && dependentCount >= 3) {
    return 'high';
  }
  
  // Medium risk: overdue task with some dependents, or non-overdue with many dependents
  if ((isOverdue && dependentCount >= 1) || (!isOverdue && dependentCount >= 5)) {
    return 'medium';
  }
  
  // Low risk: everything else
  return 'low';
}

/**
 * Gets tasks that are potential bottlenecks
 */
export function getBottleneckTasks(tasks: Task[], thresholdPercentage: number = 20): Task[] {
  return tasks.filter(task => {
    const risk = calculateBottleneckRisk(task, tasks, thresholdPercentage);
    return risk === 'high' || risk === 'medium';
  });
}