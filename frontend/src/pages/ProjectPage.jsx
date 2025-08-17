import React, { useEffect, useMemo, useState, useRef } from 'react'; // Import useRef
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import { createSocket } from '../socket.js';
import TaskModal from '../components/TaskModal.jsx';

// A simple Calendar Icon component for visual flair
const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);

export default function ProjectPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [addMemberError, setAddMemberError] = useState('');

  const addMemberRef = useRef(null); // Create a ref for the popover element

  // ✅ HOOK FOR "CLICK OUTSIDE TO CLOSE" POPOVER
  useEffect(() => {
    function handleClickOutside(event) {
      if (addMemberRef.current && !addMemberRef.current.contains(event.target)) {
        setShowAddMember(false);
        setAddMemberError('');
      }
    }
    // Bind the event listener
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      // Unbind the event listener on clean up
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [addMemberRef]);

  // HOOK 1: Handles initial data fetching.
  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      api(`/projects/${id}`),
      api(`/tasks/project/${id}`)
    ]).then(([projectData, tasksData]) => {
      setProject(projectData);
      setTasks(tasksData);
    }).catch(err => {
      setError(err.message || 'Failed to load project data.');
    }).finally(() => {
      setIsLoading(false);
    });
  }, [id]);

  // HOOK 2: Handles the real-time socket connection.
  useEffect(() => {
    if (!project) return;
    const token = localStorage.getItem('token');
    const socket = createSocket(token);
    socket.emit('joinProject', id);
    const handleTaskCreated = (newTask) => setTasks(prev => [...prev, newTask]);
    const handleTaskUpdated = (updatedTask) => setTasks(prev => prev.map(t => t._id === updatedTask._id ? updatedTask : t));
    const handleTaskDeleted = (deletedTask) => setTasks(prev => prev.filter(t => t._id !== deletedTask._id));
    socket.on('taskCreated', handleTaskCreated);
    socket.on('taskUpdated', handleTaskUpdated);
    socket.on('taskDeleted', handleTaskDeleted);
    return () => {
      socket.emit('leaveProject', id);
      socket.off('taskCreated', handleTaskCreated);
      socket.off('taskUpdated', handleTaskUpdated);
      socket.off('taskDeleted', handleTaskDeleted);
      socket.close();
    };
  }, [id, project]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setAddMemberError('');
    if (!memberEmail) return;
    try {
      const updatedProject = await api(`/projects/${id}/members`, {
        method: 'POST', body: JSON.stringify({ email: memberEmail }),
      });
      setProject(updatedProject);
      setMemberEmail('');
      setShowAddMember(false);
    } catch (err) {
      setAddMemberError(err.message || 'Failed to add member');
    }
  };

  const groupedTasks = useMemo(() => {
    const groups = project && Array.isArray(project.columns) ? project.columns.reduce((acc, col) => ({ ...acc, [col]: [] }), {}) : {};
    tasks.forEach(t => { if (groups[t.status]) { groups[t.status].push(t); } });
    Object.values(groups).forEach(arr => arr.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
    return groups;
  }, [tasks, project]);

  if (isLoading) return <div className="container" style={{padding: '2rem'}}>Loading project board...</div>;
  if (error) return <div className="container" style={{padding: '2rem', color: 'var(--danger)'}}>{error}</div>;
  if (!project) return <div className="container" style={{padding: '2rem'}}>Project could not be found.</div>;

  return (
    <>
      <div className="container">
        <header className="project-header">
          <h2>{project.name}</h2>
          <div className="project-actions">
            
            {/* ✅ CORRECTED ADD MEMBER SECTION */}
            <div style={{ position: 'relative' }} ref={addMemberRef}>
              <button className="btn" onClick={() => setShowAddMember(s => !s)}>
                + Add Member
              </button>
              {showAddMember && (
                <div className="add-member-popover">
                  <form onSubmit={handleAddMember} className="add-member-form">
                    <input
                      type="email"
                      className="form-input"
                      placeholder="Member's email"
                      value={memberEmail}
                      onChange={(e) => setMemberEmail(e.target.value)}
                      required
                      autoFocus
                    />
                    <button type="submit" className="btn primary">Add</button>
                  </form>
                  {addMemberError && <p className="add-member-error">{addMemberError}</p>}
                </div>
              )}
            </div>
            
            <button className="btn primary" onClick={() => { setEditingTask(null); setModalOpen(true); }}>
              + New Task
            </button>
          </div>
        </header>
      </div>

      <div className="board-container">
        <div className="board">
          {project.columns && project.columns.map(col => (
            <section className="column" key={col}>
              <h3 className="column-title">{col}</h3>
              <div className="tasks-container">
                {groupedTasks[col]?.length > 0 ? (
                  groupedTasks[col].map(t => (
                    <article key={t._id} className="task-card" onClick={() => { setEditingTask(t); setModalOpen(true); }}>
                      <h4 className="task-title">{t.title}</h4>
                      <footer className="task-footer">
                        {t.dueDate && (
                          <span className="task-meta-item"><CalendarIcon />{new Date(t.dueDate).toLocaleDateString()}</span>
                        )}
                      </footer>
                    </article>
                  ))
                ) : (
                  <div className="task-empty-state">No tasks here</div>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
      
      {isModalOpen && <TaskModal onClose={() => setModalOpen(false)} projectId={id} task={editingTask} members={project.members} />}
    </>
  );
}