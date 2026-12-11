const { Router } = require('express');
const { login, register, me } = require('../../controllers/auth.controllers');
const { verifyAuthToken } = require('../../middlewares/auth.middleware');
const {
  loginValidationRules,
  registerValidationRules,
  handleValidationErrors,
} = require('../../middlewares/validate.middleware');

const router = Router();

// POST /api/auth/login - Iniciar sesión y obtener JWT
router.post('/login', loginValidationRules, handleValidationErrors, login);

// POST /api/auth/register - Registrar usuario y obtener JWT
router.post(
  '/register',
  registerValidationRules,
  handleValidationErrors,
  register
);

// GET /api/auth/me - Obtener perfil del usuario autenticado
router.get('/me', verifyAuthToken, me);

module.exports = router;
