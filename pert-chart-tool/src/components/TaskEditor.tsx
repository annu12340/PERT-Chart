import React, { useState } from 'react';
import type { Task, TaskStatus } from '../types';
import { TaskStatus as TaskStatusEnum } from '../types';
import { ColorTheme } from '../config/colors';
import './TaskEditor.css';

interface TaskEditorProps {
  task: Task;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  onClose: () => void;
}

export const TaskEditor: React.FC<TaskEditorProps> = ({
  task,
  onTaskUpdate,
  onClose,
}) => {
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [progress, setProgress] = useState<number>(task.progress);

  const handleStatusChange = (newStatus: TaskStatus) => {
    setStatus(newStatus);
    
    // Auto-update progress based on status
    let newProgress = progress;
    if (newStatus === TaskStatusEnum.NOT_STARTED) {
      newProgress = 0;
    } else if (newStatus === TaskStatusEnum.COMPLETED) {
      newProgress = 100;
    }
    
    setProgress(newProgress);
    
    // Apply changes immediately
    onTaskUpdate(task.id, { 
      status: newStatus, 
      progress: newProgress 
    });
  };

  const handleProgressChange = (newProgress: number) => {
    setProgress(newProgress);
    
    // Auto-update status based on progress
    let newStatus = status;
    if (newProgress === 0 && status !== TaskStatusEnum.BLOCKED) {
      newStatus = TaskStatusEnum.NOT_STARTED;
    } else if (newProgress === 100) {
      newStatus = TaskStatusEnum.COMPLETED;
    } else if (newProgress > 0 && newProgress < 100 && status === TaskStatusEnum.NOT_STARTED) {
      newStatus = TaskStatusEnum.IN_PROGRESS;
    }
    
    setStatus(newStatus);
    
    // Apply changes immediately
    onTaskUpdate(task.id, { 
      status: newStatus, 
      progress: newProgress 
    });
  };

  const getStatusDisplayName = (status: TaskStatus): string => {
    switch (status) {
      case TaskStatusEnum.NOT_STARTED:
        return 'Not Started';
      case TaskStatusEnum.IN_PROGRESS:
        return 'In Progress';
      case TaskStatusEnum.COMPLETED:
        return 'Completed';
      case TaskStatusEnum.BLOCKED:
        return 'Blocked';
      default:
        return status;
    }
  };

  const getStatusColor = (status: TaskStatus): string => {
    return ColorTheme.getStatusColor(status);
  };

  return (
    <div className="task-editor-overlay" onClick={onClose}>
      <div className="task-editor" onClick={(e) => e.stopPropagation()}>
        <div className="task-editor-header">
          <h3>Edit Task: {task.name}</h3>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>
        
        <div className="task-editor-content">
          <div className="task-info">
            <div className="info-row">
              <label>Duration:</label>
              <span>{task.duration} days</span>
            </div>
            <div className="info-row">
              <label>Team:</label>
              <span>{task.teamId}</span>
            </div>
            <div className="info-row">
              <label>Dependencies:</label>
              <span>{task.dependencies.length > 0 ? task.dependencies.join(', ') : 'None'}</span>
            </div>
          </div>

          <div className="status-section">
            <div className="form-group">
              <label htmlFor="status-select">Status:</label>
              <select
                id="status-select"
                value={status}
                onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                className="status-dropdown"
                style={{ borderColor: getStatusColor(status) }}
              >
                <option value={TaskStatusEnum.NOT_STARTED}>
                  {getStatusDisplayName(TaskStatusEnum.NOT_STARTED)}
                </option>
                <option value={TaskStatusEnum.IN_PROGRESS}>
                  {getStatusDisplayName(TaskStatusEnum.IN_PROGRESS)}
                </option>
                <option value={TaskStatusEnum.COMPLETED}>
                  {getStatusDisplayName(TaskStatusEnum.COMPLETED)}
                </option>
                <option value={TaskStatusEnum.BLOCKED}>
                  {getStatusDisplayName(TaskStatusEnum.BLOCKED)}
                </option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="progress-input">Progress: {progress}%</label>
              <input
                id="progress-input"
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => handleProgressChange(parseInt(e.target.value))}
                className="progress-slider"
                disabled={status === TaskStatusEnum.COMPLETED}
              />
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ 
                    width: `${progress}%`,
                    backgroundColor: getStatusColor(status)
                  }}
                />
              </div>
            </div>
          </div>

          <div className="status-indicator">
            <div 
              className="status-badge"
              style={{ backgroundColor: getStatusColor(status) }}
            >
              {getStatusDisplayName(status)}
            </div>
          </div>
        </div>

        <div className="task-editor-footer">
          <button className="save-button" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskEditor;