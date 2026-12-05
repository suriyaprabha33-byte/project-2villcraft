const crypto = require('crypto');
const jwt = require('jsonwebtoken');

let runtimeFallbackSecret = null;

const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim()) {
    return process.env.JWT_SECRET.trim();
  }
  if (process.env.NODE_ENV === 'production') {
    if (!runtimeFallbackSecret) {
      runtimeFallbackSecret = crypto.randomBytes(48).toString('hex');
      console.warn(
        '[Security] JWT_SECRET is not set in environment; generated an ephemeral runtime secret. Set JWT_SECRET in Render Environment Variables so sessions survive restarts.'
      );
    }
    return runtimeFallbackSecret;
  }
  return 'villcraft_dev_only_secret_change_in_env';
};

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}

module.exports = { signToken, verifyToken };
