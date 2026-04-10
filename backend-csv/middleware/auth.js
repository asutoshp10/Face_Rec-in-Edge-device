const authMiddleware = (req, res, next) => {
  const authDisabled = process.env.AUTH_DISABLED === 'true';

  if (authDisabled) {
    return next();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  // Placeholder for JWT verification
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }

  next();
};

module.exports = authMiddleware;
