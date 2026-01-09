// Centralized color theme for consistent styling across the application

import type { TaskStatus } from '../types';

// Status Colors
export const STATUS_COLORS = {
  not_started: '#e0e0e0',
  in_progress: '#4CAF50', 
  completed: '#2196F3',
  blocked: '#FF9800',
} as const;

// Status Text Colors (for contrast)
export const STATUS_TEXT_COLORS = {
  not_started: '#333333',
  in_progress: '#ffffff',
  completed: '#ffffff', 
  blocked: '#ffffff',
} as const;

// Critical Path Colors
export const CRITICAL_PATH_COLORS = {
  node: '#ff6666',
  nodeBorder: '#ff4444',
  edge: '#ff4444',
  text: '#ffffff',
} as const;

// Default Team Colors (used when teams don't have custom colors)
export const DEFAULT_TEAM_COLORS = [
  '#4CAF50', // Green
  '#2196F3', // Blue
  '#FF9800', // Orange
  '#9C27B0', // Purple
  '#F44336', // Red
  '#00BCD4', // Cyan
  '#795548', // Brown
  '#607D8B', // Blue Grey
  '#E91E63', // Pink
  '#3F51B5', // Indigo
] as const;

// UI Theme Colors
export const UI_COLORS = {
  primary: '#4CAF50',
  secondary: '#2196F3',
  accent: '#FF9800',
  background: '#ffffff',
  surface: '#f8f9fa',
  border: '#e0e0e0',
  text: {
    primary: '#333333',
    secondary: '#666666',
    disabled: '#999999',
  },
  hover: '#f5f5f5',
  focus: '#e3f2fd',
} as const;

// Chart Colors
export const CHART_COLORS = {
  node: {
    default: '#666666',
    border: '#333333',
    text: '#ffffff',
  },
  edge: {
    default: '#999999',
    hover: '#333333',
  },
  background: '#ffffff',
  grid: '#f0f0f0',
  status: {
    completed: '#2196F3',
    completedBorder: '#1976D2',
    inProgress: '#4CAF50',
    inProgressBorder: '#388E3C',
    notStarted: '#e0e0e0',
    notStartedBorder: '#bdbdbd',
    blocked: '#FF9800',
    blockedBorder: '#F57C00',
  },
  criticalPath: {
    background: '#ffebee',
    border: '#f44336',
    edge: '#f44336',
  },
  highlight: {
    source: '#2196F3',
    target: '#4CAF50',
  },
} as const;

// Utility functions for color management
export class ColorTheme {
  /**
   * Get status color for a given task status
   */
  static getStatusColor(status: TaskStatus): string {
    return STATUS_COLORS[status] || STATUS_COLORS.not_started;
  }

  /**
   * Get text color for a given task status (for contrast)
   */
  static getStatusTextColor(status: TaskStatus): string {
    return STATUS_TEXT_COLORS[status] || STATUS_TEXT_COLORS.not_started;
  }

  /**
   * Get team color by index (cycles through default colors)
   */
  static getTeamColorByIndex(index: number): string {
    return DEFAULT_TEAM_COLORS[index % DEFAULT_TEAM_COLORS.length];
  }

  /**
   * Generate a team color based on team ID (deterministic)
   */
  static getTeamColorById(teamId: string): string {
    let hash = 0;
    for (let i = 0; i < teamId.length; i++) {
      const char = teamId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    const index = Math.abs(hash) % DEFAULT_TEAM_COLORS.length;
    return DEFAULT_TEAM_COLORS[index];
  }

  /**
   * Get critical path colors
   */
  static getCriticalPathColors() {
    return CRITICAL_PATH_COLORS;
  }

  /**
   * Lighten a color by a percentage (0-100)
   */
  static lightenColor(color: string, percent: number): string {
    // Convert hex to RGB
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);

    // Lighten each component
    const newR = Math.min(255, Math.floor(r + (255 - r) * (percent / 100)));
    const newG = Math.min(255, Math.floor(g + (255 - g) * (percent / 100)));
    const newB = Math.min(255, Math.floor(b + (255 - b) * (percent / 100)));

    // Convert back to hex
    return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
  }

  /**
   * Darken a color by a percentage (0-100)
   */
  static darkenColor(color: string, percent: number): string {
    // Convert hex to RGB
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);

    // Darken each component
    const newR = Math.max(0, Math.floor(r * (1 - percent / 100)));
    const newG = Math.max(0, Math.floor(g * (1 - percent / 100)));
    const newB = Math.max(0, Math.floor(b * (1 - percent / 100)));

    // Convert back to hex
    return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
  }

  /**
   * Get contrasting text color (black or white) for a background color
   */
  static getContrastingTextColor(backgroundColor: string): string {
    // Convert hex to RGB
    const hex = backgroundColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);

    // Calculate luminance
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    // Return black or white based on luminance
    return luminance > 0.5 ? '#000000' : '#ffffff';
  }

  /**
   * Validate if a string is a valid hex color
   */
  static isValidHexColor(color: string): boolean {
    return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
  }

  /**
   * Get all available status colors
   */
  static getAllStatusColors() {
    return STATUS_COLORS;
  }

  /**
   * Get all default team colors
   */
  static getAllTeamColors() {
    return DEFAULT_TEAM_COLORS;
  }
}

export default ColorTheme;