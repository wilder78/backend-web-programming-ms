const Usuario = require('../models/users.models');
const { hashPassword, comparePassword } = require('../utils/password.utils');
const { generateToken } = require('../utils/jwt.utils');

const sanitizeUser = (usuario) => {
  const data = usuario.toJSON();
  delete data.contrasena_hash;
  return data;
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const correo = String(req.body.correo_electronico).trim().toLowerCase();
    const { contrasena } = req.body;

    const usuario = await Usuario.findOne({
      where: { correo_electronico: correo },
    });

    if (!usuario) {
      return res.status(401).json({
        ok: false,
        message: 'Credenciales inválidas',
      });
    }

    if (usuario.estado !== 'activo') {
      return res.status(403).json({
        ok: false,
        message: `La cuenta se encuentra en estado "${usuario.estado}"`,
      });
    }

    const isPasswordValid = await comparePassword(
      contrasena,
      usuario.contrasena_hash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        ok: false,
        message: 'Credenciales inválidas',
      });
    }

    const token = generateToken({
      id_usuario: usuario.id_usuario,
      id_rol: usuario.id_rol,
      correo_electronico: usuario.correo_electronico,
    });

    return res.status(200).json({
      ok: true,
      message: 'Inicio de sesión exitoso',
      token,
      data: sanitizeUser(usuario),
    });
  } catch (error) {
    console.error('Error en auth.controllers (login):', error);
    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor',
    });
  }
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { id_rol, correo_electronico, contrasena } = req.body;

    const passwordHash = await hashPassword(contrasena);

    const nuevoUsuario = await Usuario.create({
      id_rol: Number(id_rol),
      correo_electronico: String(correo_electronico).trim().toLowerCase(),
      contrasena_hash: passwordHash,
      estado: 'activo',
    });

    const token = generateToken({
      id_usuario: nuevoUsuario.id_usuario,
      id_rol: nuevoUsuario.id_rol,
      correo_electronico: nuevoUsuario.correo_electronico,
    });

    return res.status(201).json({
      ok: true,
      message: 'Usuario registrado correctamente',
      token,
      data: sanitizeUser(nuevoUsuario),
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        ok: false,
        message: 'El correo electrónico ya está registrado',
      });
    }

    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({
        ok: false,
        message: 'El id_rol especificado no existe',
      });
    }

    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        ok: false,
        message: 'Datos de registro inválidos',
        errors: error.errors.map((err) => err.message),
      });
    }

    console.error('Error en auth.controllers (register):', error);
    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor',
    });
  }
};

// GET /api/auth/me (requiere verifyAuthToken)
const me = async (req, res) => {
  try {
    const usuario = await Usuario.scope('sinContrasena').findByPk(
      req.user.id_usuario
    );

    if (!usuario) {
      return res.status(404).json({
        ok: false,
        message: 'Usuario no encontrado',
      });
    }

    return res.status(200).json({
      ok: true,
      data: usuario,
    });
  } catch (error) {
    console.error('Error en auth.controllers (me):', error);
    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor',
    });
  }
};

module.exports = {
  login,
  register,
  me,
};
