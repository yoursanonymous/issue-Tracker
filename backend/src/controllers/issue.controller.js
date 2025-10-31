const Issue = require('../models/Issue');
const Attachment = require('../models/Attachment');
const Comment = require('../models/Comment');

exports.createIssue = async (req, res, next) => {
  try {
    const body = { ...req.body, reporterId: req.user.id };
    const issue = await Issue.create(body);
    await Issue.populate(issue, { path: 'reporterId', select: 'name email' });
    res.status(201).json(issue);
  } catch (err) { next(err); }
}

exports.getIssues = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.projectId) filter.projectId = req.query.projectId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.assigneeId) filter.assigneeId = req.query.assigneeId;
    
    const issues = await Issue.find(filter)
      .populate('assigneeId', 'name email')
      .populate('reporterId', 'name email')
      .populate('projectId', 'name key')
      .sort({ createdAt: -1 });
    res.json(issues);
  } catch (err) { next(err); }
}

exports.getIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('assigneeId', 'name email')
      .populate('reporterId', 'name email')
      .populate('projectId', 'name key')
      .populate('attachments');
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    
    const comments = await Comment.find({ issueId: req.params.id })
      .populate('authorId', 'name email')
      .sort({ createdAt: 1 });
    
    res.json({ issue, comments });
  } catch (err) { next(err); }
}

exports.updateIssue = async (req, res, next) => {
  try {
    const updates = req.body;
    updates.updatedAt = new Date();
    
    if (Object.keys(updates).some(k => ['status', 'priority', 'assigneeId'].includes(k))) {
      updates.$push = {
        history: {
          action: 'Updated',
          by: req.user.id,
          at: new Date(),
          details: JSON.stringify(updates)
        }
      };
    }
    
    const issue = await Issue.findByIdAndUpdate(req.params.id, updates, { new: true })
      .populate('assigneeId', 'name email')
      .populate('reporterId', 'name email');
    
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    res.json(issue);
  } catch (err) { next(err); }
}

exports.attachFile = async (req, res, next) => {
  try {
    const issueId = req.params.id;
    const file = req.file;
    if (!file) return res.status(400).json({ message: 'No file' });
    
    const att = await Attachment.create({
      issueId,
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
      url: `/uploads/${file.filename}`,
      uploadedBy: req.user.id
    });
    
    await Issue.findByIdAndUpdate(issueId, { $push: { attachments: att._id } });
    res.status(201).json(att);
  } catch (err) { next(err); }
}

exports.addComment = async (req, res, next) => {
  try {
    const comment = await Comment.create({
      issueId: req.params.id,
      authorId: req.user.id,
      content: req.body.content
    });
    await Comment.populate(comment, { path: 'authorId', select: 'name email' });
    res.status(201).json(comment);
  } catch (err) { next(err); }
}


