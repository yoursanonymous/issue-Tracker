const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  issueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Issue' },
  yesterday: String,
  today: String,
  blockers: String,
  voiceSummary: String,
  audioAttachment: { type: mongoose.Schema.Types.ObjectId, ref: 'Attachment' }
});

const dailyLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  entries: [entrySchema]
});

dailyLogSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('DailyLog', dailyLogSchema);


