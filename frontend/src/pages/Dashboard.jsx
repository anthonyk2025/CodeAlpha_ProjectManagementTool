import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    api('/projects')
      .then(setProjects)
      .catch(err => console.error("Failed to fetch projects:", err))
      .finally(() => setIsLoading(false));
  }, []);

  const addProject = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    const newProject = await api('/projects', { 
      method: 'POST', 
      body: JSON.stringify({ name, description: desc }) 
    });
    
    setProjects([newProject, ...projects]);
    setName(''); 
    setDesc('');
  };

  return (
    <div className="container" style={{paddingTop: '2rem', paddingBottom: '2rem'}}>
      {/* Section 1: Create Project Form */}
      <header className="dashboard-header card">
        <h2>Create a New Project</h2>
        <form onSubmit={addProject} className="create-project-form">
          <div className="create-project-form-fields">
            <div>
              <label htmlFor="projectName">Project Name</label>
              <input
                id="projectName"
                className="form-input"
                placeholder="e.g., Q4 Marketing Campaign"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="projectDesc">Description</label>
              <input
                id="projectDesc"
                className="form-input"
                placeholder="A short description of the project's goal"
                value={desc}
                onChange={e => setDesc(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn primary">Create Project</button>
        </form>
      </header>

      {/* Section 2: Project List */}
      <h2 className="project-grid-title">Your Projects</h2>

      {isLoading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading your projects...</p>
      ) : (
        <>
          {projects.length > 0 ? (
            <div className="project-grid">
              {projects.map(p => (
                <Link key={p._id} to={`/project/${p._id}`} className="card project-card">
                  <h3>{p.name}</h3>
                  <p>{p.description || 'No description provided.'}</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <p style={{ fontSize: '1.2rem', fontWeight: '500' }}>No projects found.</p>
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                Use the form above to create your first Kanban board!
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}