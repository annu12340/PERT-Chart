// Application configuration

export const APP_CONFIG = {
  // Chart configuration
  chart: {
    defaultZoom: 1,
    minZoom: 0.1,
    maxZoom: 3,
    nodeMinSize: 60,
    nodeMaxSize: 120,
    edgeWidth: 2,
    criticalPathWidth: 4,
  },
  
  // Color themes
  colors: {
    teams: [
      '#3B82F6', // Blue
      '#10B981', // Green  
      '#F59E0B', // Yellow
      '#EF4444', // Red
      '#8B5CF6', // Purple
      '#06B6D4', // Cyan
      '#F97316', // Orange
      '#84CC16', // Lime
    ],
    status: {
      not_started: '#9CA3AF',
      in_progress: '#3B82F6', 
      completed: '#10B981',
      blocked: '#EF4444',
    },
    criticalPath: '#DC2626',
  },
  
  // Performance settings
  performance: {
    maxTasks: 1000,
    renderBatchSize: 100,
    animationDuration: 300,
  },
  
  // Storage settings
  storage: {
    keyPrefix: 'pert_chart_',
    autoSaveInterval: 5000, // 5 seconds
  },
} as const;