const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

function signAccess(user) {
  return jwt.sign({ sub: user._id, roles: user.roles }, process.env.JWT_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRES || '15m' });
}
function signRefresh(user) {
  return jwt.sign({ sub: user._id }, process.env.REFRESH_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRES || '7d' });
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email in use' });
    const hash = await bcrypt.hash(password, 10);
    const u = await User.create({ name, email, passwordHash: hash });
    
    const access = signAccess(u);
    const refresh = signRefresh(u);
    res.cookie('refreshToken', refresh, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.status(201).json({ accessToken: access, user: { id: u._id, name: u.name, email: u.email, roles: u.roles } });
  } catch (err) { next(err); }
}

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const u = await User.findOne({ email });
    if (!u) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await u.comparePassword(password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const access = signAccess(u);
    const refresh = signRefresh(u);
    res.cookie('refreshToken', refresh, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ accessToken: access, user: { id: u._id, name: u.name, email: u.email, roles: u.roles } });
  } catch (err) { next(err); }
}

exports.refresh = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: 'No refresh token' });
    const payload = jwt.verify(token, process.env.REFRESH_SECRET);
    const u = await User.findById(payload.sub);
    if (!u) return res.status(401).json({ message: 'Invalid refresh' });
    const access = signAccess(u);
    res.json({ accessToken: access, user: { id: u._id, name: u.name, email: u.email, roles: u.roles } });
  } catch (err) { next(err); }
}

exports.logout = async (req, res) => {
  res.clearCookie('refreshToken', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
  res.json({ ok: true });
}


