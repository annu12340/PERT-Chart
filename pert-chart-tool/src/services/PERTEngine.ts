// PERT Engine implementation for critical path calculation and task scheduling

import type { Task, CriticalPath, ValidationResult, Timeline, NodePosition } from '../types';
import type { PERTEngine } from '../interfaces/PERTEngine';
import { validateDependencyGraph, topologicalSort as utilTopologicalSort } from '../utils/dependencyValidation';

export class PERTEngineImpl implements PERTEngine {
  
  /**
   * Performs topological sorting on tasks with enhanced position calculation
   * Returns sorted task IDs with their hierarchical levels and positions
   */
  public topologicalSortWithPositions(tasks: Task[]): { sortedIds: string[], levels: Map<string, number>, positions: NodePosition[] } {
    // First validate the dependency graph
    const teamIds = [...new Set(tasks.map(t => t.teamId))];
    const validation = validateDependencyGraph(tasks, teamIds);
    
    if (!validation.isValid) {
      throw new Error(`Invalid dependency graph: ${validation.errors.join(', ')}`);
    }

    // Use existing topological sort utility
    const sortedIds = utilTopologicalSort(tasks);
    
    if (!sortedIds) {
      throw new Error('Cannot perform topological sort: circular dependencies detected');
    }

    // Calculate task levels (depth in dependency hierarchy)
    const levels = this.calculateTaskLevels(tasks);
    
    // Calculate positions for visualization
    const positions = this.calculateNodePositions(tasks, levels);

    return { sortedIds, levels, positions };
  }

  /**
   * Calculates the hierarchical level of each task based on dependencies
   * Level 0 = no dependencies, Level N = max dependency level + 1
   */
  private calculateTaskLevels(tasks: Task[]): Map<string, number> {
    const levels = new Map<string, number>();
    const taskMap = new Map<string, Task>();
    
    // Create task lookup map
    for (const task of tasks) {
      taskMap.set(task.id, task);
    }

    // Recursive function to calculate task level
    const calculateLevel = (taskId: string, visited = new Set<string>()): number => {
      // Return cached level if already calculated
      if (levels.has(taskId)) {
        return levels.get(taskId)!;
      }

      // Detect cycles (should not happen after validation, but safety check)
      if (visited.has(taskId)) {
        throw new Error(`Circular dependency detected involving task ${taskId}`);
      }

      const task = taskMap.get(taskId);
      if (!task) {
        throw new Error(`Task ${taskId} not found`);
      }

      // Tasks with no dependencies are at level 0
      if (task.dependencies.length === 0) {
        levels.set(taskId, 0);
        return 0;
      }

      // Calculate level based on maximum dependency level
      visited.add(taskId);
      let maxDependencyLevel = -1;
      
      for (const depId of task.dependencies) {
        const depLevel = calculateLevel(depId, visited);
        maxDependencyLevel = Math.max(maxDependencyLevel, depLevel);
      }

      visited.delete(taskId);
      const level = maxDependencyLevel + 1;
      levels.set(taskId, level);
      return level;
    };

    // Calculate levels for all tasks
    for (const task of tasks) {
      calculateLevel(task.id);
    }

    return levels;
  }

  /**
   * Calculates node positions for visualization layout
   * Handles disconnected tasks and optimizes for minimal edge crossings
   */
  private calculateNodePositions(tasks: Task[], levels: Map<string, number>): NodePosition[] {
    const positions: NodePosition[] = [];
    
    // Group tasks by level
    const tasksByLevel = new Map<number, string[]>();
    const maxLevel = Math.max(...Array.from(levels.values()));
    
    for (const [taskId, level] of levels) {
      if (!tasksByLevel.has(level)) {
        tasksByLevel.set(level, []);
      }
      tasksByLevel.get(level)!.push(taskId);
    }

    // Calculate positions with proper spacing
    const LEVEL_SPACING = 200; // Horizontal spacing between levels
    const NODE_SPACING = 100;  // Vertical spacing between nodes in same level
    
    for (let level = 0; level <= maxLevel; level++) {
      const tasksAtLevel = tasksByLevel.get(level) || [];
      const x = level * LEVEL_SPACING;
      
      // Center tasks vertically within their level
      const startY = -(tasksAtLevel.length - 1) * NODE_SPACING / 2;
      
      tasksAtLevel.forEach((taskId, index) => {
        const y = startY + (index * NODE_SPACING);
        positions.push({
          taskId,
          x,
          y,
          level
        });
      });
    }

    // Handle disconnected tasks (tasks with no dependencies and no dependents)
    const connectedTasks = new Set<string>();
    for (const task of tasks) {
      connectedTasks.add(task.id);
      task.dependencies.forEach(dep => connectedTasks.add(dep));
    }

    // Find truly disconnected tasks (isolated nodes)
    const disconnectedTasks = tasks.filter(task => {
      const hasNoDependencies = task.dependencies.length === 0;
      const hasNoDependents = !tasks.some(t => t.dependencies.includes(task.id));
      return hasNoDependencies && hasNoDependents && tasks.length > 1;
    });

    // Position disconnected tasks separately
    if (disconnectedTasks.length > 0) {
      const disconnectedX = (maxLevel + 2) * LEVEL_SPACING;
      disconnectedTasks.forEach((task, index) => {
        const existingPos = positions.find(p => p.taskId === task.id);
        if (existingPos) {
          existingPos.x = disconnectedX;
          existingPos.y = index * NODE_SPACING;
        }
      });
    }

    return positions;
  }

