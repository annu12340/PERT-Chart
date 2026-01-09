// Mock Data Service for PERT Chart Tool
// Provides realistic project scenarios for testing and demonstration

import type { Task, Team, Project, TaskStatus } from '../types';
import { TaskStatus as TaskStatusEnum } from '../types';

export class MockDataService {
  
  /**
   * Software Development Project - Web Application
   */
  static getSoftwareProjectData(): { teams: Team[], tasks: Task[], project: Project } {
    const teams: Team[] = [
      {
        id: 'frontend-team',
        name: 'Frontend Team',
        color: '#4CAF50',
        members: 4,
        averageCompletionTime: 5.2,
      },
      {
        id: 'backend-team',
        name: 'Backend Team',
        color: '#2196F3',
        members: 5,
        averageCompletionTime: 6.8,
      },
      {
        id: 'devops-team',
        name: 'DevOps Team',
        color: '#FF9800',
        members: 2,
        averageCompletionTime: 4.1,
      },
      {
        id: 'qa-team',
        name: 'QA Team',
        color: '#9C27B0',
        members: 3,
        averageCompletionTime: 3.5,
      },
      {
        id: 'design-team',
        name: 'Design Team',
        color: '#E91E63',
        members: 2,
        averageCompletionTime: 4.8,
      },
    ];

    const tasks: Task[] = [
      // Infrastructure & Setup
      {
        id: 'infra-setup',
        name: 'Infrastructure Setup',
        duration: 3,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'devops-team',
        dependencies: [],
        progress: 100,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-04'),
      },
      {
        id: 'ci-cd-pipeline',
        name: 'CI/CD Pipeline',
        duration: 4,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'devops-team',
        dependencies: ['infra-setup'],
        progress: 100,
        startDate: new Date('2024-01-04'),
        endDate: new Date('2024-01-08'),
      },
      
      // Design Phase
      {
        id: 'ui-wireframes',
        name: 'UI Wireframes',
        duration: 5,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'design-team',
        dependencies: [],
        progress: 100,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-06'),
      },
      {
        id: 'design-system',
        name: 'Design System',
        duration: 6,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'design-team',
        dependencies: ['ui-wireframes'],
        progress: 100,
        startDate: new Date('2024-01-06'),
        endDate: new Date('2024-01-12'),
      },
      
      // Backend Development
      {
        id: 'database-design',
        name: 'Database Design',
        duration: 4,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'backend-team',
        dependencies: ['infra-setup'],
        progress: 100,
        startDate: new Date('2024-01-04'),
        endDate: new Date('2024-01-08'),
      },
      {
        id: 'auth-service',
        name: 'Authentication Service',
        duration: 7,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'backend-team',
        dependencies: ['database-design'],
        progress: 100,
        startDate: new Date('2024-01-08'),
        endDate: new Date('2024-01-15'),
      },
      {
        id: 'user-api',
        name: 'User Management API',
        duration: 8,
        status: TaskStatusEnum.IN_PROGRESS,
        teamId: 'backend-team',
        dependencies: ['auth-service'],
        progress: 75,
        startDate: new Date('2024-01-15'),
        endDate: new Date('2024-01-23'),
      },
      {
        id: 'content-api',
        name: 'Content Management API',
        duration: 10,
        status: TaskStatusEnum.IN_PROGRESS,
        teamId: 'backend-team',
        dependencies: ['user-api'],
        progress: 30,
        startDate: new Date('2024-01-23'),
        endDate: new Date('2024-02-02'),
      },
      
      // Frontend Development
      {
        id: 'component-library',
        name: 'Component Library',
        duration: 8,
        status: TaskStatusEnum.IN_PROGRESS,
        teamId: 'frontend-team',
        dependencies: ['design-system', 'ci-cd-pipeline'],
        progress: 85,
        startDate: new Date('2024-01-12'),
        endDate: new Date('2024-01-20'),
      },
      {
        id: 'auth-ui',
        name: 'Authentication UI',
        duration: 6,
        status: TaskStatusEnum.IN_PROGRESS,
        teamId: 'frontend-team',
        dependencies: ['component-library', 'auth-service'],
        progress: 60,
        startDate: new Date('2024-01-20'),
        endDate: new Date('2024-01-26'),
      },
      {
        id: 'dashboard-ui',
        name: 'Dashboard Interface',
        duration: 9,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'frontend-team',
        dependencies: ['auth-ui', 'user-api'],
        progress: 0,
      },
      {
        id: 'content-ui',
        name: 'Content Management UI',
        duration: 12,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'frontend-team',
        dependencies: ['dashboard-ui', 'content-api'],
        progress: 0,
      },
      
      // Testing & QA
      {
        id: 'test-framework',
        name: 'Test Framework Setup',
        duration: 3,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'qa-team',
        dependencies: ['ci-cd-pipeline'],
        progress: 100,
        startDate: new Date('2024-01-08'),
        endDate: new Date('2024-01-11'),
      },
      {
        id: 'api-testing',
        name: 'API Testing Suite',
        duration: 8,
        status: TaskStatusEnum.IN_PROGRESS,
        teamId: 'qa-team',
        dependencies: ['test-framework', 'auth-service'],
        progress: 45,
        startDate: new Date('2024-01-15'),
        endDate: new Date('2024-01-23'),
      },
      {
        id: 'ui-testing',
        name: 'UI Testing Suite',
        duration: 10,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'qa-team',
        dependencies: ['auth-ui', 'api-testing'],
        progress: 0,
      },
      {
        id: 'integration-testing',
        name: 'Integration Testing',
        duration: 6,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'qa-team',
        dependencies: ['content-ui', 'ui-testing'],
        progress: 0,
      },
      
      // Deployment & Launch
      {
        id: 'staging-deployment',
        name: 'Staging Deployment',
        duration: 2,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'devops-team',
        dependencies: ['integration-testing'],
        progress: 0,
      },
      {
        id: 'performance-optimization',
        name: 'Performance Optimization',
        duration: 5,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'devops-team',
        dependencies: ['staging-deployment'],
        progress: 0,
      },
      {
        id: 'production-deployment',
        name: 'Production Deployment',
        duration: 1,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'devops-team',
        dependencies: ['performance-optimization'],
        progress: 0,
      },
    ];

    const project: Project = {
      id: 'web-app-project',
      name: 'E-Commerce Web Application',
      tasks,
      teams,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date(),
    };

    return { teams, tasks, project };
  }

