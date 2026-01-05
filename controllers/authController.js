const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../config/logger');
const { register, login, emailOnly, changePassword } = require('../validators/authValidator');
const { send } = require('../utils/email');

// helper token makers
const signAccess = (user) => jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
const signRefresh = (user) => jwt.sign({ sub: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
const signVerify = (user) => jwt.sign({ sub: user._id }, process.env.JWT_VERIFY_SECRET, { expiresIn: '1d' });

exports.register = async (req, res, next) => {
  try {
    const { error, value } = register.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const exists = await User.findOne({ email: value.email });
    if (exists) return res.status(409).json({ message: 'Email already used' });

    const hash = await bcrypt.hash(value.password, 10);
    const user = await User.create({ name: value.name, email: value.email, passwordHash: hash });

    const verifyToken = signVerify(user);
    logger.info(`User registered: ${user.email}`);

    // Send verification email
    try {
      await send({
        to: user.email,
        subject: 'Verify your email',
        text: `Please verify your email using this token: ${verifyToken}`,
        html: `<p>Please verify your email using this token:</p><p><strong>${verifyToken}</strong></p>`
      });
    } catch (emailErr) {
      logger.warn('Failed to send verification email', emailErr);
      // Continue anyway - token is returned in response
    }

    res.status(201).json({ message: 'Registered. Verify your email.', verifyToken });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { error, value } = login.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const user = await User.findOne({ email: value.email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(value.password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const accessToken = signAccess(user);
    const refreshToken = signRefresh(user);
    user.refreshToken = refreshToken;
    await user.save();

    res.json({ accessToken, refreshToken });
  } catch (err) { next(err); }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: 'No token' });

    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.sub);
    if (!user || user.refreshToken !== token) return res.status(401).json({ message: 'Invalid token' });

    const accessToken = signAccess(user);
    const refreshToken = signRefresh(user);
    user.refreshToken = refreshToken;
    await user.save();

    res.json({ accessToken, refreshToken });
  } catch (err) { next(err); }
};

exports.logout = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: 'No token' });

    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.sub);
    if (user) {
      user.refreshToken = null;
      await user.save();
    }
    res.json({ message: 'Logged out' });
  } catch (err) { next(err); }
};

exports.verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: 'No token' });
    const payload = jwt.verify(token, process.env.JWT_VERIFY_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return res.status(400).json({ message: 'Invalid token' });
    user.isVerified = true;
    await user.save();
    res.json({ message: 'Verified' });
  } catch (err) { next(err); }
};

// forgot/change password (simplified)
exports.forgotPassword = async (req, res, next) => {
  try {
    const { error, value } = emailOnly.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    const user = await User.findOne({ email: value.email });
    if (!user) return res.status(200).json({ message: 'If user exists, reset sent' });

    const token = jwt.sign({ sub: user._id }, process.env.JWT_VERIFY_SECRET, { expiresIn: '1h' });

    // Send password reset email
    try {
      await send({
        to: user.email,
        subject: 'Reset your password',
        text: `Use this token to reset your password: ${token}`,
        html: `<p>Use this token to reset your password:</p><p><strong>${token}</strong></p>`
      });
    } catch (emailErr) {
      logger.warn('Failed to send password reset email', emailErr);
    }

    res.json({ message: 'If user exists, reset sent' });
  } catch (err) { next(err); }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { error, value } = changePassword.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const user = await User.findById(req.user._id);
    const ok = await bcrypt.compare(value.oldPassword, user.passwordHash);
    if (!ok) return res.status(403).json({ message: 'Old password wrong' });

    user.passwordHash = await bcrypt.hash(value.newPassword, 10);
    await user.save();
    res.json({ message: 'Password changed' });
  } catch (err) { next(err); }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ message: 'Missing token or new password' });

    const payload = jwt.verify(token, process.env.JWT_VERIFY_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return res.status(400).json({ message: 'Invalid token' });

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password reset successfully' });
  } catch (err) { next(err); }
};