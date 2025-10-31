const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.verifyAccess = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'Missing auth' });
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub, roles: payload.roles };
    next();
  } catch (err) { return res.status(401).json({ message: 'Invalid token' }); }
}

exports.requireRole = (roles) => (req, res, next) => {
  if (!req.user) return res.status(401).end();
  const has = req.user.roles && req.user.roles.some(r => roles.includes(r));
  if (!has) return res.status(403).json({ message: 'Forbidden' });
  next();
}