  /**
   * Construction Project - Office Building
   */
  static getConstructionProjectData(): { teams: Team[], tasks: Task[], project: Project } {
    const teams: Team[] = [
      {
        id: 'planning-team',
        name: 'Planning & Design',
        color: '#607D8B',
        members: 3,
        averageCompletionTime: 12.5,
      },
      {
        id: 'foundation-team',
        name: 'Foundation Crew',
        color: '#795548',
        members: 8,
        averageCompletionTime: 8.2,
      },
      {
        id: 'structural-team',
        name: 'Structural Team',
        color: '#FF5722',
        members: 12,
        averageCompletionTime: 15.3,
      },
      {
        id: 'electrical-team',
        name: 'Electrical Team',
        color: '#FFC107',
        members: 6,
        averageCompletionTime: 7.8,
      },
      {
        id: 'plumbing-team',
        name: 'Plumbing Team',
        color: '#03A9F4',
        members: 5,
        averageCompletionTime: 6.5,
      },
      {
        id: 'finishing-team',
        name: 'Finishing Team',
        color: '#8BC34A',
        members: 10,
        averageCompletionTime: 9.2,
      },
    ];

    const tasks: Task[] = [
      // Planning Phase
      {
        id: 'site-survey',
        name: 'Site Survey & Analysis',
        duration: 5,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'planning-team',
        dependencies: [],
        progress: 100,
      },
      {
        id: 'architectural-design',
        name: 'Architectural Design',
        duration: 15,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'planning-team',
        dependencies: ['site-survey'],
        progress: 100,
      },
      {
        id: 'permits-approval',
        name: 'Permits & Approvals',
        duration: 20,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'planning-team',
        dependencies: ['architectural-design'],
        progress: 100,
      },
      
      // Foundation Phase
      {
        id: 'site-preparation',
        name: 'Site Preparation',
        duration: 8,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'foundation-team',
        dependencies: ['permits-approval'],
        progress: 100,
      },
      {
        id: 'excavation',
        name: 'Excavation',
        duration: 6,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'foundation-team',
        dependencies: ['site-preparation'],
        progress: 100,
      },
      {
        id: 'foundation-concrete',
        name: 'Foundation & Concrete',
        duration: 12,
        status: TaskStatusEnum.IN_PROGRESS,
        teamId: 'foundation-team',
        dependencies: ['excavation'],
        progress: 70,
      },
      
      // Structural Phase
      {
        id: 'steel-frame',
        name: 'Steel Frame Construction',
        duration: 25,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'structural-team',
        dependencies: ['foundation-concrete'],
        progress: 0,
      },
      {
        id: 'floor-systems',
        name: 'Floor Systems',
        duration: 18,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'structural-team',
        dependencies: ['steel-frame'],
        progress: 0,
      },
      {
        id: 'roof-structure',
        name: 'Roof Structure',
        duration: 10,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'structural-team',
        dependencies: ['floor-systems'],
        progress: 0,
      },
      
      // MEP (Mechanical, Electrical, Plumbing)
      {
        id: 'electrical-rough',
        name: 'Electrical Rough-in',
        duration: 15,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'electrical-team',
        dependencies: ['steel-frame'],
        progress: 0,
      },
      {
        id: 'plumbing-rough',
        name: 'Plumbing Rough-in',
        duration: 12,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'plumbing-team',
        dependencies: ['steel-frame'],
        progress: 0,
      },
      {
        id: 'hvac-installation',
        name: 'HVAC Installation',
        duration: 20,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'electrical-team',
        dependencies: ['roof-structure', 'electrical-rough', 'plumbing-rough'],
        progress: 0,
      },
      
      // Exterior & Interior
      {
        id: 'exterior-walls',
        name: 'Exterior Walls & Insulation',
        duration: 16,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'structural-team',
        dependencies: ['roof-structure'],
        progress: 0,
      },
      {
        id: 'windows-doors',
        name: 'Windows & Doors',
        duration: 8,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'finishing-team',
        dependencies: ['exterior-walls'],
        progress: 0,
      },
      {
        id: 'interior-framing',
        name: 'Interior Framing',
        duration: 14,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'structural-team',
        dependencies: ['hvac-installation'],
        progress: 0,
      },
      {
        id: 'drywall',
        name: 'Drywall Installation',
        duration: 12,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'finishing-team',
        dependencies: ['interior-framing'],
        progress: 0,
      },
      
      // Finishing Phase
      {
        id: 'electrical-finish',
        name: 'Electrical Finish Work',
        duration: 8,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'electrical-team',
        dependencies: ['drywall'],
        progress: 0,
      },
      {
        id: 'plumbing-finish',
        name: 'Plumbing Finish Work',
        duration: 6,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'plumbing-team',
        dependencies: ['drywall'],
        progress: 0,
      },
      {
        id: 'flooring',
        name: 'Flooring Installation',
        duration: 10,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'finishing-team',
        dependencies: ['electrical-finish', 'plumbing-finish'],
        progress: 0,
      },
      {
        id: 'painting',
        name: 'Interior Painting',
        duration: 8,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'finishing-team',
        dependencies: ['flooring'],
        progress: 0,
      },
      {
        id: 'final-inspection',
        name: 'Final Inspection',
        duration: 3,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'planning-team',
        dependencies: ['painting', 'windows-doors'],
        progress: 0,
      },
    ];

    const project: Project = {
      id: 'office-building-project',
      name: '5-Story Office Building Construction',
      tasks,
      teams,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date(),
    };

    return { teams, tasks, project };
  }