  /**
   * Implementation of PERTEngine interface methods
   */
  
  calculateCriticalPath(tasks: Task[]): CriticalPath {
    if (tasks.length === 0) {
      throw new Error('Cannot calculate critical path: no tasks provided');
    }

    // First validate and get topological order
    const { sortedIds } = this.topologicalSortWithPositions(tasks);
    const taskMap = new Map<string, Task>();
    
    for (const task of tasks) {
      taskMap.set(task.id, task);
    }

    // Calculate earliest start times (forward pass)
    const earliestStart = new Map<string, number>();
    const earliestFinish = new Map<string, number>();
    
    for (const taskId of sortedIds) {
      const task = taskMap.get(taskId)!;
      let maxDependencyFinish = 0;
      
      // Find the latest finish time of all dependencies
      for (const depId of task.dependencies) {
        const depFinish = earliestFinish.get(depId) || 0;
        maxDependencyFinish = Math.max(maxDependencyFinish, depFinish);
      }
      
      earliestStart.set(taskId, maxDependencyFinish);
      earliestFinish.set(taskId, maxDependencyFinish + task.duration);
    }

    // Find project end time (maximum finish time)
    const projectEndTime = Math.max(...Array.from(earliestFinish.values()));
    
    // Calculate latest start times (backward pass)
    const latestStart = new Map<string, number>();
    const latestFinish = new Map<string, number>();
    
    // Initialize latest times for tasks with no successors
    for (const taskId of sortedIds) {
      const task = taskMap.get(taskId)!;
      const hasSuccessors = tasks.some(t => t.dependencies.includes(taskId));
      
      if (!hasSuccessors) {
        latestFinish.set(taskId, projectEndTime);
        latestStart.set(taskId, projectEndTime - task.duration);
      }
    }
    
    // Work backwards through the sorted tasks
    for (let i = sortedIds.length - 1; i >= 0; i--) {
      const taskId = sortedIds[i];
      const task = taskMap.get(taskId)!;
      
      if (!latestFinish.has(taskId)) {
        // Find minimum latest start time of all successors
        let minSuccessorStart = projectEndTime;
        
        for (const otherTask of tasks) {
          if (otherTask.dependencies.includes(taskId)) {
            const successorStart = latestStart.get(otherTask.id) || projectEndTime;
            minSuccessorStart = Math.min(minSuccessorStart, successorStart);
          }
        }
        
        latestFinish.set(taskId, minSuccessorStart);
        latestStart.set(taskId, minSuccessorStart - task.duration);
      }
    }

    // Identify critical path tasks (where earliest = latest times)
    const criticalTaskIds: string[] = [];
    
    for (const taskId of sortedIds) {
      const earlyStart = earliestStart.get(taskId) || 0;
      const lateStart = latestStart.get(taskId) || 0;
      
      // Task is critical if it has zero slack (early start = late start)
      if (Math.abs(earlyStart - lateStart) < 0.001) { // Use small epsilon for floating point comparison
        criticalTaskIds.push(taskId);
      }
    }

    // Calculate project timeline
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + projectEndTime * 24 * 60 * 60 * 1000); // Convert days to milliseconds

    return {
      taskIds: criticalTaskIds,
      totalDuration: projectEndTime,
      startDate,
      endDate
    };
  }

  validateDependencies(tasks: Task[]): ValidationResult {
    const teamIds = [...new Set(tasks.map(t => t.teamId))];
    return validateDependencyGraph(tasks, teamIds);
  }

  calculateProjectTimeline(tasks: Task[]): Timeline {
    if (tasks.length === 0) {
      const now = new Date();
      return {
        startDate: now,
        endDate: now,
        totalDuration: 0
      };
    }

    const criticalPath = this.calculateCriticalPath(tasks);
    
    return {
      startDate: criticalPath.startDate,
      endDate: criticalPath.endDate,
      totalDuration: criticalPath.totalDuration
    };
  }

  getTaskPositions(tasks: Task[]): NodePosition[] {
    const { positions } = this.topologicalSortWithPositions(tasks);
    return positions;
  }
}

// Export a singleton instance
export const pertEngine = new PERTEngineImpl();