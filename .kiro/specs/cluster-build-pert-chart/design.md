# Design Document: Cluster Build PERT Chart Tool

## Overview

The Cluster Build PERT Chart Tool is a modern web application that provides visual project management capabilities for tracking complex cluster build processes across multiple teams. The system combines interactive PERT chart visualization with real-time status tracking and team performance analytics.

The application follows a component-based architecture using React with TypeScript for type safety and maintainability. The visualization engine leverages Cytoscape.js for high-performance network diagram rendering, while the UI framework uses modern CSS-in-JS solutions for responsive, accessible design.

## Architecture

### System Architecture

```mermaid
graph TB
    UI[React UI Components] --> Store[State Management]
    Store --> Engine[PERT Engine]
    Engine --> Viz[Cytoscape.js Visualization]
    Engine --> Calc[Critical Path Calculator]
    Store --> Persist[Local Storage]
    Store --> Export[Data Export Service]
    
    subgraph "Core Services"
        Engine
        Calc
        Persist
        Export
    end
    
    subgraph "Presentation Layer"
        UI
        Viz
    end
```

### Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Network Visualization**: Cytoscape.js for PERT chart network diagrams
- **Statistical Charts**: Chart.js for dashboard metrics and team performance charts
- **State Management**: React Context API with useReducer
- **Styling**: CSS Modules with CSS Custom Properties
- **Build Tool**: Vite for fast development and optimized builds
- **Testing**: Vitest for property-based tests only

### Component Hierarchy

```mermaid
graph TD
    App --> Dashboard[Dashboard View]
    App --> Chart[PERT Chart View]
    
    Dashboard --> Status[Status Overview]
    Dashboard --> Teams[Team Performance Charts]
    Dashboard --> Progress[Progress Metrics Charts]
    
    Chart --> Canvas[Chart Canvas]
    Chart --> Controls[Chart Controls]
    Chart --> Sidebar[Task Details Sidebar]
    
    Canvas --> Nodes[Task Nodes]
    Canvas --> Edges[Dependency Edges]
    Canvas --> Overlay[Interactive Overlay]
```

## Components and Interfaces

### Core Data Models

```typescript
interface Task {
  id: string;
  name: string;
  duration: number; // in days
  status: TaskStatus;
  teamId: string;
  dependencies: string[]; // task IDs
  startDate?: Date;
  endDate?: Date;
  progress: number; // 0-100
}

interface Team {
  id: string;
  name: string;
  color: string;
  members: number;
  averageCompletionTime: number;
}

interface Project {
  id: string;
  name: string;
  tasks: Task[];
  teams: Team[];
  createdAt: Date;
  updatedAt: Date;
}

enum TaskStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  BLOCKED = 'blocked'
}
```

### PERT Engine Interface

```typescript
interface PERTEngine {
  calculateCriticalPath(tasks: Task[]): CriticalPath;
  validateDependencies(tasks: Task[]): ValidationResult;
  calculateProjectTimeline(tasks: Task[]): Timeline;
  getTaskPositions(tasks: Task[]): NodePosition[];
}

interface CriticalPath {
  taskIds: string[];
  totalDuration: number;
  startDate: Date;
  endDate: Date;
}

interface NodePosition {
  taskId: string;
  x: number;
  y: number;
  level: number; // topological sort level
}
```

### Visualization Interface

```typescript
interface ChartRenderer {
  renderChart(project: Project): void;
  updateTaskStatus(taskId: string, status: TaskStatus): void;
  highlightCriticalPath(path: CriticalPath): void;
  setZoomLevel(level: number): void;
  centerOnTask(taskId: string): void;
}

interface InteractionHandler {
  onTaskClick(taskId: string): void;
  onTaskHover(taskId: string): void;
  onDependencyClick(fromId: string, toId: string): void;
}
```

## Data Models

### Task Node Visualization

Each task in the PERT chart is represented as a node with the following visual properties:

- **Shape**: Rounded rectangle for standard tasks, diamond for milestones
- **Size**: Proportional to task duration (minimum and maximum bounds)
- **Color**: Team-specific color with status overlay
- **Label**: Task name, duration, and team abbreviation
- **Border**: Thick border for critical path tasks

### Dependency Edge Visualization

Dependencies between tasks are shown as directed edges:

- **Arrow Style**: Solid arrows for normal dependencies, dashed for optional
- **Color**: Gray for normal, red for critical path, orange for potential bottlenecks
- **Thickness**: Varies based on dependency strength/importance

### Layout Algorithm

The system uses a hierarchical layout algorithm optimized for PERT charts:

1. **Topological Sort**: Orders tasks by dependency levels
2. **Level Assignment**: Groups tasks into horizontal levels
3. **Position Optimization**: Minimizes edge crossings within levels
4. **Critical Path Highlighting**: Emphasizes the longest path through the network

## Data Models

### State Management Schema

```typescript
interface AppState {
  currentProject: Project | null;
  selectedTask: string | null;
  viewMode: 'chart' | 'dashboard';
  chartSettings: ChartSettings;
  teamPerformance: TeamMetrics[];
  criticalPath: CriticalPath | null;
}

interface ChartSettings {
  zoomLevel: number;
  showTeamColors: boolean;
  showDurations: boolean;
  highlightCriticalPath: boolean;
  layoutDirection: 'horizontal' | 'vertical';
}

interface TeamMetrics {
  teamId: string;
  completedTasks: number;
  inProgressTasks: number;
  averageCompletionTime: number;
  onCriticalPath: boolean;
  bottleneckRisk: 'low' | 'medium' | 'high';
}
```
## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Task Creation and Storage
*For any* valid task with name, duration, team assignment, and dependencies, creating the task should result in the task being stored with all specified attributes intact.
**Validates: Requirements 1.1**