  /**
   * Marketing Campaign Project
   */
  static getMarketingProjectData(): { teams: Team[], tasks: Task[], project: Project } {
    const teams: Team[] = [
      {
        id: 'strategy-team',
        name: 'Strategy Team',
        color: '#673AB7',
        members: 3,
        averageCompletionTime: 4.2,
      },
      {
        id: 'creative-team',
        name: 'Creative Team',
        color: '#E91E63',
        members: 5,
        averageCompletionTime: 6.1,
      },
      {
        id: 'content-team',
        name: 'Content Team',
        color: '#009688',
        members: 4,
        averageCompletionTime: 3.8,
      },
      {
        id: 'digital-team',
        name: 'Digital Marketing',
        color: '#FF5722',
        members: 6,
        averageCompletionTime: 2.9,
      },
      {
        id: 'analytics-team',
        name: 'Analytics Team',
        color: '#795548',
        members: 2,
        averageCompletionTime: 3.5,
      },
    ];

    const tasks: Task[] = [
      // Strategy Phase
      {
        id: 'market-research',
        name: 'Market Research',
        duration: 7,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'strategy-team',
        dependencies: [],
        progress: 100,
      },
      {
        id: 'target-audience',
        name: 'Target Audience Analysis',
        duration: 5,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'strategy-team',
        dependencies: ['market-research'],
        progress: 100,
      },
      {
        id: 'campaign-strategy',
        name: 'Campaign Strategy',
        duration: 6,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'strategy-team',
        dependencies: ['target-audience'],
        progress: 100,
      },
      
      // Creative Development
      {
        id: 'brand-guidelines',
        name: 'Brand Guidelines',
        duration: 4,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'creative-team',
        dependencies: ['campaign-strategy'],
        progress: 100,
      },
      {
        id: 'creative-concepts',
        name: 'Creative Concepts',
        duration: 8,
        status: TaskStatusEnum.IN_PROGRESS,
        teamId: 'creative-team',
        dependencies: ['brand-guidelines'],
        progress: 80,
      },
      {
        id: 'visual-assets',
        name: 'Visual Asset Creation',
        duration: 10,
        status: TaskStatusEnum.IN_PROGRESS,
        teamId: 'creative-team',
        dependencies: ['creative-concepts'],
        progress: 45,
      },
      {
        id: 'video-production',
        name: 'Video Production',
        duration: 12,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'creative-team',
        dependencies: ['visual-assets'],
        progress: 0,
      },
      
      // Content Creation
      {
        id: 'content-strategy',
        name: 'Content Strategy',
        duration: 4,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'content-team',
        dependencies: ['campaign-strategy'],
        progress: 100,
      },
      {
        id: 'copywriting',
        name: 'Copywriting',
        duration: 8,
        status: TaskStatusEnum.IN_PROGRESS,
        teamId: 'content-team',
        dependencies: ['content-strategy', 'creative-concepts'],
        progress: 65,
      },
      {
        id: 'blog-content',
        name: 'Blog Content Creation',
        duration: 6,
        status: TaskStatusEnum.IN_PROGRESS,
        teamId: 'content-team',
        dependencies: ['copywriting'],
        progress: 30,
      },
      {
        id: 'social-content',
        name: 'Social Media Content',
        duration: 5,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'content-team',
        dependencies: ['visual-assets', 'copywriting'],
        progress: 0,
      },
      
      // Digital Implementation
      {
        id: 'website-updates',
        name: 'Website Updates',
        duration: 6,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'digital-team',
        dependencies: ['visual-assets', 'copywriting'],
        progress: 0,
      },
      {
        id: 'email-campaigns',
        name: 'Email Campaign Setup',
        duration: 4,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'digital-team',
        dependencies: ['copywriting'],
        progress: 0,
      },
      {
        id: 'social-media-setup',
        name: 'Social Media Setup',
        duration: 3,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'digital-team',
        dependencies: ['social-content'],
        progress: 0,
      },
      {
        id: 'paid-advertising',
        name: 'Paid Advertising Setup',
        duration: 5,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'digital-team',
        dependencies: ['video-production', 'website-updates'],
        progress: 0,
      },
      
      // Analytics & Tracking
      {
        id: 'tracking-setup',
        name: 'Analytics Tracking Setup',
        duration: 3,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'analytics-team',
        dependencies: ['campaign-strategy'],
        progress: 100,
      },
      {
        id: 'kpi-dashboard',
        name: 'KPI Dashboard',
        duration: 4,
        status: TaskStatusEnum.IN_PROGRESS,
        teamId: 'analytics-team',
        dependencies: ['tracking-setup'],
        progress: 70,
      },
      
      // Launch & Optimization
      {
        id: 'campaign-launch',
        name: 'Campaign Launch',
        duration: 2,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'digital-team',
        dependencies: ['paid-advertising', 'email-campaigns', 'social-media-setup'],
        progress: 0,
      },
      {
        id: 'performance-monitoring',
        name: 'Performance Monitoring',
        duration: 14,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'analytics-team',
        dependencies: ['campaign-launch', 'kpi-dashboard'],
        progress: 0,
      },
      {
        id: 'optimization',
        name: 'Campaign Optimization',
        duration: 10,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'digital-team',
        dependencies: ['performance-monitoring'],
        progress: 0,
      },
    ];

    const project: Project = {
      id: 'product-launch-campaign',
      name: 'Product Launch Marketing Campaign',
      tasks,
      teams,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date(),
    };

    return { teams, tasks, project };
  }

  /**
   * Get all available mock projects
   */
  static getAllProjects(): Project[] {
    return [
      this.getSoftwareProjectData().project,
      this.getConstructionProjectData().project,
      this.getMarketingProjectData().project,
    ];
  }

  /**
   * Get a specific project by ID
   */
  static getProjectById(projectId: string): { teams: Team[], tasks: Task[], project: Project } | null {
    switch (projectId) {
      case 'web-app-project':
        return this.getSoftwareProjectData();
      case 'office-building-project':
        return this.getConstructionProjectData();
      case 'product-launch-campaign':
        return this.getMarketingProjectData();
      default:
        return null;
    }
  }

  /**
   * Generate random task updates for simulation
   */
  static generateTaskUpdate(task: Task): Partial<Task> {
    const updates: Partial<Task> = {};
    
    // Randomly update progress for in-progress tasks
    if (task.status === TaskStatusEnum.IN_PROGRESS) {
      const progressIncrease = Math.floor(Math.random() * 15) + 5; // 5-20% increase
      updates.progress = Math.min(100, task.progress + progressIncrease);
      
      // If progress reaches 100%, mark as completed
      if (updates.progress === 100) {
        updates.status = TaskStatusEnum.COMPLETED;
        updates.endDate = new Date();
      }
    }
    
    // Randomly start not-started tasks (10% chance)
    if (task.status === TaskStatusEnum.NOT_STARTED && Math.random() < 0.1) {
      updates.status = TaskStatusEnum.IN_PROGRESS;
      updates.progress = Math.floor(Math.random() * 25) + 5; // 5-30% initial progress
      updates.startDate = new Date();
    }
    
    return updates;
  }

