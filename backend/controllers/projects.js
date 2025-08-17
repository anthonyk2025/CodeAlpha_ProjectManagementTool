import Project from '../models/Project.js';
import User from '../models/User.js';

export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    // ✅ THE FIX: We explicitly define the new project object here.
    // This guarantees that the object returned to the frontend will always have the columns array.
    const newProjectData = {
      name,
      description,
      owner: req.user.id,
      members: [req.user.id],
      columns: ['To Do', 'In Progress', 'Done'] // Explicitly include the default columns
    };

    const project = await Project.create(newProjectData);
    
    // Send the complete project object back as the response.
    res.status(201).json(project);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

export const myProjects = async (req, res) => {
  const projects = await Project.find({ $or: [{ owner: req.user.id }, { members: req.user.id }] }).sort('-createdAt');
  res.json(projects);
};

export const getProject = async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('owner', 'name email')
    .populate('members', 'name email _id'); 

  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }
  
  res.json(project);
};

export const addMember = async (req, res) => {
  try {
    const { email } = req.body;
    const { projectId } = req.params;
    const userToAdd = await User.findOne({ email });
    if (!userToAdd) return res.status(404).json({ message: 'User not found' });
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.members.some(memberId => memberId.equals(userToAdd._id))) {
      return res.status(400).json({ message: 'User is already a member' });
    }
    project.members.push(userToAdd._id);
    await project.save();
    const updatedProject = await Project.findById(projectId)
        .populate('owner', 'name email')
        .populate('members', 'name email _id');
    res.status(200).json(updatedProject);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

export const updateProject = async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(project);
};

export const deleteProject = async (req, res) => {
  await Project.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
};