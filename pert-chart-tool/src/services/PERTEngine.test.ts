// Tests for PERT Engine topological sorting functionality

import { describe, it, expect } from 'vitest';
import { PERTEngineImpl } from './PERTEngine';
import type { Task } from '../types';
import { TaskStatus } from '../types';

describe('PERTEngine - Topological Sorting', () => {
  const engine = new PERTEngineImpl();

  const createTestTask = (id: string, name: string, duration: number, dependencies: string[] = []): Task => ({
    id,
    name,
    duration,
    status: TaskStatus.NOT_STARTED,
    teamId: 'team1',
    dependencies,
    progress: 0
  });

  it('should handle tasks with no dependencies', () => {
    const tasks = [
      createTestTask('A', 'Task A', 5),
      createTestTask('B', 'Task B', 3),
      createTestTask('C', 'Task C', 2)
    ];

    const result = engine.topologicalSortWithPositions(tasks);
    
    expect(result.sortedIds).toHaveLength(3);
    expect(result.sortedIds).toContain('A');
    expect(result.sortedIds).toContain('B');
    expect(result.sortedIds).toContain('C');
    
    // All tasks should be at level 0
    expect(result.levels.get('A')).toBe(0);
    expect(result.levels.get('B')).toBe(0);
    expect(result.levels.get('C')).toBe(0);
  });

  it('should correctly sort tasks with linear dependencies', () => {
    const tasks = [
      createTestTask('A', 'Task A', 5),
      createTestTask('B', 'Task B', 3, ['A']),
      createTestTask('C', 'Task C', 2, ['B'])
    ];

    const result = engine.topologicalSortWithPositions(tasks);
    
    expect(result.sortedIds).toEqual(['A', 'B', 'C']);
    expect(result.levels.get('A')).toBe(0);
    expect(result.levels.get('B')).toBe(1);
    expect(result.levels.get('C')).toBe(2);
  });

  it('should handle complex dependency graphs', () => {
    const tasks = [
      createTestTask('A', 'Task A', 5),
      createTestTask('B', 'Task B', 3),
      createTestTask('C', 'Task C', 2, ['A', 'B']),
      createTestTask('D', 'Task D', 4, ['A']),
      createTestTask('E', 'Task E', 1, ['C', 'D'])
    ];

    const result = engine.topologicalSortWithPositions(tasks);
    
    // A and B should come before C, D, E
    const aIndex = result.sortedIds.indexOf('A');
    const bIndex = result.sortedIds.indexOf('B');
    const cIndex = result.sortedIds.indexOf('C');
    const dIndex = result.sortedIds.indexOf('D');
    const eIndex = result.sortedIds.indexOf('E');
    
    expect(aIndex).toBeLessThan(cIndex);
    expect(aIndex).toBeLessThan(dIndex);
    expect(bIndex).toBeLessThan(cIndex);
    expect(cIndex).toBeLessThan(eIndex);
    expect(dIndex).toBeLessThan(eIndex);
    
    // Check levels
    expect(result.levels.get('A')).toBe(0);
    expect(result.levels.get('B')).toBe(0);
    expect(result.levels.get('C')).toBe(1);
    expect(result.levels.get('D')).toBe(1);
    expect(result.levels.get('E')).toBe(2);
  });

  it('should throw error for circular dependencies', () => {
    const tasks = [
      createTestTask('A', 'Task A', 5, ['B']),
      createTestTask('B', 'Task B', 3, ['A'])
    ];

    expect(() => {
      engine.topologicalSortWithPositions(tasks);
    }).toThrow('Invalid dependency graph');
  });

  it('should generate valid node positions', () => {
    const tasks = [
      createTestTask('A', 'Task A', 5),
      createTestTask('B', 'Task B', 3, ['A']),
      createTestTask('C', 'Task C', 2, ['A'])
    ];

    const result = engine.topologicalSortWithPositions(tasks);
    
    expect(result.positions).toHaveLength(3);
    
    // Check that positions have required properties
    result.positions.forEach(pos => {
      expect(pos).toHaveProperty('taskId');
      expect(pos).toHaveProperty('x');
      expect(pos).toHaveProperty('y');
      expect(pos).toHaveProperty('level');
      expect(typeof pos.x).toBe('number');
      expect(typeof pos.y).toBe('number');
      expect(typeof pos.level).toBe('number');
    });
    
    // Task A should be at level 0, B and C at level 1
    const posA = result.positions.find(p => p.taskId === 'A');
    const posB = result.positions.find(p => p.taskId === 'B');
    const posC = result.positions.find(p => p.taskId === 'C');
    
    expect(posA?.level).toBe(0);
    expect(posB?.level).toBe(1);
    expect(posC?.level).toBe(1);
    
    // B and C should be at same x position (same level)
    expect(posB?.x).toBe(posC?.x);
    // A should be at different x position
    expect(posA?.x).not.toBe(posB?.x);
  });
});

