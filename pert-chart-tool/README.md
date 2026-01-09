# PERT Chart Tool

A modern web application for tracking cluster build progress across multiple teams using interactive PERT charts and performance dashboards.

## Features

- Interactive PERT chart visualization with Cytoscape.js
- Team performance dashboards with Chart.js
- Real-time status tracking and critical path analysis
- Responsive design for desktop and tablet devices
- Data persistence and import/export capabilities

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Network Visualization**: Cytoscape.js
- **Charts**: Chart.js with react-chartjs-2
- **Build Tool**: Vite
- **Styling**: CSS Modules

## Project Structure

```
src/
├── components/     # React components
├── services/       # Business logic and data services
├── utils/          # Utility functions and helpers
├── types/          # TypeScript type definitions
├── interfaces/     # Interface definitions
├── config/         # Application configuration
└── assets/         # Static assets
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## Development

This project follows the spec-driven development methodology. See the specification files in `.kiro/specs/cluster-build-pert-chart/` for detailed requirements, design, and implementation tasks.

## Core Types

The application uses well-defined TypeScript interfaces for:
- `Task`: Individual work items with dependencies
- `Team`: Groups responsible for tasks
- `Project`: Complete project structure
- `CriticalPath`: Longest sequence of dependent tasks
- `TeamMetrics`: Performance analytics data