### Property 2: UI State Synchronization
*For any* data change (task status, team performance, project timeline), all related UI components should reflect the updated state immediately and consistently.
**Validates: Requirements 1.2, 3.5, 4.5**

### Property 3: Team Validation
*For any* task assignment, the system should only accept team assignments where the specified team exists in the current project.
**Validates: Requirements 1.3**

### Property 4: Circular Dependency Prevention
*For any* set of task dependencies, the system should reject dependency configurations that would create circular references in the task graph.
**Validates: Requirements 1.4**

### Property 5: Task Status Validation
*For any* task status update, the system should only accept values from the defined status enumeration (Not Started, In Progress, Completed, Blocked).
**Validates: Requirements 1.5**

### Property 6: Complete Node Display
*For any* task in the project, the PERT chart should display a corresponding node containing the task name, duration, assigned team, and current status.
**Validates: Requirements 2.1, 2.6**

### Property 7: Dependency Edge Visualization
*For any* task dependency relationship in the data, the PERT chart should display a corresponding directed edge from the prerequisite task to the dependent task.
**Validates: Requirements 2.2**

### Property 8: Critical Path Correctness
*For any* project with tasks and dependencies, the highlighted critical path should represent the longest sequence of dependent tasks through the network.
**Validates: Requirements 2.3**

### Property 9: Visual Status Consistency
*For any* task status, the visual appearance of the task node should consistently reflect that status across all chart views and updates.
**Validates: Requirements 2.4**

### Property 10: Team Performance Calculation
*For any* team with completed tasks, the calculated average completion time should equal the sum of actual completion times divided by the number of completed tasks.
**Validates: Requirements 3.1**

### Property 11: Duration Threshold Highlighting
*For any* task that exceeds its expected duration, the task node should be visually highlighted in the PERT chart.
**Validates: Requirements 3.2**

### Property 12: Team Metrics Completeness
*For any* team in the project, the team metrics display should show completed task count, in-progress task count, and average completion time.
**Validates: Requirements 3.3**

### Property 13: Critical Path Team Identification
*For any* project state, the team identified as having the longest remaining work should be the team with the most remaining duration on the current critical path.
**Validates: Requirements 3.4**

### Property 14: Project Completion Percentage
*For any* project state, the displayed completion percentage should equal (completed tasks / total tasks) × 100.
**Validates: Requirements 4.1**

### Property 15: Active Task Filtering and Display
*For any* project state, the dashboard should display only tasks with status "In Progress" or "Blocked", each showing its assigned team.
**Validates: Requirements 4.2, 4.3**

### Property 16: Blocked Task Highlighting
*For any* task with status "Blocked" or past its due date, the task should receive prominent visual highlighting in all relevant views.
**Validates: Requirements 4.4**

### Property 17: Color Consistency
*For any* task status or team assignment, the same color should be used consistently across all UI components and views.
**Validates: Requirements 5.4**

### Property 18: Data Persistence Round Trip
*For any* project state, saving the project and then loading it should restore an equivalent project state with all tasks, teams, and relationships intact.
**Validates: Requirements 6.1, 6.2**

### Property 19: Import Data Validation
*For any* imported data, the system should accept only data that conforms to the expected project schema and reject malformed data with appropriate error messages.
**Validates: Requirements 6.3**

### Property 20: Export Data Completeness
*For any* project export operation, the exported data should contain all project information necessary to fully reconstruct the project state.
**Validates: Requirements 6.4**

## Error Handling

### Input Validation Errors
- **Invalid Task Data**: Reject tasks with missing required fields (name, duration, team)
- **Circular Dependencies**: Detect and prevent dependency cycles during task creation/modification
- **Invalid Team References**: Validate team assignments against existing teams
- **Invalid Status Transitions**: Enforce valid status change rules (e.g., can't go from Completed to Not Started)

### Data Persistence Errors
- **Storage Quota Exceeded**: Gracefully handle local storage limits with user notification
- **Corrupted Data**: Detect and recover from corrupted project data with backup restoration
- **Import Format Errors**: Provide detailed error messages for malformed import files
- **Export Failures**: Handle file system errors during export operations

### Visualization Errors
- **Large Dataset Performance**: Implement progressive loading for projects with >1000 tasks
- **Layout Calculation Failures**: Fallback to simple grid layout if advanced algorithms fail
- **Rendering Errors**: Graceful degradation when WebGL/Canvas features are unavailable

### Network and Browser Compatibility
- **Browser Feature Detection**: Detect and provide alternatives for missing browser features
- **Memory Management**: Handle memory constraints on mobile devices
- **Performance Degradation**: Automatically reduce visual complexity for better performance

## Testing Strategy

### Property-Based Testing Focus
The system will use **fast-check** for property-based testing to validate universal properties:

- **Minimum 100 iterations** per property test to ensure comprehensive input coverage
- **Custom Generators**: Create domain-specific generators for tasks, teams, and project structures
- **Invariant Testing**: Verify that system invariants hold across all valid inputs
- **Round-trip Testing**: Ensure data persistence and export/import operations preserve data integrity

### Property Test Configuration
Each property-based test will be tagged with a comment referencing its design document property:
```typescript
// Feature: cluster-build-pert-chart, Property 1: Task Creation and Storage
```

### Core Logic Testing
Focus property-based testing on:
- **PERT Engine**: Critical path calculations, dependency validation, timeline calculations
- **Data Persistence**: Save/load operations, import/export functionality
- **Team Performance**: Metrics calculations, bottleneck identification
- **UI State Management**: Data synchronization across components

### Testing Balance
- **Property tests** verify universal correctness across all valid inputs and handle comprehensive coverage
- **Manual testing** for UI interactions, visual appearance, and user experience
- Together, these approaches ensure correctness while maintaining development velocity