describe('PERTEngine - Critical Path Calculation', () => {
  const engine = new PERTEngineImpl();

  const createTestTask = (id: string, name: string, duration: number, dependencies: string[] = []): Task => ({
    id,
    name,
    duration,
    status: TaskStatus.NOT_STARTED,
    teamId: 'team1',
    dependencies,
    progress: 0
  });

  it('should calculate critical path for linear sequence', () => {
    const tasks = [
      createTestTask('A', 'Task A', 5),
      createTestTask('B', 'Task B', 3, ['A']),
      createTestTask('C', 'Task C', 2, ['B'])
    ];

    const criticalPath = engine.calculateCriticalPath(tasks);
    
    expect(criticalPath.taskIds).toEqual(['A', 'B', 'C']);
    expect(criticalPath.totalDuration).toBe(10); // 5 + 3 + 2
    expect(criticalPath.startDate).toBeInstanceOf(Date);
    expect(criticalPath.endDate).toBeInstanceOf(Date);
  });

  it('should identify correct critical path in complex graph', () => {
    const tasks = [
      createTestTask('A', 'Task A', 5),
      createTestTask('B', 'Task B', 2),
      createTestTask('C', 'Task C', 4, ['A']),
      createTestTask('D', 'Task D', 3, ['B']),
      createTestTask('E', 'Task E', 1, ['C', 'D'])
    ];

    const criticalPath = engine.calculateCriticalPath(tasks);
    
    // Critical path should be A -> C -> E (5 + 4 + 1 = 10)
    // Alternative path B -> D -> E (2 + 3 + 1 = 6) is shorter
    expect(criticalPath.taskIds).toContain('A');
    expect(criticalPath.taskIds).toContain('C');
    expect(criticalPath.taskIds).toContain('E');
    expect(criticalPath.totalDuration).toBe(10);
  });

  it('should handle single task', () => {
    const tasks = [createTestTask('A', 'Task A', 5)];

    const criticalPath = engine.calculateCriticalPath(tasks);
    
    expect(criticalPath.taskIds).toEqual(['A']);
    expect(criticalPath.totalDuration).toBe(5);
  });

  it('should handle parallel tasks with no dependencies', () => {
    const tasks = [
      createTestTask('A', 'Task A', 5),
      createTestTask('B', 'Task B', 3),
      createTestTask('C', 'Task C', 7)
    ];

    const criticalPath = engine.calculateCriticalPath(tasks);
    
    // Only the longest task (C) is critical since it determines project end date
    // Tasks A and B have slack time and are not critical
    expect(criticalPath.taskIds).toContain('C');
    expect(criticalPath.totalDuration).toBe(7);
  });

  it('should throw error for empty task list', () => {
    expect(() => {
      engine.calculateCriticalPath([]);
    }).toThrow('Cannot calculate critical path: no tasks provided');
  });
});

describe('PERTEngine - Project Timeline', () => {
  const engine = new PERTEngineImpl();

  const createTestTask = (id: string, name: string, duration: number, dependencies: string[] = []): Task => ({
    id,
    name,
    duration,
    status: TaskStatus.NOT_STARTED,
    teamId: 'team1',
    dependencies,
    progress: 0
  });

  it('should calculate project timeline', () => {
    const tasks = [
      createTestTask('A', 'Task A', 5),
      createTestTask('B', 'Task B', 3, ['A'])
    ];

    const timeline = engine.calculateProjectTimeline(tasks);
    
    expect(timeline.totalDuration).toBe(8);
    expect(timeline.startDate).toBeInstanceOf(Date);
    expect(timeline.endDate).toBeInstanceOf(Date);
    expect(timeline.endDate.getTime()).toBeGreaterThan(timeline.startDate.getTime());
  });

  it('should handle empty project', () => {
    const timeline = engine.calculateProjectTimeline([]);
    
    expect(timeline.totalDuration).toBe(0);
    expect(timeline.startDate).toBeInstanceOf(Date);
    expect(timeline.endDate).toBeInstanceOf(Date);
    expect(timeline.endDate.getTime()).toBe(timeline.startDate.getTime());
  });
});