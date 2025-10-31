const DailyLog = require('../models/DailyLog');

exports.createOrUpdateLog = async (req, res, next) => {
  try {
    const { date, entries } = req.body;
    const log = await DailyLog.findOneAndUpdate(
      { userId: req.user.id, date },
      { userId: req.user.id, date, entries },
      { upsert: true, new: true }
    ).populate('entries.projectId', 'name key').populate('entries.issueId', 'title status');
    res.json(log);
  } catch (err) { next(err); }
}

exports.getMyLogs = async (req, res, next) => {
  try {
    const logs = await DailyLog.find({ userId: req.user.id })
      .populate('entries.projectId', 'name key')
      .populate('entries.issueId', 'title status')
      .sort({ date: -1 });
    res.json(logs);
  } catch (err) { next(err); }
}

exports.getLogByDate = async (req, res, next) => {
  try {
    const log = await DailyLog.findOne({ userId: req.user.id, date: req.params.date })
      .populate('entries.projectId', 'name key')
      .populate('entries.issueId', 'title status');
    
    if (!log) return res.status(404).json({ message: 'Log not found' });
    res.json(log);
  } catch (err) { next(err); }
}


