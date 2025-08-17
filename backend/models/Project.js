import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  columns: {
    type: [String],
    default: ['To Do', 'In Progress', 'Done']
  }
}, { timestamps: true });

export default mongoose.model('Project', ProjectSchema);
