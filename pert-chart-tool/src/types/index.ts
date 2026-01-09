// Core data types for the PERT Chart Tool

export const TaskStatus = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  BLOCKED: 'blocked'
} as const;

export type TaskStatus = typeof TaskStatus[keyof typeof TaskStatus];

export interface Task {
  id: string;
  name: string;
  duration: number; // in days
  status: TaskStatus;
  teamId: string;
  dependencies: string[]; // task IDs
  startDate?: Date;
  endDate?: Date;
  progress: number; // 0-100
  expectedDuration?: number; // expected duration in days for threshold comparison
  actualStartDate?: Date; // when task actually started
}

export interface Team {
  id: string;
  name: string;
  color: string;
  members: number;
  averageCompletionTime: number;
}

export interface Project {
  id: string;
  name: string;
  tasks: Task[];
  teams: Team[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CriticalPath {
  taskIds: string[];
  totalDuration: number;
  startDate: Date;
  endDate: Date;
}

export interface NodePosition {
  taskId: string;
  x: number;
  y: number;
  level: number; // topological sort level
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface Timeline {
  startDate: Date;
  endDate: Date;
  totalDuration: number;
}

export interface TeamMetrics {
  teamId: string;
  completedTasks: number;
  inProgressTasks: number;
  averageCompletionTime: number;
  onCriticalPath: boolean;
  bottleneckRisk: 'low' | 'medium' | 'high';
}

export interface ChartSettings {
  zoomLevel: number;
  showTeamColors: boolean;
  showDurations: boolean;
  highlightCriticalPath: boolean;
  layoutDirection: 'horizontal' | 'vertical';
  highlightOverdueTasks: boolean;
  durationThresholdPercentage: number; // percentage over expected duration to highlight (default 20%)
}

export interface AppState {
  currentProject: Project | null;
  selectedTask: string | null;
  viewMode: 'chart' | 'dashboard';
  chartSettings: ChartSettings;
  teamPerformance: TeamMetrics[];
  criticalPath: CriticalPath | null;
}

// Re-export validation utilities
export * from '../utils/validation';
export * from '../utils/dependencyValidation';