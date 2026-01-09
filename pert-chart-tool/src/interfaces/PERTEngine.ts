import type { Task, CriticalPath, ValidationResult, Timeline, NodePosition } from '../types';

export interface PERTEngine {
  calculateCriticalPath(tasks: Task[]): CriticalPath;
  validateDependencies(tasks: Task[]): ValidationResult;
  calculateProjectTimeline(tasks: Task[]): Timeline;
  getTaskPositions(tasks: Task[]): NodePosition[];
}

export interface ChartRenderer {
  renderChart(tasks: Task[], teams: any[]): void;
  updateTaskStatus(taskId: string, status: any): void;
  highlightCriticalPath(path: CriticalPath): void;
  setZoomLevel(level: number): void;
  centerOnTask(taskId: string): void;
}

export interface InteractionHandler {
  onTaskClick(taskId: string): void;
  onTaskHover(taskId: string): void;
  onDependencyClick(fromId: string, toId: string): void;
}