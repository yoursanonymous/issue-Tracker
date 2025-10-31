const Project = require('../models/Project');
const Issue = require('../models/Issue');

exports.createProject = async (req, res, next) => {
  try {
    const body = { 
      ...req.body, 
      createdBy: req.user.id,
      members: [{ userId: req.user.id, role: 'Owner' }]
    };
    const project = await Project.create(body);
    res.status(201).json(project);
  } catch (err) { next(err); }
}

exports.getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ 'members.userId': req.user.id }).populate('createdBy', 'name email');
    res.json(projects);
  } catch (err) { next(err); }
}

exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate('createdBy', 'name email');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (err) { next(err); }
}

exports.getProjectIssues = async (req, res, next) => {
  try {
    const issues = await Issue.find({ projectId: req.params.id })
      .populate('assigneeId', 'name email')
      .populate('reporterId', 'name email');
    res.json(issues);
  } catch (err) { next(err); }
}


