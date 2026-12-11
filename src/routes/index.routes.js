const { Router } = require('express');
const authRoutes = require('./api/auth.routes');
const userRoutes = require('./api/user.routes');

const router = Router();

// Registro centralizado de rutas de la API (/api/...)
router.use('/auth', authRoutes);
router.use('/users', userRoutes);

module.exports = router;
