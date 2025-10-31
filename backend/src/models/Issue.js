const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title: { type: String, required: true },
  description: String,
  status: { type: String, enum: ['Open','In-Progress','Resolved','Closed'], default: 'Open' },
  priority: { type: String, enum: ['Low','Medium','High','Critical'], default: 'Medium' },
  assigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  labels: [String],
  attachments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Attachment' }],
  dueDate: Date,
  history: [{ action: String, by: mongoose.Schema.Types.ObjectId, at: Date, details: String }],
  voiceSummary: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

issueSchema.index({ title: 'text', description: 'text', labels: 'text' });

module.exports = mongoose.model('Issue', issueSchema);


