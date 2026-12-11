const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Usuario = sequelize.define(
  'Usuario',
  {
    id_usuario: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    id_rol: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'roles',
        key: 'id_rol',
      },
      onUpdate: 'CASCADE',
    },
    correo_electronico: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
        notEmpty: true,
      },
    },
    contrasena_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    estado: {
      type: DataTypes.ENUM('activo', 'inactivo', 'bloqueado'),
      allowNull: false,
      defaultValue: 'activo',
    },
  },
  {
    tableName: 'usuarios',
    freezeTableName: true,
    timestamps: true,
    createdAt: 'fecha_creacion',
    updatedAt: 'updated_at',
    scopes: {
      sinContrasena: {
        attributes: { exclude: ['contrasena_hash'] },
      },
    },
  }
);

module.exports = Usuario;
