const path = require('path');
const { Sequelize } = require('sequelize');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const DB_NAME = process.env.DB_NAME || 'bd_web_programming_ms';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = Number(process.env.DB_PORT) || 3306;

const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: 'mysql',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    timestamps: true,
  },
});

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log(`Conexión exitosa a MySQL con Sequelize (${DB_NAME})`);
    return true;
  } catch (error) {
    console.error(
      'Error al conectar con la base de datos MySQL:',
      error.message
    );
    return false;
  }
};

module.exports = {
  sequelize,
  testConnection,
};
