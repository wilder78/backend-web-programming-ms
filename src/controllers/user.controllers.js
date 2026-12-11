const Usuario = require('../models/users.models');
const { hashPassword } = require('../utils/password.utils');

const VALID_STATES = ['activo', 'inactivo', 'bloqueado'];

const sanitizeUser = (usuario) => {
  const data = usuario.toJSON();
  delete data.contrasena_hash;
  return data;
};

const parseUserId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const handleSequelizeError = (error, res) => {
  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      ok: false,
      message: 'El correo electrónico ya está registrado',
    });
  }

  if (error.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      ok: false,
      message: 'Error de integridad referencial: verifica el id_rol o registros asociados',
    });
  }

  if (error.name === 'SequelizeValidationError') {
    return res.status(400).json({
      ok: false,
      message: 'Datos de usuario inválidos',
      errors: error.errors.map((err) => err.message),
    });
  }

  console.error('Error en user.controllers:', error);
  return res.status(500).json({
    ok: false,
    message: 'Error interno del servidor',
  });
};

// GET / - Obtener todos los usuarios
const getAllUsers = async (req, res) => {
  try {
    const where = {};

    if (req.query.estado) {
      if (!VALID_STATES.includes(req.query.estado)) {
        return res.status(400).json({
          ok: false,
          message: `Estado inválido. Valores permitidos: ${VALID_STATES.join(', ')}`,
        });
      }
      where.estado = req.query.estado;
    }

    if (req.query.id_rol !== undefined) {
      const idRol = parseUserId(req.query.id_rol);
      if (!idRol) {
        return res.status(400).json({
          ok: false,
          message: 'El parámetro id_rol debe ser un entero positivo',
        });
      }
      where.id_rol = idRol;
    }

    const usuarios = await Usuario.scope('sinContrasena').findAll({
      where,
      order: [['id_usuario', 'ASC']],
    });

    return res.status(200).json({
      ok: true,
      count: usuarios.length,
      data: usuarios,
    });
  } catch (error) {
    return handleSequelizeError(error, res);
  }
};

// GET /:id - Obtener un usuario por ID
const getUserById = async (req, res) => {
  try {
    const id = parseUserId(req.params.id);
    if (!id) {
      return res.status(400).json({
        ok: false,
        message: 'El ID de usuario debe ser un entero positivo',
      });
    }

    const usuario = await Usuario.scope('sinContrasena').findByPk(id);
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
    return handleSequelizeError(error, res);
  }
};

// POST / - Crear un nuevo usuario
const createUser = async (req, res) => {
  try {
    const {
      id_rol,
      correo_electronico,
      contrasena,
      contrasena_hash,
      estado = 'activo',
    } = req.body;

    if (!id_rol || !correo_electronico || (!contrasena && !contrasena_hash)) {
      return res.status(400).json({
        ok: false,
        message:
          'Los campos id_rol, correo_electronico y contrasena (o contrasena_hash) son obligatorios',
      });
    }

    if (!VALID_STATES.includes(estado)) {
      return res.status(400).json({
        ok: false,
        message: `Estado inválido. Valores permitidos: ${VALID_STATES.join(', ')}`,
      });
    }

    const passwordHash = contrasena
      ? await hashPassword(String(contrasena))
      : String(contrasena_hash);

    const nuevoUsuario = await Usuario.create({
      id_rol: Number(id_rol),
      correo_electronico: String(correo_electronico).trim().toLowerCase(),
      contrasena_hash: passwordHash,
      estado,
    });

    return res.status(201).json({
      ok: true,
      message: 'Usuario creado correctamente',
      data: sanitizeUser(nuevoUsuario),
    });
  } catch (error) {
    return handleSequelizeError(error, res);
  }
};

// PUT/PATCH /:id - Actualizar un usuario existente
const updateUser = async (req, res) => {
  try {
    const id = parseUserId(req.params.id);
    if (!id) {
      return res.status(400).json({
        ok: false,
        message: 'El ID de usuario debe ser un entero positivo',
      });
    }

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({
        ok: false,
        message: 'Usuario no encontrado',
      });
    }

    const { id_rol, correo_electronico, contrasena, contrasena_hash, estado } =
      req.body;

    const updateData = {};

    if (id_rol !== undefined) {
      const parsedRol = parseUserId(id_rol);
      if (!parsedRol) {
        return res.status(400).json({
          ok: false,
          message: 'El campo id_rol debe ser un entero positivo',
        });
      }
      updateData.id_rol = parsedRol;
    }

    if (correo_electronico !== undefined) {
      updateData.correo_electronico = String(correo_electronico)
        .trim()
        .toLowerCase();
    }

    if (contrasena !== undefined) {
      if (!String(contrasena).trim()) {
        return res.status(400).json({
          ok: false,
          message: 'La contraseña no puede estar vacía',
        });
      }
      updateData.contrasena_hash = await hashPassword(String(contrasena));
    } else if (contrasena_hash !== undefined) {
      updateData.contrasena_hash = String(contrasena_hash);
    }

    if (estado !== undefined) {
      if (!VALID_STATES.includes(estado)) {
        return res.status(400).json({
          ok: false,
          message: `Estado inválido. Valores permitidos: ${VALID_STATES.join(', ')}`,
        });
      }
      updateData.estado = estado;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        ok: false,
        message: 'No se proporcionaron campos válidos para actualizar',
      });
    }

    await usuario.update(updateData);

    return res.status(200).json({
      ok: true,
      message: 'Usuario actualizado correctamente',
      data: sanitizeUser(usuario),
    });
  } catch (error) {
    return handleSequelizeError(error, res);
  }
};

// DELETE /:id - Eliminar un usuario
const deleteUser = async (req, res) => {
  try {
    const id = parseUserId(req.params.id);
    if (!id) {
      return res.status(400).json({
        ok: false,
        message: 'El ID de usuario debe ser un entero positivo',
      });
    }

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({
        ok: false,
        message: 'Usuario no encontrado',
      });
    }

    await usuario.destroy();

    return res.status(200).json({
      ok: true,
      message: 'Usuario eliminado correctamente',
    });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        ok: false,
        message:
          'No se puede eliminar el usuario porque tiene registros relacionados; considera cambiar su estado a "inactivo"',
      });
    }
    return handleSequelizeError(error, res);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
