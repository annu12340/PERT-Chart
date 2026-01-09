// Dependency validation utilities for PERT Chart Tool

import type { Task, ValidationResult } from '../types';

/**
 * Validates that all task dependencies exist in the task list
 */
export function validateTaskDependencies(tasks: Task[]): ValidationResult {
  const errors: string[] = [];
  const taskIds = new Set(tasks.map(task => task.id));

  for (const task of tasks) {
    for (const dependencyId of task.dependencies) {
      if (!taskIds.has(dependencyId)) {
        errors.push(`Task "${task.name}" (${task.id}) has invalid dependency: ${dependencyId} does not exist`);
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validates that all tasks are assigned to existing teams
 */
export function validateTeamAssignments(tasks: Task[], teamIds: string[]): ValidationResult {
  const errors: string[] = [];
  const validTeamIds = new Set(teamIds);

  for (const task of tasks) {
    if (!validTeamIds.has(task.teamId)) {
      errors.push(`Task "${task.name}" (${task.id}) is assigned to non-existent team: ${task.teamId}`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Detects circular dependencies in the task dependency graph
 * Uses depth-first search with cycle detection
 */
export function detectCircularDependencies(tasks: Task[]): ValidationResult {
  const errors: string[] = [];
  const taskMap = new Map<string, Task>();
  
  // Create a map for quick task lookup
  for (const task of tasks) {
    taskMap.set(task.id, task);
  }

  // Track visited nodes and current path for cycle detection
  const visited = new Set<string>();
  const recursionStack = new Set<string>();
  const currentPath: string[] = [];

  function dfs(taskId: string): boolean {
    if (recursionStack.has(taskId)) {
      // Found a cycle - trace back to find the cycle
      const cycleStart = currentPath.indexOf(taskId);
      const cycle = currentPath.slice(cycleStart).concat(taskId);
      const cycleNames = cycle.map(id => {
        const task = taskMap.get(id);
        return task ? `"${task.name}" (${id})` : id;
      });
      errors.push(`Circular dependency detected: ${cycleNames.join(' -> ')}`);
      return true;
    }

    if (visited.has(taskId)) {
      return false; // Already processed this node
    }

    const task = taskMap.get(taskId);
    if (!task) {
      return false; // Task doesn't exist (will be caught by other validation)
    }

    visited.add(taskId);
    recursionStack.add(taskId);
    currentPath.push(taskId);

    // Visit all dependencies
    for (const dependencyId of task.dependencies) {
      if (dfs(dependencyId)) {
        return true; // Cycle found in subtree
      }
    }

    recursionStack.delete(taskId);
    currentPath.pop();
    return false;
  }

  // Check each task as a potential starting point
  for (const task of tasks) {
    if (!visited.has(task.id)) {
      dfs(task.id);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Performs topological sort on tasks based on dependencies
 * Returns null if circular dependencies are detected
 */
export function topologicalSort(tasks: Task[]): string[] | null {
  const taskMap = new Map<string, Task>();
  const inDegree = new Map<string, number>();
  const adjList = new Map<string, string[]>();

  // Initialize data structures
  for (const task of tasks) {
    taskMap.set(task.id, task);
    inDegree.set(task.id, 0);
    adjList.set(task.id, []);
  }

  // Build adjacency list and calculate in-degrees
  for (const task of tasks) {
    for (const dependencyId of task.dependencies) {
      if (taskMap.has(dependencyId)) {
        // dependencyId -> task.id (dependency points to dependent)
        adjList.get(dependencyId)?.push(task.id);
        inDegree.set(task.id, (inDegree.get(task.id) || 0) + 1);
      }
    }
  }

  // Kahn's algorithm for topological sorting
  const queue: string[] = [];
  const result: string[] = [];

  // Find all nodes with no incoming edges
  for (const [taskId, degree] of inDegree) {
    if (degree === 0) {
      queue.push(taskId);
    }
  }

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    result.push(currentId);

    // Remove edges from current node
    const neighbors = adjList.get(currentId) || [];
    for (const neighborId of neighbors) {
      const newDegree = (inDegree.get(neighborId) || 0) - 1;
      inDegree.set(neighborId, newDegree);
      
      if (newDegree === 0) {
        queue.push(neighborId);
      }
    }
  }

  // If result doesn't contain all tasks, there's a cycle
  return result.length === tasks.length ? result : null;
}

/**
 * Comprehensive dependency validation that combines all checks
 */
export function validateDependencyGraph(tasks: Task[], teamIds: string[]): ValidationResult {
  const errors: string[] = [];

  // Check task dependencies exist
  const taskDepValidation = validateTaskDependencies(tasks);
  errors.push(...taskDepValidation.errors);

  // Check team assignments are valid
  const teamValidation = validateTeamAssignments(tasks, teamIds);
  errors.push(...teamValidation.errors);

  // Check for circular dependencies
  const circularValidation = detectCircularDependencies(tasks);
  errors.push(...circularValidation.errors);

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Gets the dependency level (depth) of each task in the dependency graph
 * Tasks with no dependencies have level 0
 */
export function calculateTaskLevels(tasks: Task[]): Map<string, number> {
  const levels = new Map<string, number>();
  const taskMap = new Map<string, Task>();
  
  for (const task of tasks) {
    taskMap.set(task.id, task);
  }

  function calculateLevel(taskId: string, visited = new Set<string>()): number {
    if (levels.has(taskId)) {
      return levels.get(taskId)!;
    }

    if (visited.has(taskId)) {
      // Circular dependency - return high level to avoid infinite recursion
      return 999;
    }

    const task = taskMap.get(taskId);
    if (!task || task.dependencies.length === 0) {
      levels.set(taskId, 0);
      return 0;
    }

    visited.add(taskId);
    let maxDepLevel = -1;
    
    for (const depId of task.dependencies) {
      const depLevel = calculateLevel(depId, visited);
      maxDepLevel = Math.max(maxDepLevel, depLevel);
    }

    visited.delete(taskId);
    const level = maxDepLevel + 1;
    levels.set(taskId, level);
    return level;
  }

  // Calculate levels for all tasks
  for (const task of tasks) {
    calculateLevel(task.id);
  }

  return levels;
}