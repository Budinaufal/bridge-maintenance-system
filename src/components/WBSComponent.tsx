import React, { useState } from 'react';
import './WBSComponent.css';

interface WBSTask {
  id: string;
  name: string;
  status: 'pending' | 'in-progress' | 'completed';
  children?: WBSTask[];
}

interface WBSComponentProps {
  onTaskSelect?: (taskId: string) => void;
}

export const WBSComponent: React.FC<WBSComponentProps> = ({ onTaskSelect }) => {
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set(['root']));
  const [tasks, setTasks] = useState<WBSTask>({
    id: 'root',
    name: 'Bridge Maintenance',
    status: 'in-progress',
    children: [
      {
        id: 'inspection',
        name: 'Structural Inspection',
        status: 'completed',
        children: [
          { id: 'inspect-deck', name: 'Inspect Bridge Deck', status: 'completed' },
          { id: 'inspect-piers', name: 'Inspect Piers & Support', status: 'completed' },
          { id: 'inspect-cables', name: 'Inspect Cables', status: 'completed' },
        ],
      },
      {
        id: 'assessment',
        name: 'Damage Assessment',
        status: 'in-progress',
        children: [
          { id: 'assess-corrosion', name: 'Corrosion Analysis', status: 'in-progress' },
          { id: 'assess-cracks', name: 'Crack Detection', status: 'pending' },
          { id: 'assess-report', name: 'Generate Report', status: 'pending' },
        ],
      },
      {
        id: 'maintenance',
        name: 'Maintenance Work',
        status: 'pending',
        children: [
          { id: 'maint-cleaning', name: 'Surface Cleaning', status: 'pending' },
          { id: 'maint-repair', name: 'Structural Repair', status: 'pending' },
          { id: 'maint-coating', name: 'Protective Coating', status: 'pending' },
        ],
      },
      {
        id: 'testing',
        name: 'Testing & Verification',
        status: 'pending',
        children: [
          { id: 'test-load', name: 'Load Testing', status: 'pending' },
          { id: 'test-safety', name: 'Safety Verification', status: 'pending' },
        ],
      },
    ],
  });

  const toggleExpanded = (taskId: string) => {
    const newExpanded = new Set(expandedTasks);
    if (newExpanded.has(taskId)) {
      newExpanded.delete(taskId);
    } else {
      newExpanded.add(taskId);
    }
    setExpandedTasks(newExpanded);
  };

  const updateTaskStatus = (
    taskId: string,
    status: 'pending' | 'in-progress' | 'completed',
    currentTasks: WBSTask
  ): WBSTask => {
    if (currentTasks.id === taskId) {
      return { ...currentTasks, status };
    }
    if (currentTasks.children) {
      return {
        ...currentTasks,
        children: currentTasks.children.map((child) =>
          updateTaskStatus(taskId, status, child)
        ),
      };
    }
    return currentTasks;
  };

  const handleStatusChange = (taskId: string, newStatus: 'pending' | 'in-progress' | 'completed') => {
    const updated = updateTaskStatus(taskId, newStatus, tasks);
    setTasks(updated);
  };

  const handleTaskClick = (taskId: string) => {
    onTaskSelect?.(taskId);
  };

  const renderTask = (task: WBSTask, level: number = 0) => {
    const hasChildren = task.children && task.children.length > 0;
    const isExpanded = expandedTasks.has(task.id);

    return (
      <div key={task.id} className={`wbs-task level-${level}`}>
        <div className="wbs-task-content" onClick={() => handleTaskClick(task.id)}>
          {hasChildren && (
            <button
              className="expand-btn"
              onClick={(e) => {
                e.stopPropagation();
                toggleExpanded(task.id);
              }}
            >
              {isExpanded ? '▼' : '▶'}
            </button>
          )}
          {!hasChildren && <span className="expand-placeholder">•</span>}

          <span className={`status-indicator status-${task.status}`}></span>
          <span className="task-name">{task.name}</span>
          <span className="task-status">{task.status}</span>

          {task.id !== 'root' && (
            <div className="status-controls" onClick={(e) => e.stopPropagation()}>
              <select
                value={task.status}
                onChange={(e) =>
                  handleStatusChange(
                    task.id,
                    e.target.value as 'pending' | 'in-progress' | 'completed'
                  )
                }
                className="status-select"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          )}
        </div>

        {hasChildren && isExpanded && (
          <div className="wbs-children">
            {task.children!.map((child) => renderTask(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="wbs-container">
      <h2>Bridge Maintenance WBS</h2>
      <div className="wbs-tree">{renderTask(tasks)}</div>
    </div>
  );
};
