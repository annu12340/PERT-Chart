import React, { useRef, useEffect, useCallback, useState } from 'react';
import cytoscape from 'cytoscape';
import type { Core, NodeSingular, EdgeSingular } from 'cytoscape';
import type { Task, Team, CriticalPath, ChartSettings, NodePosition } from '../types';
import { pertEngine } from '../services/PERTEngine';
import { ColorTheme, CHART_COLORS } from '../config/colors';
import './PERTChart.css';

interface PERTChartProps {
  tasks: Task[];
  teams: Team[];
  criticalPath?: CriticalPath | null;
  settings: ChartSettings;
  onTaskClick?: (taskId: string) => void;
  onTaskHover?: (taskId: string) => void;
  onDependencyClick?: (fromId: string, toId: string) => void;
}

export const PERTChart: React.FC<PERTChartProps> = ({
  tasks,
  teams,
  criticalPath,
  settings,
  onTaskClick,
  onTaskHover,
  onDependencyClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const [hoveredTask, setHoveredTask] = useState<Task | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null);

  // Create team color map for easy lookup
  const teamColorMap = React.useMemo(() => {
    const map = new Map<string, string>();
    teams.forEach(team => {
      map.set(team.id, team.color);
    });
    return map;
  }, [teams]);

  // Create team name map for easy lookup
  const teamNameMap = React.useMemo(() => {
    const map = new Map<string, string>();
    teams.forEach(team => {
      map.set(team.id, team.name);
    });
    return map;
  }, [teams]);

  // Function to update chart data
  const updateChartData = useCallback(() => {
    if (!cyRef.current) return;

    const cy = cyRef.current;
    
    try {
      // Get task positions from PERT engine
      const positions = pertEngine.getTaskPositions(tasks);
      const positionMap = new Map<string, NodePosition>();
      positions.forEach(pos => {
        positionMap.set(pos.taskId, pos);
      });

      // Clear existing elements
      cy.elements().remove();

      // Add nodes for each task
      const nodeElements = tasks.map(task => {
        const position = positionMap.get(task.id);
        const teamColor = settings.showTeamColors ? 
          (teamColorMap.get(task.teamId) || ColorTheme.getTeamColorById(task.teamId)) : 
          CHART_COLORS.node.default;
        const teamName = teamNameMap.get(task.teamId) || 'Unknown Team';
        
        // Create node label with task info
        let label = task.name;
        if (settings.showDurations) {
          label += `\n${task.duration}d`;
        }
        label += `\n${teamName}`;

        // Determine status class
        const statusClass = task.status.replace('_', '-');
        
        // Check if task is on critical path
        const isCritical = criticalPath?.taskIds.includes(task.id) || false;

        return {
          data: {
            id: task.id,
            label: label,
            taskData: task,
            teamColor: teamColor,
            teamName: teamName,
            status: task.status,
            duration: task.duration,
            progress: task.progress,
            statusColor: ColorTheme.getStatusColor(task.status),
            statusTextColor: ColorTheme.getStatusTextColor(task.status),
          },
          position: position ? { x: position.x, y: position.y } : { x: 0, y: 0 },
          classes: [statusClass, isCritical && settings.highlightCriticalPath ? 'critical-path' : ''].filter(Boolean).join(' '),
        };
      });

      // Add edge elements for dependencies
      const edgeElements: Array<{
        data: {
          id: string;
          source: string;
          target: string;
          label: string;
          dependencyType: string;
          sourceTask: string;
          targetTask: string;
        };
        classes: string;
      }> = [];
      tasks.forEach(task => {
        task.dependencies.forEach((depId, index) => {
          // Check if both tasks are on critical path for edge highlighting
          const isCriticalEdge = criticalPath?.taskIds.includes(task.id) && 
                                criticalPath?.taskIds.includes(depId) || false;
          
          // Determine dependency type (for now, all are finish-to-start)
          const dependencyType = 'finish-to-start';
          
          // Create edge label
          let edgeLabel = '';
          if (task.dependencies.length > 1) {
            edgeLabel = `Dep ${index + 1}`;
          }
          
          // Get source and target tasks for additional info
          const sourceTask = tasks.find(t => t.id === depId);
          const targetTask = task;
          
          edgeElements.push({
            data: {
              id: `${depId}-${task.id}`,
              source: depId,
              target: task.id,
              label: edgeLabel,
              dependencyType: dependencyType,
              sourceTask: sourceTask?.name || 'Unknown',
              targetTask: targetTask.name,
            },
            classes: [
              dependencyType,
              isCriticalEdge && settings.highlightCriticalPath ? 'critical-path' : ''
            ].filter(Boolean).join(' '),
          });
        });
      });

      // Add all elements to the graph
      cy.add([...nodeElements, ...edgeElements]);

      // Apply team colors to nodes if enabled
      if (settings.showTeamColors) {
        cy.nodes().forEach(node => {
          const teamColor = node.data('teamColor');
          if (teamColor) {
            node.style('background-color', teamColor);
          }
        });
      }

      // Fit the graph to the container
      cy.fit();
      
    } catch (error) {
      console.error('Error updating chart data:', error);
    }
  }, [tasks, teams, criticalPath, settings, teamColorMap, teamNameMap]);

  // Update chart data when tasks or teams change
  useEffect(() => {
    if (!cyRef.current || tasks.length === 0) return;

    updateChartData();
  }, [tasks, teams, criticalPath, settings.showTeamColors, settings.showDurations, settings.highlightCriticalPath, updateChartData]);

  // Function to get task details for tooltip
  const getTaskDetails = useCallback((task: Task): string => {
    const teamName = teamNameMap.get(task.teamId) || 'Unknown Team';
    const statusText = task.status.replace('_', ' ').toUpperCase();
    
    let details = `Team: ${teamName}\n`;
    details += `Duration: ${task.duration} days\n`;
    details += `Status: ${statusText}\n`;
    details += `Progress: ${task.progress}%`;
    
    if (task.dependencies.length > 0) {
      details += `\nDependencies: ${task.dependencies.length}`;
    }
    
    return details;
  }, [teamNameMap]);

  // Set up event handlers for user interactions
  const setupEventHandlers = useCallback((cy: Core) => {
    // Node click handler
    cy.on('tap', 'node', (event) => {
      const node = event.target as NodeSingular;
      const taskId = node.data('id');
      if (onTaskClick) {
        onTaskClick(taskId);
      }
    });

    // Node hover handlers for tooltips
    cy.on('mouseover', 'node', (event) => {
      const node = event.target as NodeSingular;
      const taskId = node.data('id');
      const task = tasks.find(t => t.id === taskId);
      
      if (task) {
        setHoveredTask(task);
        
        // Get mouse position relative to container
        const containerRect = containerRef.current?.getBoundingClientRect();
        if (containerRect) {
          setTooltipPosition({
            x: event.originalEvent.clientX - containerRect.left + 10,
            y: event.originalEvent.clientY - containerRect.top - 10,
          });
        }
      }
      
      if (onTaskHover) {
        onTaskHover(taskId);
      }
    });

    cy.on('mouseout', 'node', () => {
      setHoveredTask(null);
      setTooltipPosition(null);
    });

    // Mouse move handler for tooltip positioning
    cy.on('mousemove', 'node', (event) => {
      if (hoveredTask) {
        const containerRect = containerRef.current?.getBoundingClientRect();
        if (containerRect) {
          setTooltipPosition({
            x: event.originalEvent.clientX - containerRect.left + 10,
            y: event.originalEvent.clientY - containerRect.top - 10,
          });
        }
      }
    });

    // Edge click handler
    cy.on('tap', 'edge', (event) => {
      const edge = event.target as EdgeSingular;
      const sourceId = edge.source().data('id');
      const targetId = edge.target().data('id');
      if (onDependencyClick) {
        onDependencyClick(sourceId, targetId);
      }
    });

    // Edge hover handlers for additional visual feedback
    cy.on('mouseover', 'edge', (event) => {
      const edge = event.target as EdgeSingular;
      // Highlight connected nodes
      const sourceNode = edge.source();
      const targetNode = edge.target();
      
      sourceNode.addClass('highlighted-source');
      targetNode.addClass('highlighted-target');
    });

    cy.on('mouseout', 'edge', (event) => {
      const edge = event.target as EdgeSingular;
      // Remove highlight from connected nodes
      const sourceNode = edge.source();
      const targetNode = edge.target();
      
      sourceNode.removeClass('highlighted-source');
      targetNode.removeClass('highlighted-target');
    });

    // Zoom controls
    cy.on('zoom', () => {
      // Could emit zoom level changes here if needed
    });
  }, [onTaskClick, onTaskHover, onDependencyClick, tasks, hoveredTask]);

  // Initialize Cytoscape instance
  useEffect(() => {
    if (!containerRef.current || cyRef.current) return;

    // Determine responsive node sizes based on screen width
    const getResponsiveNodeSize = () => {
      const width = window.innerWidth;
      if (width <= 480) {
        return { width: '60px', height: '45px', fontSize: '10px', maxWidth: '55px' };
      } else if (width <= 768) {
        return { width: '70px', height: '50px', fontSize: '11px', maxWidth: '65px' };
      } else {
        return { width: '80px', height: '60px', fontSize: '12px', maxWidth: '70px' };
      }
    };

    const nodeSize = getResponsiveNodeSize();

    const cy = cytoscape({
      container: containerRef.current,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': CHART_COLORS.node.default,
            'label': 'data(label)',
            'text-valign': 'center',
            'text-halign': 'center',
            'color': '#333',
            'font-size': nodeSize.fontSize,
            'font-weight': 'bold',
            'width': nodeSize.width,
            'height': nodeSize.height,
            'shape': 'roundrectangle',
            'border-width': '2px',
            'border-color': '#666',
            'text-wrap': 'wrap',
            'text-max-width': nodeSize.maxWidth,
          }
        },
        {
          selector: 'node.critical-path',
          style: {
            'border-color': CHART_COLORS.criticalPath.border,
            'border-width': '3px',
            'background-color': CHART_COLORS.criticalPath.background,
          }
        },
        {
          selector: 'node.completed',
          style: {
            'background-color': CHART_COLORS.status.completed,
            'border-color': CHART_COLORS.status.completedBorder,
          }
        },
        {
          selector: 'node.in-progress',
          style: {
            'background-color': CHART_COLORS.status.inProgress,
            'border-color': CHART_COLORS.status.inProgressBorder,
          }
        },
        {
          selector: 'node.not-started',
          style: {
            'background-color': CHART_COLORS.status.notStarted,
            'border-color': CHART_COLORS.status.notStartedBorder,
          }
        },
        {
          selector: 'node.blocked',
          style: {
            'background-color': CHART_COLORS.status.blocked,
            'border-color': CHART_COLORS.status.blockedBorder,
          }
        },
        {
          selector: 'edge',
          style: {
            'width': window.innerWidth <= 768 ? 1.5 : 2,
            'line-color': CHART_COLORS.edge.default,
            'target-arrow-color': CHART_COLORS.edge.default,
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'label': 'data(label)',
            'font-size': window.innerWidth <= 768 ? '9px' : '10px',
            'text-rotation': 'autorotate',
          }
        },
        {
          selector: 'edge.critical-path',
          style: {
            'line-color': CHART_COLORS.criticalPath.edge,
            'target-arrow-color': CHART_COLORS.criticalPath.edge,
            'width': window.innerWidth <= 768 ? 2.5 : 3,
          }
        },
        {
          selector: 'node.highlighted-source',
          style: {
            'border-color': CHART_COLORS.highlight.source,
            'border-width': '4px',
          }
        },
        {
          selector: 'node.highlighted-target',
          style: {
            'border-color': CHART_COLORS.highlight.target,
            'border-width': '4px',
          }
        }
      ],
      layout: {
        name: 'preset'
      },
      zoomingEnabled: true,
      panningEnabled: true,
      boxSelectionEnabled: false,
      selectionType: 'single',
      // Enhanced touch support
      touchTapThreshold: 8,
      desktopTapThreshold: 4,
    });

    cyRef.current = cy;
    setupEventHandlers(cy);

    // Handle window resize for responsive updates
    const handleResize = () => {
      if (cyRef.current) {
        const newNodeSize = getResponsiveNodeSize();
        cyRef.current.style()
          .selector('node')
          .style({
            'width': newNodeSize.width,
            'height': newNodeSize.height,
            'font-size': newNodeSize.fontSize,
            'text-max-width': newNodeSize.maxWidth,
          })
          .update();
        
        cyRef.current.style()
          .selector('edge')
          .style({
            'width': window.innerWidth <= 768 ? 1.5 : 2,
            'font-size': window.innerWidth <= 768 ? '9px' : '10px',
          })
          .update();
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (cyRef.current) {
        cyRef.current.destroy();
        cyRef.current = null;
      }
    };
  }, [setupEventHandlers]);

  // Zoom control methods
  const zoomIn = useCallback(() => {
    if (cyRef.current) {
      cyRef.current.zoom(cyRef.current.zoom() * 1.2);
    }
  }, []);

  const zoomOut = useCallback(() => {
    if (cyRef.current) {
      cyRef.current.zoom(cyRef.current.zoom() * 0.8);
    }
  }, []);

  const resetZoom = useCallback(() => {
    if (cyRef.current) {
      cyRef.current.fit();
    }
  }, []);

  // Apply zoom level from settings
  useEffect(() => {
    if (cyRef.current && settings.zoomLevel !== cyRef.current.zoom()) {
      cyRef.current.zoom(settings.zoomLevel);
    }
  }, [settings.zoomLevel]);

  return (
    <div className="pert-chart-container">
      {/* Chart Controls */}
      <div className="chart-controls">
        <button onClick={zoomIn} title="Zoom In">
          +
        </button>
        <button onClick={zoomOut} title="Zoom Out">
          -
        </button>
        <button onClick={resetZoom} title="Fit to Screen">
          ⌂
        </button>
      </div>
      
      {/* Main Chart Area */}
      {tasks.length === 0 ? (
        <div className="pert-chart-empty">
          <h3>No Tasks Available</h3>
          <p>Add tasks to your project to see the PERT chart visualization.</p>
        </div>
      ) : (
        <>
          {/* Cytoscape Container */}
          <div 
            ref={containerRef} 
            className="cytoscape-container"
            style={{ 
              width: '100%', 
              height: '600px',
              border: '1px solid #ccc',
              borderRadius: '4px',
            }}
          />
          
          {/* Task Tooltip */}
          {hoveredTask && tooltipPosition && (
            <div 
              className="task-tooltip"
              style={{
                left: tooltipPosition.x,
                top: tooltipPosition.y,
              }}
            >
              <div className="task-name">{hoveredTask.name}</div>
              <div className="task-details">
                {getTaskDetails(hoveredTask).split('\n').map((line, index) => (
                  <div key={index}>{line}</div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PERTChart;