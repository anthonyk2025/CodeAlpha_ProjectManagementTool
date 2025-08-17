import React, { useState, useEffect } from 'react';
import { api } from '../api.js';
import CommentList from './CommentList.jsx';

export default function TaskModal({ onClose, projectId, task, members }) {
  // --- All existing state and logic remains the same ---
  const isEdit = !!task;
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [status, setStatus] = useState(task?.status || 'To Do');
  const [dueDate, setDueDate] = useState(task?.dueDate?.slice(0, 10) || '');
  const [err, setErr] = useState('');
  const [assigneeName, setAssigneeName] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [assignedToId, setAssignedToId] = useState(task?.assignees?.[0]?._id || null);

  useEffect(() => {
    const assigneeObject = task?.assignees?.[0];
    const assigneeId = assigneeObject?._id;

    if (isEdit && assigneeId && members?.length > 0) {
      const foundMember = members.find(m => m._id === assigneeId);
      if (foundMember) {
        setAssigneeName(foundMember.name);
        setAssignedToId(foundMember._id);
      }
    } else if (isEdit && !assigneeId) {
      setAssigneeName('');
    }
  }, [isEdit, task, members]);

  const handleAssigneeChange = (e) => {
    const value = e.target.value;
    setAssigneeName(value);
    setAssignedToId(null);
    setSuggestions(value.length > 0 ? members.filter(m => m.name.toLowerCase().includes(value.toLowerCase())) : []);
  };

  const handleSuggestionClick = (member) => {
    setAssigneeName(member.name);
    setAssignedToId(member._id);
    setSuggestions([]);
  };

  const handleSave = async (e) => {
    e.preventDefault(); // Use form submission
    let finalAssigneeId = assignedToId;
    if (!finalAssigneeId && assigneeName.trim()) {
      const memberMatch = members.find(m => m.name.toLowerCase() === assigneeName.toLowerCase().trim());
      if (memberMatch) finalAssigneeId = memberMatch._id;
    }

    const body = { 
      title, description, status, dueDate, 
      assignees: finalAssigneeId ? [finalAssigneeId] : [], 
      project: projectId 
    };

    try {
      if (isEdit) {
        await api(`/tasks/${task._id}`, { method: 'PUT', body: JSON.stringify(body) });
      } else {
        await api('/tasks', { method: 'POST', body: JSON.stringify(body) });
      }
      onClose();
    } catch (e) { 
      setErr(e.message); 
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api(`/tasks/${task._id}`, { method: 'DELETE' });
        onClose();
      } catch (err) {
        setErr(err.message || 'Failed to delete task');
      }
    }
  };

  const isFormValid = title.trim() !== '';

  // A common UX pattern: close modal on overlay click
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <header className="modal-header">
          <h3>{isEdit ? 'Edit Task' : 'New Task'}</h3>
          <button className="modal-close-btn" onClick={onClose}>&times;</button>
        </header>

        <form onSubmit={handleSave}>
          <div className="modal-body">
            {err && <p style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{err}</p>}
            <div className="form-grid">
              <div className="form-group" style={{ gridColumn: '1 / -1' }}> {/* Title spans full width */}
                <label htmlFor="taskTitle">Title</label>
                <input id="taskTitle" className="form-input" value={title} onChange={e => setTitle(e.target.value)} required />
              </div>

              <div className="form-group">
                <label htmlFor="taskStatus">Status</label>
                <select id="taskStatus" className="form-input" value={status} onChange={e => setStatus(e.target.value)}>
                  <option>To Do</option>
                  <option>In Progress</option>
                  <option>Done</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="taskDueDate">Due Date</label>
                <input id="taskDueDate" className="form-input" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '1.25rem' }}>
              <label htmlFor="taskDescription">Description</label>
              <textarea id="taskDescription" className="form-input" rows="4" value={description} onChange={e => setDescription(e.target.value)} />
            </div>

            <div className="form-group" style={{ marginTop: '1.25rem' }}>
              <label htmlFor="taskAssignee">Assign to</label>
              <input
                id="taskAssignee"
                className="form-input"
                type="text"
                value={assigneeName}
                onChange={handleAssigneeChange}
                placeholder="Search by member name..."
                autoComplete="off"
              />
              {suggestions.length > 0 && (
                <ul className="suggestions-list">
                  {suggestions.map(member => (
                    <li key={member._id} onClick={() => handleSuggestionClick(member)}>{member.name}</li>
                  ))}
                </ul>
              )}
            </div>
            
            {isEdit && (
              <div className="comments-section">
                <label>Comments</label>
                <CommentList taskId={task._id} />
              </div>
            )}
          </div>

          <footer className="modal-footer">
            {isEdit && <button type="button" className="btn danger" onClick={handleDelete} style={{ marginRight: 'auto' }}>Delete Task</button>}
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary" disabled={!isFormValid}>
              {isEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}