import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title: { type: String, required: true },
  description: String,
  status: { type: String, default: 'To Do' },
  assignees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  dueDate: Date,
  labels: [String],
  order: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Task', TaskSchema);
