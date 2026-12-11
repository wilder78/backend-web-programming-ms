const { Router } = require('express');
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require('../../controllers/user.controllers');

const router = Router();

// GET /api/users - Listar todos los usuarios (soporta ?estado= y ?id_rol=)
router.get('/', getAllUsers);

// GET /api/users/:id - Obtener un usuario por ID
router.get('/:id', getUserById);

// POST /api/users - Crear un nuevo usuario
router.post('/', createUser);

// PUT /api/users/:id - Actualizar un usuario por ID
router.put('/:id', updateUser);

// PATCH /api/users/:id - Actualización parcial de un usuario por ID
router.patch('/:id', updateUser);

// DELETE /api/users/:id - Eliminar un usuario por ID
router.delete('/:id', deleteUser);

module.exports = router;