  /**
   * Create a simple demo project for quick testing
   */
  static getSimpleDemo(): { teams: Team[], tasks: Task[], project: Project } {
    const teams: Team[] = [
      {
        id: 'team-a',
        name: 'Team Alpha',
        color: '#4CAF50',
        members: 3,
        averageCompletionTime: 4.5,
      },
      {
        id: 'team-b',
        name: 'Team Beta',
        color: '#2196F3',
        members: 4,
        averageCompletionTime: 5.2,
      },
    ];

    const tasks: Task[] = [
      {
        id: 'task-1',
        name: 'Project Setup',
        duration: 2,
        status: TaskStatusEnum.COMPLETED,
        teamId: 'team-a',
        dependencies: [],
        progress: 100,
      },
      {
        id: 'task-2',
        name: 'Core Development',
        duration: 5,
        status: TaskStatusEnum.IN_PROGRESS,
        teamId: 'team-b',
        dependencies: ['task-1'],
        progress: 60,
      },
      {
        id: 'task-3',
        name: 'Testing',
        duration: 3,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'team-a',
        dependencies: ['task-2'],
        progress: 0,
      },
      {
        id: 'task-4',
        name: 'Deployment',
        duration: 1,
        status: TaskStatusEnum.NOT_STARTED,
        teamId: 'team-b',
        dependencies: ['task-3'],
        progress: 0,
      },
    ];

    const project: Project = {
      id: 'simple-demo',
      name: 'Simple Demo Project',
      tasks,
      teams,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return { teams, tasks, project };
  }
}

export default MockDataService;