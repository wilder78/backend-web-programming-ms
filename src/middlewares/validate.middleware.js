const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      ok: false,
      message: 'Errores de validación en los datos enviados',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }

  return next();
};

const loginValidationRules = [
  body('correo_electronico')
    .trim()
    .notEmpty()
    .withMessage('El correo electrónico es obligatorio')
    .isEmail()
    .withMessage('Debe ingresar un correo electrónico válido')
    .normalizeEmail(),
  body('contrasena')
    .notEmpty()
    .withMessage('La contraseña es obligatoria')
    .isString()
    .withMessage('La contraseña debe ser texto'),
];

const registerValidationRules = [
  body('id_rol')
    .notEmpty()
    .withMessage('El campo id_rol es obligatorio')
    .isInt({ min: 1 })
    .withMessage('El campo id_rol debe ser un entero positivo')
    .toInt(),
  body('correo_electronico')
    .trim()
    .notEmpty()
    .withMessage('El correo electrónico es obligatorio')
    .isEmail()
    .withMessage('Debe ingresar un correo electrónico válido')
    .isLength({ max: 150 })
    .withMessage('El correo electrónico no puede exceder 150 caracteres')
    .normalizeEmail(),
  body('contrasena')
    .notEmpty()
    .withMessage('La contraseña es obligatoria')
    .isString()
    .withMessage('La contraseña debe ser texto')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
];

module.exports = {
  handleValidationErrors,
  loginValidationRules,
  registerValidationRules,
};
