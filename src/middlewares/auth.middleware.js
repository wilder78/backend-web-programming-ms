const { verifyToken } = require('../utils/jwt.utils');

const verifyAuthToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      ok: false,
      message: 'Acceso denegado: token no proporcionado',
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      ok: false,
      message: 'Acceso denegado: formato de token inválido',
    });
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        ok: false,
        message: 'El token ha expirado, inicia sesión nuevamente',
      });
    }

    return res.status(401).json({
      ok: false,
      message: 'Token inválido',
    });
  }
};

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        ok: false,
        message: 'Usuario no autenticado',
      });
    }

    if (!allowedRoles.includes(req.user.id_rol)) {
      return res.status(403).json({
        ok: false,
        message: 'No tienes permisos para acceder a este recurso',
      });
    }

    return next();
  };
};

module.exports = {
  verifyAuthToken,
  authorizeRoles,
};
