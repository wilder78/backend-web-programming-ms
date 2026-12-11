const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { sequelize, testConnection } = require('./config/database');
const apiRoutes = require('./routes/index.routes');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Middlewares globales
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ruta base
app.get('/', (req, res) => {
  res.json({
    ok: true,
    message: 'API backend_web_programming_ms en funcionamiento',
  });
});

// Ruta de verificación del servidor y la base de datos
app.get('/api/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({
      ok: true,
      server: 'running',
      database: 'connected',
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      server: 'running',
      database: 'disconnected',
      error: error.message,
    });
  }
});

// Rutas centralizadas de la API
app.use('/api', apiRoutes);

// Manejo de rutas no encontradas (404)
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    message: 'Ruta no encontrada',
  });
});

// Manejo centralizado de errores
app.use((err, req, res, next) => {
  console.error('Error interno:', err);
  res.status(err.status || 500).json({
    ok: false,
    message: err.message || 'Error interno del servidor',
  });
});

// Iniciar servidor y probar conexión a MySQL
const startServer = async () => {
  await testConnection();

  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
